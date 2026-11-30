'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, Sparkles, Volume2, Loader2, MessageSquare, AlertCircle, Radio } from 'lucide-react';
import { audioManager } from '@/lib/audio';

interface NoticeVoiceQAProps {
  medication: {
    id: string;
    name: string;
    dci?: string;
    category?: string;
  };
  activeLang: 'fr' | 'darija' | 'ar' | 'en';
  userName?: string;
}

const SUGGESTIONS = {
  fr: [
    "Puis-je le prendre avec du café ou du lait ?",
    "Que faire en cas d'oubli d'une prise ?",
    "Puis-je conduire après l'avoir pris ?",
  ],
  darija: [
    "Wach n9der nakhed had dwa m3a l9ahwa wla l7lib ?",
    "Ila nsit 7ebba chno khasni ndir ?",
    "Wach kaydewwek wla yjib n3as ?",
  ],
  ar: [
    "هل يمكن تناوله مع القهوة أو الحليب؟",
    "ماذا أفعل إذا نسيت جرعة؟",
    "هل يسبب الدوار أو النعاس أثناء السياقة؟",
  ],
  en: [
    "Can I take it with coffee or milk?",
    "What should I do if I miss a dose?",
    "Does it affect driving or make me drowsy?",
  ],
};

const UI_TEXT = {
  fr: {
    title: "Posez votre question à Dr. Pilly",
    subtitle: "Réponse vocale instantanée & certifiée sans hallucination",
    placeholder: "Posez votre question ou cliquez sur le micro pour parler...",
    listening: "Dr. Pilly vous écoute... Parlez maintenant puis re-cliquez pour envoyer",
    transcribing: "Transcription de votre voix en cours...",
    thinking: "Dr. Pilly consulte la monographie officielle...",
    disclaimer: "Réponse médicale générée par IA & certifiée sur la monographie officielle.",
    voiceTooltip: "Cliquer pour parler",
  },
  darija: {
    title: "Sewwel Dr. Pilly b lhedra dyalek",
    subtitle: "Jawaban soti fblasa m3tamad 3la lwara9a dyal dwa",
    placeholder: "Kteb sou'al dyalek awla dwi b lmicro...",
    listening: "Dr. Pilly kaytsme3 lik daba... hder w wrek bach tsifet",
    transcribing: "Kanketbo klamk daba...",
    thinking: "Dr. Pilly kaychouf m3loumat dwa...",
    disclaimer: "Jawab tebbi mbni 3la lwara9a rrasmiya dyal dwa.",
    voiceTooltip: "Wrek bach tdwi",
  },
  ar: {
    title: "اطرح سؤالك الصوتي على د. بيلي",
    subtitle: "إجابة صوتية فورية وموثقة من النشرة الرسمية",
    placeholder: "اكتب سؤالك أو انقر للتحدث بالصوت...",
    listening: "د. بيلي يستمع إليك... تحدث الآن ثم انقر للإرسال",
    transcribing: "جاري تحويل صوتك إلى نص...",
    thinking: "د. بيلي يراجع النشرة الرسمية للدواء...",
    disclaimer: "إجابة طبية مدعومة بالذكاء الاصطناعي ومستندة حصرياً للنشرة الرسمية.",
    voiceTooltip: "انقر للتحدث",
  },
  en: {
    title: "Ask Dr. Pilly your question",
    subtitle: "Instant & verified voice guidance directly from official leaflet",
    placeholder: "Type your question or tap microphone to speak...",
    listening: "Dr. Pilly is listening... Speak now then tap again to send",
    transcribing: "Transcribing your voice...",
    thinking: "Dr. Pilly is checking official monograph...",
    disclaimer: "AI-powered clinical guidance grounded 100% on official monograph.",
    voiceTooltip: "Tap to speak",
  },
};

