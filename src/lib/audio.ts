'use client';

import { SupportedLanguage } from '@/types/medication';

/**
 * High-Definition Audio Manager powered by:
 * - ElevenLabs Charlie (multilingual v2, authentic Moroccan Darija & Classical Arabic)
 * - OpenAI ChatGPT HD Nova (high-fidelity, warm French and English)
 * 
 * Features:
 * - Pre-caching in memory (0ms playback)
 * - Safe concurrency (cancels old requests without audio collision)
 * - Pure studio AI audio (NO robotic browser fallback that mangles foreign languages)
 */
class AudioManager {
  private currentAudio: HTMLAudioElement | null = null;
  private isSpeaking = false;
  private isFetching = false;
  private currentText = '';
  private currentLang: SupportedLanguage = 'fr';
  private currentRequestId = 0;
  private onStateChangeListeners: Array<(isSpeaking: boolean) => void> = [];
  private blobUrlCache = new Map<string, string>();
  private audioContext: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlock();
        window.removeEventListener('click', unlock);
        window.removeEventListener('touchstart', unlock);
      };
      window.addEventListener('click', unlock, { once: true });
      window.addEventListener('touchstart', unlock, { once: true });
    }
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.audioContext) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) this.audioContext = new AudioCtx();
      }
      if (this.audioContext && this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
    } catch {
      // Ignore
    }
  }

  public async prefetch(text: string, lang: SupportedLanguage): Promise<void> {
    if (typeof window === 'undefined') return;
    const trimmed = text.trim();
    if (!trimmed) return;
    const cacheKey = `${lang}:${trimmed}`;
    if (this.blobUrlCache.has(cacheKey)) return;

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          language: lang,
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        if (blob.size > 800) {
          const url = URL.createObjectURL(blob);
          this.blobUrlCache.set(cacheKey, url);
        }
      }
    } catch {
      // Ignore prefetch network errors silently
    }
  }

  public subscribeState(callback: (isSpeaking: boolean) => void) {
    this.onStateChangeListeners.push(callback);
    callback(this.isSpeaking);
    return () => {
      this.onStateChangeListeners = this.onStateChangeListeners.filter(cb => cb !== callback);
    };
  }

  private notify(speaking: boolean) {
    this.isSpeaking = speaking;
    this.onStateChangeListeners.forEach(cb => cb(speaking));
  }

  public getCurrentText(): string {
    return this.currentText;
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  public async speak(text: string, lang: SupportedLanguage = 'fr', rate: number = 1.0): Promise<void> {
    if (typeof window === 'undefined') return;

    const trimmed = text.trim();
    if (!trimmed) return;

    // If already playing or fetching the exact same text, don't restart or cut it off
    if ((this.isSpeaking || this.isFetching) && this.currentText === trimmed && this.currentLang === lang) {
      return;
    }

    // Stop any existing playback and advance request counter
    this.stop();

    const requestId = ++this.currentRequestId;
    this.currentText = trimmed;
    this.currentLang = lang;
    this.unlock();

    const cacheKey = `${lang}:${trimmed}`;
    const cachedUrl = this.blobUrlCache.get(cacheKey);

    // 1. Instant 0ms playback if already in cache
    if (cachedUrl) {
      this.isFetching = false;
      return this.playBlobUrl(cachedUrl, requestId, rate);
    }

    // 2. Fetch official AI studio voice from /api/tts
    try {
      this.isFetching = true;
      this.notify(true);

      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          language: lang,
        }),
      });

      // If a newer request was made while waiting for the network, discard this one
      if (this.currentRequestId !== requestId) {
        return;
      }

      if (response.ok) {
        const blob = await response.blob();
        if (blob.size > 800) {
          const url = URL.createObjectURL(blob);
          this.blobUrlCache.set(cacheKey, url);
          this.isFetching = false;
          return this.playBlobUrl(url, requestId, rate);
        }
      }

      // If server returned error or small empty blob
      this.isFetching = false;
      this.notify(false);
      this.currentText = '';
    } catch (err) {
      console.warn('TTS fetch failed:', err);
      if (this.currentRequestId === requestId) {
        this.isFetching = false;
        this.notify(false);
        this.currentText = '';
      }
    }
  }

  private playBlobUrl(url: string, requestId: number, rate: number = 1.0): Promise<void> {
    return new Promise<void>((resolve) => {
      if (this.currentRequestId !== requestId) {
        resolve();
        return;
      }

      const audio = new Audio(url);
      this.currentAudio = audio;
      audio.playbackRate = rate;

      audio.onplay = () => {
        if (this.currentRequestId === requestId) {
          this.notify(true);
        }
      };

      audio.onended = () => {
        if (this.currentRequestId === requestId) {
          this.notify(false);
          this.currentAudio = null;
          this.currentText = '';
        }
        resolve();
      };

      audio.onerror = () => {
        if (this.currentRequestId === requestId) {
          this.notify(false);
          this.currentAudio = null;
          this.currentText = '';
        }
        resolve();
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Audio play prevented by browser:', err);
          if (this.currentRequestId === requestId) {
            this.notify(false);
            this.currentAudio = null;
            this.currentText = '';
          }
          resolve();
        });
      }
    });
  }

  public stop() {
    this.currentRequestId++;
    this.isFetching = false;

    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {}
      this.currentAudio = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }

    this.notify(false);
    this.currentText = '';
  }
}

export const audioManager = new AudioManager();

export interface SpeechDetectionResult {
  language: SupportedLanguage;
  transcript: string;
}

/**
 * Detects language spoken by user using browser speech recognition
 */
export async function detectSpokenLanguage(): Promise<SpeechDetectionResult> {
  if (typeof window === 'undefined') {
    return { language: 'fr', transcript: '' };
  }

  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return { language: 'fr', transcript: '' };
  }

  return new Promise((resolve) => {
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      let resolved = false;

      recognition.onresult = (event: any) => {
        if (resolved) return;
        resolved = true;
        const transcript =
          event.results?.[0]?.[0]?.transcript?.toLowerCase() || '';

        let detected: SupportedLanguage = 'fr';
        if (
          /[\u0600-\u06FF]/.test(transcript) ||
          transcript.includes('dwa') ||
          transcript.includes('bghit') ||
          transcript.includes('afak') ||
          transcript.includes('salam')
        ) {
          detected = 'darija';
        } else if (
          transcript.includes('hello') ||
          transcript.includes('medicine') ||
          transcript.includes('help')
        ) {
          detected = 'en';
        } else if (transcript.includes('دواء') || transcript.includes('علاج')) {
          detected = 'ar';
        }

        resolve({ language: detected, transcript });
      };

      recognition.onerror = () => {
        if (!resolved) {
          resolved = true;
          resolve({ language: 'fr', transcript: '' });
        }
      };

      recognition.onend = () => {
        if (!resolved) {
          resolved = true;
          resolve({ language: 'fr', transcript: '' });
        }
      };

      recognition.start();
    } catch {
      resolve({ language: 'fr', transcript: '' });
    }
  });
}

