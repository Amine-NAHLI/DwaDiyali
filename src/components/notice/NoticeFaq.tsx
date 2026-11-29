'use client';

import React from 'react';
import { SupportedLanguage } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import {
  Car,
  Coffee,
  Pill,
  Baby,
  CheckCircle2,
  Volume2,
} from 'lucide-react';

interface NoticeFaqProps {
  loc: LocalizedMedicationData;
  ui: UIStrings;
  activeLang: SupportedLanguage;
  isSpeaking: boolean;
  explainingSection: string | null;
  activeSituation: 'car' | 'drink' | 'paracetamol' | 'pregnancy';
  setActiveSituation: (val: 'car' | 'drink' | 'paracetamol' | 'pregnancy') => void;
  onExplainSection: (section: string) => void;
  faqTheme: {
    wrapper: string;
    badge: string;
    buttonActive: string;
    answerBox: string;
    accent: string;
  };
}

export default function NoticeFaq({
  loc,
  ui,
  activeLang,
  isSpeaking,
  explainingSection,
  activeSituation,
  setActiveSituation,
  onExplainSection,
  faqTheme,
}: NoticeFaqProps) {
  const isFaqSpeaking = isSpeaking && explainingSection === 'faq';

  return (
    <section className={`relative w-full pt-28 sm:pt-36 pb-24 bg-gradient-to-b ${faqTheme.wrapper} text-slate-900 transition-all duration-700 overflow-hidden`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-10 relative z-10">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <span className={`text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1 rounded-full border transition-all ${faqTheme.badge}`}>
            {ui.faqTag}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            {ui.faqTitle}
          </h2>
          <p className="text-sm text-slate-600 font-medium">
            {ui.faqSubtitle}
          </p>

          {/* Audio Explanation Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onExplainSection('faq')}
              className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-md cursor-pointer ${
                isFaqSpeaking
                  ? 'bg-blue-600 text-white animate-pulse ring-4 ring-blue-400/40'
                  : 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-300'
              }`}
            >
              <Volume2 className="size-4 text-blue-600" />
              <span>
                {isFaqSpeaking
                  ? ui.stopExplain
                  : activeLang === 'darija'
                  ? 'شرح ليا نصائح الحياة اليومية بالصوت'
                  : activeLang === 'ar'
                  ? 'استمع لشرح نصائح الحياة اليومية'
                  : 'Écouter les conseils du quotidien'}
              </span>
            </button>
          </div>
        </div>

        {/* 4 Interactive Daily Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { id: 'car' as const, icon: Car, label: loc.faq.car.chip },
            { id: 'drink' as const, icon: Coffee, label: loc.faq.drink.chip },
            { id: 'paracetamol' as const, icon: Pill, label: loc.faq.paracetamol.chip },
            { id: 'pregnancy' as const, icon: Baby, label: loc.faq.pregnancy.chip },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeSituation === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSituation(item.id)}
                className={`p-4 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? faqTheme.buttonActive
                    : 'bg-white border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-50 shadow-2xs'
                }`}
              >
                <Icon className="size-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Answer Box */}
        <div className={`p-6 sm:p-7 rounded-3xl border-2 transition-all duration-500 text-sm font-medium space-y-3 shadow-sm ${faqTheme.answerBox}`}>
          <div className={`flex items-center gap-2 font-black text-base ${faqTheme.accent}`}>
            <CheckCircle2 className="size-5" />
            <span>
              {loc.faq[activeSituation]?.title || ''}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
            {loc.faq[activeSituation]?.answer || ''}
          </p>
        </div>

      </div>
    </section>
  );
}