export const NoticeVoiceQA: React.FC<NoticeVoiceQAProps> = ({
  medication,
  activeLang,
  userName,
}) => {
  const [question, setQuestion] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimeoutRef = useRef<any>(null);

  const textInfo = UI_TEXT[activeLang] || UI_TEXT.fr;
  const suggestions = SUGGESTIONS[activeLang] || SUGGESTIONS.fr;
  const isRtl = activeLang === 'ar' || activeLang === 'darija';

  // Toggle microphone recording using MediaRecorder (100% compatible with Brave, Chrome, Safari, Firefox, Edge)
  const toggleListening = async () => {
    // If currently recording, stop and process
    if (isListening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        try {
          mediaRecorderRef.current.stop();
        } catch (e) {
          console.warn('MediaRecorder stop error:', e);
        }
      }
      setIsListening(false);
      if (recordTimeoutRef.current) clearTimeout(recordTimeoutRef.current);
      return;
    }

    // Start new recording
    setError(null);
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        throw new Error('Microphone not supported on this device');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      let options: MediaRecorderOptions | undefined = undefined;
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          options = { mimeType: 'audio/webm;codecs=opus' };
        } else if (MediaRecorder.isTypeSupported('audio/webm')) {
          options = { mimeType: 'audio/webm' };
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          options = { mimeType: 'audio/mp4' };
        } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
          options = { mimeType: 'audio/ogg' };
        }
      }

      const recorder = options ? new MediaRecorder(stream, options) : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        // Stop audio tracks
        stream.getTracks().forEach((track) => track.stop());

        if (audioChunksRef.current.length === 0) {
          setIsTranscribing(false);
          return;
        }

        const actualType = recorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, {
          type: actualType,
        });

        setIsTranscribing(true);

        try {
          const extension = actualType.includes('mp4') ? 'question.mp4' : 'question.webm';
          const formData = new FormData();
          formData.append('file', audioBlob, extension);
          formData.append('language', activeLang);

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData,
          });

          const data = await res.json();

          if (data.text && data.text.trim()) {
            setQuestion(data.text.trim());
            handleAsk(data.text.trim());
          } else {
            setError(
              activeLang === 'ar' || activeLang === 'darija'
                ? 'لم يتم التعرف على الصوت بوضوح، يرجى إعادة المحاولة.'
                : 'Aucune voix détectée, veuillez parler plus fort.'
            );
          }
        } catch (err: any) {
          console.error('Transcription error:', err);
          setError(
            activeLang === 'ar' || activeLang === 'darija'
              ? 'تعذر تحويل الصوت إلى نص، يرجى المحاولة لاحقاً.'
              : 'Erreur lors de la transcription vocale.'
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsListening(true);

      // Auto-stop after 8 seconds of continuous recording
      recordTimeoutRef.current = setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setIsListening(false);
        }
      }, 8000);
    } catch (err: any) {
      console.warn('Microphone access denied or error:', err);
      setIsListening(false);
      setError(
        activeLang === 'ar' || activeLang === 'darija'
          ? 'يرجى السماح بصلاحية الميكروفون في المتصفح للتحدث مع دكتور بيلي.'
          : 'Veuillez autoriser l\'accès au micro dans votre navigateur pour parler au Dr. Pilly.'
      );
    }
  };

  const handleAsk = async (qToSend?: string) => {
    const query = qToSend || question;
    if (!query.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setAnswer(null);

    try {
      const res = await fetch('/api/voice-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          medication: {
            name: medication.name,
            dci: medication.dci,
            category: medication.category,
          },
          language: activeLang,
          userName: userName || '',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Erreur lors de la réponse');
      }

      setAnswer(data.answer);

      // Spoken response by Dr. Pilly
      if (data.answer) {
        setIsPlayingAudio(true);
        audioManager.speak(data.answer, activeLang).finally(() => setIsPlayingAudio(false));
      }
    } catch (err: any) {
      console.error('QA request error:', err);
      setError(
        activeLang === 'ar'
          ? 'تعذر الحصول على إجابة في الوقت الحالي، يرجى المحاولة لاحقاً.'
          : 'Impossible de contacter Dr. Pilly pour le moment. Veuillez réessayer.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReplayAudio = () => {
    if (!answer) return;
    setIsPlayingAudio(true);
    audioManager.speak(answer, activeLang).finally(() => setIsPlayingAudio(false));
  };

  return (
    <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 sm:p-7 mb-8 transition-all hover:border-blue-200">
      {/* Header */}
      <div
        className={`flex items-start justify-between gap-4 mb-4 ${
          isRtl ? 'flex-row-reverse text-right' : 'text-left'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-gray-900 text-lg">{textInfo.title}</h3>
              <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-semibold border border-blue-200">
                Voice AI
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{textInfo.subtitle}</p>
          </div>
        </div>
      </div>

      {/* Quick Suggestion Chips */}
      <div className="mb-4">
        <p className={`text-xs text-gray-400 font-medium mb-2 ${isRtl ? 'text-right' : 'text-left'}`}>
          {activeLang === 'ar'
            ? 'أسئلة شائعة سريعة :'
            : activeLang === 'darija'
            ? "As'ila mouhima :"
            : 'Questions fréquentes :'}
        </p>
        <div className={`flex flex-wrap gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
          {suggestions.map((sug, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuestion(sug);
                handleAsk(sug);
              }}
              className="text-xs bg-slate-50 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 text-gray-700 px-3 py-1.5 rounded-lg border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3 h-3 text-slate-400" />
              <span>{sug}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Bar with Mic & Send */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk();
        }}
        className={`relative flex items-center gap-2.5 ${isRtl ? 'flex-row-reverse' : ''}`}
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              isListening
                ? textInfo.listening
                : isTranscribing
                ? textInfo.transcribing
                : textInfo.placeholder
            }
            disabled={isLoading || isListening || isTranscribing}
            className={`w-full py-3.5 px-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs sm:text-sm transition-all ${
              isListening
                ? 'bg-red-50 border-red-300 text-red-900 animate-pulse font-bold'
                : 'bg-gray-50/70'
            } ${isRtl ? 'text-right' : 'text-left'}`}
          />
        </div>

        {/* Universal Mic Button (MediaRecorder + Whisper) */}
        <button
          type="button"
          onClick={toggleListening}
          title={textInfo.voiceTooltip}
          className={`p-3.5 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
            isListening
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/40 ring-4 ring-red-200 scale-105 animate-pulse'
              : 'bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 border border-blue-200'
          }`}
        >
          {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!question.trim() || isLoading || isListening || isTranscribing}
          className="p-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white rounded-2xl transition-all shadow-md shadow-blue-600/20 disabled:shadow-none flex items-center justify-center cursor-pointer"
        >
          {isLoading || isTranscribing ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className={`w-5 h-5 ${isRtl ? 'rotate-180' : ''}`} />
          )}
        </button>
      </form>

      {/* Recording state banner */}
      {isListening && (
        <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
            <span>{textInfo.listening}</span>
          </div>
          <button
            type="button"
            onClick={toggleListening}
            className="text-[11px] bg-red-600 text-white px-2.5 py-1 rounded-lg font-bold"
          >
            Terminer
          </button>
        </div>
      )}

      {isTranscribing && (
        <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
          <span>{textInfo.transcribing}</span>
        </div>
      )}

      {isLoading && (
        <div className="mt-4 p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
          <p className="text-xs text-blue-800 font-medium">{textInfo.thinking}</p>
        </div>
      )}

      {error && (
        <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Answer Box */}
      {answer && !isLoading && (
        <div className="mt-5 p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-blue-100 shadow-sm relative">
          <div
            className={`flex items-start gap-3.5 ${
              isRtl ? 'flex-row-reverse text-right' : 'text-left'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 font-bold text-xs shadow">
              DP
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-blue-900">Dr. Pilly</span>
                <button
                  onClick={handleReplayAudio}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-blue-600 text-white animate-pulse'
                      : 'bg-white text-blue-700 hover:bg-blue-100 border border-blue-200 shadow-2xs'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>
                    {isPlayingAudio
                      ? activeLang === 'ar'
                        ? 'جاري التحدث...'
                        : 'En cours...'
                      : activeLang === 'ar'
                      ? 'إعادة الاستماع'
                      : 'Réécouter'}
                  </span>
                </button>
              </div>
              <p className="text-xs sm:text-sm text-gray-800 leading-relaxed font-normal whitespace-pre-line">
                {answer}
              </p>
              <p className="text-[10px] text-gray-400 mt-2.5 italic">{textInfo.disclaimer}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
