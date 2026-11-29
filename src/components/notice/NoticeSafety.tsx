'use client';

import React from 'react';
import { SupportedLanguage } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import {
  AlertOctagon,
  Ban,
  Flame,
  Volume2,
  MapPin,
  Check,
  PhoneCall,
  Globe,
} from 'lucide-react';

export interface CountryEmergency {
  code: string;
  country: string;
  flag: string;
  number: string;
  service: string;
}

interface NoticeSafetyProps {
  loc: LocalizedMedicationData;
  ui: UIStrings;
  activeLang: SupportedLanguage;
  isSpeaking: boolean;
  explainingSection: string | null;
  onExplainSection: (section: string) => void;
  hasRequestedLocation: boolean;
  userEmergency: CountryEmergency;
  isDetectingLocation: boolean;
  locationStatusMessage: string | null;
  onDetectEmergencyCountry: () => void;
  onSelectEmergencyCountry: (code: string) => void;
  onResetLocation: () => void;
  emergencyServices: Record<string, CountryEmergency>;
}

export default function NoticeSafety({
  loc,
  ui,
  activeLang,
  isSpeaking,
  explainingSection,
  onExplainSection,
  hasRequestedLocation,
  userEmergency,
  isDetectingLocation,
  locationStatusMessage,
  onDetectEmergencyCountry,
  onSelectEmergencyCountry,
  onResetLocation,
  emergencyServices,
}: NoticeSafetyProps) {
  const isSafetySpeaking = isSpeaking && explainingSection === 'safety';

  return (
    <section className="relative w-full pt-16 pb-36 bg-gradient-to-b from-[#180404] via-[#2a0606] to-[#120202] text-white overflow-hidden">
      
      {/* Top Incoming Ramp */}
      <div className="absolute -top-1 inset-x-0 h-44 bg-gradient-to-b from-[#180404] via-[#1f0505]/90 to-transparent pointer-events-none z-20" />

      {/* Radiant Red Ambient Orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[450px] bg-red-600/20 blur-[160px] pointer-events-none rounded-full animate-pulse" />
      <div className="absolute top-10 left-10 w-96 h-96 bg-red-500/15 blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-rose-600/20 blur-[150px] pointer-events-none rounded-full" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-black uppercase tracking-wider text-red-100 bg-red-500/25 border border-red-400/50 px-4 py-1.5 rounded-full shadow-lg">
            <AlertOctagon className="size-4 text-red-400" />
            {ui.safetyTag}
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-lg" style={{ color: '#ffffff' }}>
            {ui.safetyTitle}
          </h2>
          <p className="text-sm sm:text-base text-red-100 font-medium leading-relaxed" style={{ color: '#fee2e2' }}>
            {ui.safetySubtitle}
          </p>

          {/* Audio Explanation Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onExplainSection('safety')}
              className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-md cursor-pointer ${
                isSafetySpeaking
                  ? 'bg-red-600 text-white animate-pulse ring-4 ring-red-400/50'
                  : 'bg-red-950/80 hover:bg-red-900 text-red-100 border border-red-500/60'
              }`}
            >
              <Volume2 className="size-4 text-red-400" />
              <span>
                {isSafetySpeaking
                  ? ui.stopExplain
                  : activeLang === 'darija'
                  ? 'شرح ليا موانع الاستعمال والمخاطر بالصوت'
                  : activeLang === 'ar'
                  ? 'استمع لشرح موانع الاستعمال والمخاطر'
                  : "Écouter l'explication des risques"}
              </span>
            </button>
          </div>
        </div>

        {/* 2 High-Contrast Risk Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          
          {/* Column 1 : Strictly Forbidden */}
          <div className="p-7 sm:p-8 rounded-3xl bg-[#1c0404] border-2 border-red-500/60 shadow-[0_25px_60px_rgba(0,0,0,0.8)] space-y-5 text-white backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-red-400/80 to-transparent" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="size-11 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold shadow-md">
                  <Ban className="size-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-300 block">
                    {ui.strictForbiddenTag}
                  </span>
                  <h3 className="text-xl font-black text-white" style={{ color: '#ffffff' }}>
                    {ui.strictForbiddenTag}
                  </h3>
                </div>
              </div>

              <span className="text-xs font-black uppercase px-3.5 py-1 rounded-full bg-red-600 text-white shadow-sm tracking-wider">
                {ui.strictForbiddenBadge}
              </span>
            </div>

            <ul className="space-y-3 text-sm text-red-50 font-medium">
              {loc.contre_indications.map((ci, idx) => (
                <li key={idx} className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-black/40 border border-red-500/40">
                  <span className="size-2 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span className="text-white font-medium text-xs sm:text-sm leading-relaxed" style={{ color: '#ffffff' }}>
                    {ci}
                  </span>
                </li>
              ))}
            </ul>

            {loc.mises_en_garde.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-black/60 border border-red-500/40 text-xs font-bold text-red-100 space-y-1">
                {loc.mises_en_garde.map((mg, idx) => (
                  <div key={idx} className="leading-relaxed">{mg}</div>
                ))}
              </div>
            )}
          </div>

          {/* Column 2 : Urgent Symptoms / Stop Treatment */}
          <div className="p-7 sm:p-8 rounded-3xl bg-[#1c0404] border-2 border-red-500/60 shadow-[0_25px_60px_rgba(0,0,0,0.8)] space-y-5 text-white backdrop-blur-xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-red-400/80 to-transparent" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="size-11 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold shadow-md">
                  <Flame className="size-6 text-white" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-300 block">
                    {ui.warningSignsTag}
                  </span>
                  <h3 className="text-xl font-black text-white" style={{ color: '#ffffff' }}>
                    {ui.warningSignsTag}
                  </h3>
                </div>
              </div>

              <span className="text-xs font-black uppercase px-3.5 py-1 rounded-full bg-red-600 text-white shadow-sm tracking-wider">
                {ui.warningSignsBadge}
              </span>
            </div>

            <ul className="space-y-3 text-sm text-red-50 font-medium">
              {loc.effets_indesirables.urgents.map((eff, idx) => (
                <li key={idx} className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-black/40 border border-red-500/40">
                  <span className="size-2 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span className="text-white font-medium text-xs sm:text-sm leading-relaxed" style={{ color: '#ffffff' }}>
                    {eff}
                  </span>
                </li>
              ))}
            </ul>

            {loc.effets_indesirables.frequents.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-black/60 border border-red-500/40 text-xs font-bold text-red-100 space-y-1">
                {loc.effets_indesirables.frequents.map((eff, idx) => (
                  <div key={idx} className="leading-relaxed">{eff}</div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Dynamic Emergency Callout with Country Detector */}
        <div className="max-w-4xl mx-auto p-6 sm:p-7 rounded-3xl bg-black/80 backdrop-blur-xl border-2 border-red-500/50 shadow-2xl space-y-5 text-white">
          {!hasRequestedLocation ? (
            /* State 1: Prompt Location */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <strong className="text-base font-black text-white flex items-center justify-center sm:justify-start gap-2" style={{ color: '#ffffff' }}>
                    <AlertOctagon className="size-5 text-amber-400" />
                    {ui.emergencyTitle}
                  </strong>
                  <p className="text-xs text-red-100">
                    {ui.emergencySubtitle}
                  </p>
                </div>

                <button
                  onClick={onDetectEmergencyCountry}
                  disabled={isDetectingLocation}
                  className="px-6 py-3 rounded-2xl bg-white hover:bg-red-50 text-red-700 font-black text-sm flex items-center gap-2 shadow-xl transition-transform hover:scale-105 cursor-pointer shrink-0"
                >
                  <MapPin className={`size-4 text-red-600 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                  <span>{isDetectingLocation ? '...' : ui.detectLocationBtn}</span>
                </button>
              </div>

              {/* Quick Country Pills */}
              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-[11px] font-mono uppercase text-red-200 mr-1">{ui.directChoice}</span>
                {Object.values(emergencyServices).map((srv) => (
                  <button
                    key={srv.code}
                    onClick={() => onSelectEmergencyCountry(srv.code)}
                    className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{srv.flag}</span>
                    <span>{srv.country} ({srv.number})</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* State 2: Emergency Service Display & Call */
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="text-2xl">{userEmergency.flag}</span>
                  <div>
                    <strong className="text-base font-black text-white block" style={{ color: '#ffffff' }}>
                      {userEmergency.service} • {userEmergency.country}
                    </strong>
                    <span className="text-xs text-red-100">
                      {userEmergency.service}
                    </span>
                  </div>
                </div>
                {locationStatusMessage && (
                  <p className="text-xs text-emerald-300 font-mono font-bold flex items-center justify-center sm:justify-start gap-1">
                    <Check className="size-3.5" /> {locationStatusMessage}
                  </p>
                )}
              </div>

              {/* Direct Emergency Call Button */}
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`tel:${userEmergency.number}`}
                  className="px-8 py-3.5 rounded-2xl bg-white hover:bg-red-50 text-red-700 font-black text-base flex items-center gap-2.5 shadow-2xl transition-transform hover:scale-105 cursor-pointer ring-4 ring-white/30"
                >
                  <PhoneCall className="size-5 text-red-600 animate-bounce" />
                  <span>{ui.callSAMU} {userEmergency.number} ({userEmergency.country})</span>
                </a>

                <button
                  onClick={onResetLocation}
                  className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 cursor-pointer"
                  title={ui.changeCountry}
                >
                  <Globe className="size-4" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Downward gradient bridge towards Section 5 */}
      <div className="absolute -bottom-1 inset-x-0 h-64 bg-gradient-to-b from-transparent via-[#140202]/85 via-30% via-slate-800/20 via-65% to-[#f8fafc] pointer-events-none z-20" />
    </section>
  );
}
