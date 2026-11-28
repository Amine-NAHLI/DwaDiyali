'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Mic, Check, Volume2, Sparkles, AlertCircle } from 'lucide-react';
import { SupportedLanguage } from '@/types/medication';
import { detectSpokenLanguage } from '@/lib/audio';

interface LanguageModalProps {
  currentLanguage: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  isOpen: boolean;
  onClose: () => void;
}

const LANGUAGES = [
  {
    code: 'darija' as SupportedLanguage,
    name: 'Darija',
    nativeName: 'الدارجة المغربية',
    sub: 'Maroc / Maghreb',
    badge: 'MA',
  },
  {
    code: 'ar' as SupportedLanguage,
    name: 'Arabe Standard',
    nativeName: 'العربية الفصحى',
    sub: 'Moyen-Orient & Afrique du Nord',
    badge: 'AR',
  },
  {
    code: 'fr' as SupportedLanguage,
    name: 'Français',
    nativeName: 'Notice & Conseils',
    sub: 'Francophonie',
    badge: 'FR',
  },
  {
    code: 'en' as SupportedLanguage,
    name: 'English',
    nativeName: 'International Medical',
    sub: 'Global Access',
    badge: 'EN',
  },
];

export default function LanguageModal({
  currentLanguage,
  onSelectLanguage,
  isOpen,
  onClose,
}: LanguageModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [detectedLang, setDetectedLang] = useState<SupportedLanguage | null>(null);

  const handleVoiceDetect = async () => {
    setIsListening(true);
    setVoiceStatus('Écoute en cours... Parlez naturellement (ex: "Bghit dwa dyal l-ma3da" ou "Je cherche un médicament")');
    setDetectedLang(null);

    try {
      const result = await detectSpokenLanguage();
      setDetectedLang(result.language);
      setVoiceStatus(`Langue détectée avec succès : ${result.language.toUpperCase()}`);
      setTimeout(() => {
        onSelectLanguage(result.language);
        setIsListening(false);
        setVoiceStatus(null);
        onClose();
      }, 1200);
    } catch (err: any) {
      // Friendly fallback if browser mic permission denied
      setVoiceStatus('Détection automatique : passage au mode guidé');
      setTimeout(() => {
        setIsListening(false);
        setVoiceStatus(null);
      }, 2500);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-xl p-6 sm:p-8 rounded-3xl glass-panel-glow text-white shadow-2xl z-10 border border-cyan-500/30"
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Sélection de la Langue
              </h2>
              <p className="text-sm text-slate-400">
                La notice et la mascotte 3D s'exprimeront dans cette langue
              </p>
            </div>
          </div>

          {/* Languages Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {LANGUAGES.map((lang) => {
              const isSelected = currentLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => {
                    onSelectLanguage(lang.code);
                    onClose();
                  }}
                  className={`flex items-center justify-between p-4 rounded-2xl border transition-all text-left ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-900/60 border-slate-700/60 hover:border-cyan-500/40 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold text-cyan-300">
                      {lang.badge}
                    </span>
                    <div>
                      <div className="font-semibold text-white text-base">{lang.name}</div>
                      <div className="text-xs text-slate-400">{lang.nativeName}</div>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Voice Detection Section ("Parler") */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900/80 via-slate-850 to-slate-900/80 border border-slate-700/60">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isListening ? 'bg-rose-500/20 border border-rose-500/50 text-rose-400 animate-pulse' : 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400'
                }`}>
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    Votre langue n'est pas dans la liste ?
                  </div>
                  <div className="text-xs text-slate-400">
                    Cliquez sur Parler : l'IA détecte automatiquement votre langue orale
                  </div>
                </div>
              </div>

              <button
                onClick={handleVoiceDetect}
                disabled={isListening}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                  isListening
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25 animate-pulse'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-lg shadow-cyan-500/20'
                }`}
              >
                <Mic className="w-4 h-4" />
                {isListening ? 'Écoute...' : 'Parler'}
              </button>
            </div>

            {voiceStatus && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3 pt-3 border-t border-slate-700/60 text-xs flex items-center gap-2 text-cyan-300"
              >
                <Sparkles className="w-4 h-4 shrink-0 text-cyan-400" />
                <span>{voiceStatus}</span>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
