'use client';

import { SupportedLanguage } from '@/types/medication';

// High-Definition Audio Manager powered by:
// - ElevenLabs Charlie (validated Moroccan Darija)
// - OpenAI ChatGPT HD Nova (validated French, English, Arabic)
// With audio-context unlocking and autoplay protection
class AudioManager {
  private currentAudio: HTMLAudioElement | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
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
      // Warm up audio unlock listener on first user interaction anywhere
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
      // Ignore prefetch errors silently
    }
  }

  public subscribeState(callback: (isSpeaking: boolean) => void) {
    this.onStateChangeListeners.push(callback);
    // Immediately notify current state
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

  public async speak(text: string, lang: SupportedLanguage = 'fr', rate: number = 1.0): Promise<void> {
    if (typeof window === 'undefined') return;

    const trimmed = text.trim();
    if (!trimmed) return;

    // If already playing or fetching the EXACT same text, do not cut it off or restart!
    if ((this.isSpeaking || this.isFetching) && this.currentText === trimmed && this.currentLang === lang) {
      return;
    }

    // Stop previous audio playback cleanly
    this.stop();

    const requestId = ++this.currentRequestId;
    this.currentText = trimmed;
    this.currentLang = lang;
    this.isFetching = true;
    this.notify(true);
    this.unlock();

    const cacheKey = `${lang}:${trimmed}`;

    // 1. Try our Hybrid Next.js API route (/api/tts)
    try {
      let audioUrl = this.blobUrlCache.get(cacheKey);

      if (!audioUrl) {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: trimmed,
            language: lang,
          }),
        });

        // If a newer request was made while fetching, discard this one
        if (this.currentRequestId !== requestId) {
          return;
        }

        if (response.ok) {
          const blob = await response.blob();
          if (blob.size > 800) {
            audioUrl = URL.createObjectURL(blob);
            this.blobUrlCache.set(cacheKey, audioUrl);
          }
        }
      }

      if (this.currentRequestId !== requestId) {
        return;
      }

      this.isFetching = false;

      if (audioUrl) {
        return new Promise<void>((resolve) => {
          const audio = new Audio(audioUrl);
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
              this.fallbackBrowserSpeak(trimmed, lang, rate).then(resolve);
            } else {
              resolve();
            }
          };

          const playPromise = audio.play();
          if (playPromise !== undefined) {
            playPromise.catch((err) => {
              console.warn('Audio play prevented by browser, falling back to speech synthesis:', err);
              if (this.currentRequestId === requestId) {
                this.fallbackBrowserSpeak(trimmed, lang, rate).then(resolve);
              } else {
                resolve();
              }
            });
          }
        });
      }
    } catch (err) {
      console.warn('API TTS failed, falling back to Web Speech API:', err);
    }

    if (this.currentRequestId !== requestId) {
      return;
    }

    this.isFetching = false;

    // 2. Fallback to Browser Speech Synthesis
    return this.fallbackBrowserSpeak(trimmed, lang, rate);
  }

  private fallbackBrowserSpeak(text: string, lang: SupportedLanguage, rate: number = 1.0): Promise<void> {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        this.notify(false);
        resolve();
        return;
      }

      this.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      this.currentUtterance = utterance;

      let targetLang = 'fr-FR';
      if (lang === 'ar' || lang === 'darija') {
        targetLang = 'ar-SA';
      } else if (lang === 'en') {
        targetLang = 'en-US';
      }

      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.startsWith(targetLang.split('-')[0])) || null;
      if (voice) {
        utterance.voice = voice;
      }

      utterance.lang = targetLang;
      utterance.rate = rate;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        this.notify(true);
      };

      utterance.onend = () => {
        this.notify(false);
        this.currentUtterance = null;
        this.currentText = '';
        resolve();
      };

      utterance.onerror = () => {
        this.notify(false);
        this.currentUtterance = null;
        this.currentText = '';
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  public stop() {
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
      this.currentUtterance = null;
    }

    this.notify(false);
    this.currentText = '';
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }
}

export const audioManager = new AudioManager();

// Voice Recognition Language Detector
export async function detectSpokenLanguage(): Promise<{ language: SupportedLanguage; transcript: string }> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Browser environment required'));
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      reject(new Error('Reconnaissance vocale non supportée sur ce navigateur'));
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'fr-FR';

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();

      let detected: SupportedLanguage = 'fr';
      if (/salam|sbah|kifash|dwa|7riq|bghit|ma3da|daba|shnou|ahlan/.test(transcript)) {
        detected = 'darija';
      } else if (/دواء|سلام|مرحبا|طبيب|وجع|ألم|علاج/.test(transcript)) {
        detected = 'ar';
      } else if (/hello|medicine|pill|doctor|help|pain|headache|what/.test(transcript)) {
        detected = 'en';
      } else {
        detected = 'fr';
      }

      resolve({ language: detected, transcript });
    };

    recognition.onerror = (err: any) => {
      reject(err);
    };

    recognition.start();
  });
}
