'use client';

import React from 'react';
import { SupportedLanguage } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import { Activity, Sparkles, Volume2 } from 'lucide-react';

interface NoticeMechanismProps {
  loc: LocalizedMedicationData;
  ui: UIStrings;
  activeLang: SupportedLanguage;
  isSpeaking: boolean;
  explainingSection: string | null;
  timeActionProgress: number;
  setTimeActionProgress: (val: number) => void;
  onExplainSection: (section: string) => void;
  topBridgeClass: string;
}

export default function NoticeMechanism({
  loc,
  ui,
  activeLang,
  isSpeaking,
  explainingSection,
  timeActionProgress,
  setTimeActionProgress,
  onExplainSection,
  topBridgeClass,
}: NoticeMechanismProps) {
  const isMechanismSpeaking = isSpeaking && explainingSection === 'mechanism';

  return (
    <section className="relative w-full pt-16 sm:pt-20 pb-36 bg-white overflow-hidden">
      
      {/* Top subtle decorative ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-blue-50/60 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200/80 px-3.5 py-1.5 rounded-full shadow-2xs">
            <Activity className="size-3.5 text-blue-600" />
            {ui.mechanismTag}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            {ui.mechanismTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            {ui.mechanismSubtitle}
          </p>

          {/* Audio Explanation Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onExplainSection('mechanism')}
              className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-md cursor-pointer ${
                isMechanismSpeaking
                  ? 'bg-blue-600 text-white animate-pulse ring-4 ring-blue-400/40'
                  : 'bg-white hover:bg-slate-50 text-slate-900 border border-slate-300'
              }`}
            >
              <Volume2 className="size-4 text-blue-600" />
              <span>
                {isMechanismSpeaking
                  ? ui.stopExplain
                  : activeLang === 'darija'
                  ? 'شرح ليا كيفاش كيخدم الدوا بالصوت'
                  : activeLang === 'ar'
                  ? 'استمع لشرح مفعول الدواء'
                  : "Écouter l'explication du mécanisme"}
              </span>
            </button>
          </div>
        </div>

        {/* 3 Biological Timeline Phase Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loc.phases.map((phase, idx) => {
            const isHighlighted =
              (idx === 0 && timeActionProgress === 0) ||
              (idx === 1 && timeActionProgress === 1) ||
              (idx === 2 && timeActionProgress === 24);

            return (
              <div
                key={phase.num}
                onClick={() => {
                  const targetTime = idx === 0 ? 0 : idx === 1 ? 1 : 24;
                  setTimeActionProgress(targetTime);
                }}
                className={`p-6 sm:p-7 rounded-3xl border transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                  isHighlighted
                    ? 'bg-blue-50/80 border-blue-400 shadow-lg shadow-blue-500/10 scale-102 ring-2 ring-blue-300/40'
                    : 'bg-white hover:bg-slate-50/80 border-slate-200/90 shadow-2xs hover:border-slate-300'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black font-mono tracking-tighter text-blue-600">
                      {phase.num}
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-900">
                      {phase.time}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 block mb-1">
                      {phase.badge}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">
                      {phase.title}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {phase.desc}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium truncate pr-2">
                    {phase.advice}
                  </span>
                  <span className="font-mono font-bold text-blue-700 shrink-0">
                    {phase.metric}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Timeline Scrubber Slider */}
        <div className="max-w-2xl mx-auto p-5 sm:p-6 rounded-3xl bg-slate-50/90 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <Activity className="size-4 text-blue-600" />
              {ui.scrubberTitle}
            </span>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-blue-600 text-white shadow-2xs">
              T + {timeActionProgress === 0 ? '0h' : timeActionProgress === 1 ? '1h' : '24h'}
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="24"
            step="1"
            value={timeActionProgress}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setTimeActionProgress(val);
            }}
            className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
          />

          <div className="flex justify-between text-[11px] font-mono font-bold text-slate-500">
            <span>{ui.scrubberSteps[0]}</span>
            <span>{ui.scrubberSteps[1]}</span>
            <span>{ui.scrubberSteps[2]}</span>
          </div>
        </div>

      </div>

      {/* Dynamic Fluid Gradient Bridge towards Section 3 */}
      <div className={`absolute -bottom-1 inset-x-0 h-48 bg-gradient-to-b ${topBridgeClass} pointer-events-none z-10 transition-all duration-700`} />
    </section>
  );
}
