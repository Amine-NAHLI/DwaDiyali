'use client';

import React from 'react';
import { SupportedLanguage } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import { Sun, Moon, AlertTriangle, Volume2 } from 'lucide-react';

interface NoticeDosageProps {
  loc: LocalizedMedicationData;
  ui: UIStrings;
  activeLang: SupportedLanguage;
  isSpeaking: boolean;
  explainingSection: string | null;
  timelineHour: number;
  setTimelineHour: (val: number) => void;
  onExplainSection: (section: string) => void;
  posologieTheme: {
    bg: string;
    badge: string;
    title: string;
    subtitle: string;
    cardActive: string;
    cardInactive: string;
    iconColorActive: string;
    iconColorInactive: string;
    timeTextActive: string;
    timeTextInactive: string;
    badgeActive: string;
    badgeInactive: string;
    ruleBar: string;
    ruleBadge: string;
  };
}

export default function NoticeDosage({
  loc,
  ui,
  activeLang,
  isSpeaking,
  explainingSection,
  timelineHour,
  setTimelineHour,
  onExplainSection,
  posologieTheme,
}: NoticeDosageProps) {
  const isDosageSpeaking = isSpeaking && explainingSection === 'dosage';
  const isNight = timelineHour === 20;

  return (
    <section className={`relative w-full pt-24 sm:pt-28 pb-36 transition-all duration-700 ${posologieTheme.bg} overflow-hidden`}>
      
      {/* Downward gradient bridge towards Section 4 (Red Risk Zone) */}
      <div className="absolute -bottom-1 inset-x-0 h-44 bg-gradient-to-b from-transparent via-[#100303]/60 to-[#180404] pointer-events-none z-20" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
        
        {/* Header with High-Contrast Nocturnal Adaptation */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span
            className={`text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border transition-all ${posologieTheme.badge}`}
            style={{ color: isNight ? '#e0e7ff' : undefined }}
          >
            {ui.dosageTag} • {timelineHour === 8 ? (activeLang === 'darija' ? 'الصباح 08:00' : 'Matin 08:00') : timelineHour === 12 ? (activeLang === 'darija' ? 'الظهر 12:30' : 'Midi 12:30') : (activeLang === 'darija' ? 'الليل 20:00 (نعاس)' : 'Soir 20:00 (Nuit)')}
          </span>
          <h2
            className={`text-3xl sm:text-4xl font-black tracking-tight transition-colors ${posologieTheme.title}`}
            style={{ color: isNight ? '#ffffff' : undefined }}
          >
            {ui.dosageTitle}
          </h2>
          <p
            className={`text-sm sm:text-base font-medium leading-relaxed transition-colors ${posologieTheme.subtitle}`}
            style={{ color: isNight ? '#c7d2fe' : undefined }}
          >
            {ui.dosageSubtitle}
          </p>

          {/* Audio Explanation Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onExplainSection('dosage')}
              className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-md cursor-pointer ${
                isDosageSpeaking
                  ? 'bg-blue-600 text-white animate-pulse ring-4 ring-blue-400/40'
                  : isNight
                  ? 'bg-indigo-950/90 hover:bg-indigo-900 text-indigo-100 border border-indigo-600'
                  : 'bg-white/95 hover:bg-white text-slate-900 border border-slate-200'
              }`}
            >
              <Volume2 className="size-4 text-blue-500" />
              <span>
                {isDosageSpeaking
                  ? ui.stopExplain
                  : activeLang === 'darija'
                  ? 'شرح ليا أوقات الشريب بالصوت'
                  : activeLang === 'ar'
                  ? 'استمع لشرح مواعيد الجرعات'
                  : "Écouter l'explication des horaires"}
              </span>
            </button>
          </div>
        </div>

        {/* 3 Day Slots (Matin, Midi, Soir) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
          {[
            { id: 8, ...loc.dailyAdvice.matin, icon: Sun },
            { id: 12, ...loc.dailyAdvice.midi, icon: Sun },
            { id: 20, ...loc.dailyAdvice.soir, icon: Moon },
          ].map((slot) => {
            const SlotIcon = slot.icon;
            const isSelected = timelineHour === slot.id;
            return (
              <div
                key={slot.id}
                onClick={() => setTimelineHour(slot.id)}
                className={`p-6 sm:p-7 rounded-3xl border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? `${posologieTheme.cardActive} scale-105`
                    : `${posologieTheme.cardInactive}`
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      isSelected ? posologieTheme.badgeActive : posologieTheme.badgeInactive
                    }`}>
                      {slot.badge}
                    </span>
                    <SlotIcon className={`size-5 ${isSelected ? posologieTheme.iconColorActive : posologieTheme.iconColorInactive}`} />
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider block opacity-75">
                      {slot.title}
                    </span>
                    <span className={`text-3xl font-black tracking-tight ${isSelected ? posologieTheme.timeTextActive : posologieTheme.timeTextInactive}`}>
                      {slot.time}
                    </span>
                  </div>

                  <p className="text-xs leading-snug font-medium opacity-90">
                    {slot.advice}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-current/15 text-[11px] font-medium opacity-85">
                  {slot.note}
                </div>
              </div>
            );
          })}
        </div>

        {/* Golden Administration Rule Bar */}
        <div className={`max-w-4xl mx-auto p-5 sm:p-6 rounded-3xl border transition-all duration-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${posologieTheme.ruleBar}`}>
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <strong className="text-sm font-bold block">
                {ui.dosageRuleTag}
              </strong>
              <p className="text-xs leading-snug opacity-90 font-medium">
                {loc.galenicRule || ui.dosageRuleText}
              </p>
            </div>
          </div>

          <div className={`text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 ${posologieTheme.ruleBadge}`}>
            {ui.dosageRuleBadge}
          </div>
        </div>

      </div>
    </section>
  );
}
