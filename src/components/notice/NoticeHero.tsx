'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { SupportedLanguage } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import FreeRoamingMascot from '@/components/FreeRoamingMascot';
import Interactive3DPill from '@/components/Interactive3DPill';
import {
  ArrowLeft,
  Activity,
  Zap,
  Volume2,
  VolumeX,
  Play,
  Pause,
  FileText,
  Sparkles,
  Headphones,
  CheckCircle2,
  Lock,
  Mic,
} from 'lucide-react';

interface NoticeHeroProps {
  loc: LocalizedMedicationData;
  ui: UIStrings;
  activeLang: SupportedLanguage;
  isSpeaking: boolean;
  explainingSection: string | null;
  playbackSpeed: number;
  isMuted: boolean;
  onToggleVoice: () => void;
  onToggleSpeed: () => void;
  onToggleMute: () => void;
  onExplainSection: (section: string) => void;
  onOpenNoticeModal: () => void;
}

export default function NoticeHero({
  loc,
  ui,
  activeLang,
  isSpeaking,
  explainingSection,
  playbackSpeed,
  isMuted,
  onToggleVoice,
  onToggleSpeed,
  onToggleMute,
  onExplainSection,
  onOpenNoticeModal,
}: NoticeHeroProps) {
  const router = useRouter();

  const isHeroSpeaking = isSpeaking && (!explainingSection || explainingSection === 'hero');

  return (
    <div className="relative w-full pt-4 sm:pt-6 pb-20 sm:pb-28 overflow-hidden">
      
      {/* Top Floating Control Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-8 sm:mb-10">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          
          {/* App Branding Badge */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-black tracking-tight text-blue-700 bg-blue-50 px-3 py-1 rounded-xl border border-blue-200">
              DwaDiyali • دوا ديالي
            </span>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2">
            {/* Dr. Pilly Global Voice Play/Pause Pill */}
            <div className="flex items-center bg-white border border-slate-200/90 rounded-2xl p-1 shadow-2xs gap-1">
              <button
                onClick={onToggleVoice}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isHeroSpeaking
                    ? 'bg-blue-600 text-white animate-pulse shadow-sm'
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                }`}
              >
                {isHeroSpeaking ? (
                  <>
                    <Pause className="size-3.5 fill-current" />
                    <span>{ui.pause} Dr. Pilly</span>
                  </>
                ) : (
                  <>
                    <Play className="size-3.5 fill-current" />
                    <span>{ui.listen} Dr. Pilly</span>
                  </>
                )}
              </button>

              <button
                onClick={onToggleSpeed}
                className="px-2 py-1 text-[11px] font-mono font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                title="Vitesse de lecture"
              >
                {playbackSpeed}x
              </button>

              <button
                onClick={onToggleMute}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                title={isMuted ? 'Activer le son' : 'Couper le son'}
              >
                {isMuted ? <VolumeX className="size-3.5 text-rose-500" /> : <Volume2 className="size-3.5 text-blue-600" />}
              </button>
            </div>

            {/* Official Leaflet Modal Trigger */}
            <button
              onClick={onOpenNoticeModal}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200/90 bg-white hover:bg-slate-50 text-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <FileText className="size-3.5 text-blue-600" />
              <span>{ui.officialNotice}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Hero Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* ========================================================= */}
          {/* COLUMN 1 (LEFT) : DR. PILLY 3D MASCOT & SPEECH BUBBLE     */}
          {/* ========================================================= */}
          <div className="lg:col-span-4 space-y-3.5">
            
            {/* Secondary Sub-Bar */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push('/scan')}
                className="px-3 py-1 rounded-xl bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 font-semibold text-xs flex items-center gap-1 shadow-2xs cursor-pointer"
              >
                <ArrowLeft className="size-3" />
                <span>{ui.back}</span>
              </button>
              <div className="px-3 py-1 rounded-xl bg-white border border-slate-200/90 text-slate-600 font-semibold text-xs flex items-center gap-1.5 shadow-2xs">
                <Activity className="size-3 text-blue-600" />
                <span>{ui.productCard}</span>
              </div>
            </div>

            {/* 3D Dr. Pilly Mascot Stage */}
            <div className="relative flex justify-center pt-1 pb-1">
              <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] opacity-40 pointer-events-none rounded-2xl" />
              <div className="relative z-10 w-full h-[260px] sm:h-[290px] flex items-center justify-center">
                <FreeRoamingMascot
                  embedded={true}
                  visible={true}
                  mood="happy"
                  autoSpeak={false}
                  showBubble={false}
                  language={activeLang}
                  speechText={loc.introSpeech}
                />
              </div>
            </div>

            {/* Speech Bubble beneath Dr. Pilly with Tail */}
            <div className="relative rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-2.5">
              {/* Comic Pointer Tail */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-t border-l border-slate-200 rotate-45" />

              {/* Bubble Header */}
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-mono font-bold flex items-center gap-1">
                    <Zap className="size-3 text-blue-600 fill-current" /> Dr. Pilly
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">
                    {activeLang}
                  </span>
                </div>

                <button
                  onClick={() => onExplainSection('hero')}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Volume2 className="size-3.5 text-blue-600" />
                  <span>{ui.reListen}</span>
                </button>
              </div>

              {/* Bubble Dialogue Text */}
              <p className="text-xs text-slate-700 leading-relaxed font-medium relative z-10">
                {loc.introSpeech}
              </p>

              {/* Bottom-right mic action button */}
              <div className="flex justify-end pt-0.5 relative z-10">
                <button
                  onClick={() => onExplainSection('hero')}
                  className={`size-9 rounded-full flex items-center justify-center shadow-xs cursor-pointer transition-transform hover:scale-105 ${
                    isHeroSpeaking
                      ? 'bg-blue-600 text-white animate-pulse ring-4 ring-blue-300'
                      : 'bg-blue-600 text-white'
                  }`}
                  title={ui.explainSection}
                >
                  <Mic className="size-4" />
                </button>
              </div>
            </div>

          </div>

          {/* ========================================================= */}
          {/* COLUMN 2 (CENTER) : PHARMACOLOGICAL IDENTITY & DETAILS    */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Brand Name + Form Badge */}
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-950">
                {loc.nom_commercial}
              </h1>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {loc.forme}
              </span>
            </div>

            {/* Active Substances Stacked in Vivid Blue as Reference */}
            <div className="space-y-1 text-2xl sm:text-3xl font-black text-blue-600 tracking-tight">
              {loc.dosage && loc.dosage.includes('+') ? (
                loc.dosage.split('+').map((sub, idx, arr) => (
                  <div key={idx}>
                    {sub.trim()} {idx < arr.length - 1 ? '+' : ''}
                  </div>
                ))
              ) : (
                <div>{loc.dosage}</div>
              )}
            </div>

            {/* Category Sparkle Badge */}
            <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80 w-fit">
              <Sparkles className="size-3.5 text-blue-600" />
              <span>{loc.classe}</span>
            </div>

            {/* Clinical Purpose Description */}
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              {loc.description}
            </p>

            {/* Voice Guide Card */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 flex items-start gap-3 shadow-2xs">
              <div className="size-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Headphones className="size-4" />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 block">
                  {ui.audioGuide} • {activeLang.toUpperCase()}
                </span>
                <p className="text-xs font-medium text-slate-800 leading-snug">
                  {loc.galenicRule}
                </p>
              </div>
            </div>

            {/* Mandatory Legal Mention */}
            <div className="text-[11px] text-slate-500 font-medium leading-tight">
              {(loc.classe || '').toLowerCase().includes('complément') ||
              (loc.classe || '').toLowerCase().includes('مكمل') ||
              (loc.classe || '').toLowerCase().includes('supplement')
                ? activeLang === 'en'
                  ? "Mandatory Legal Notice: DIETARY SUPPLEMENT IS NOT A MEDICINE"
                  : activeLang === 'ar'
                  ? "تنويه قانوني إلزامي: المكمل الغذائي ليس دواءً"
                  : activeLang === 'darija'
                  ? "إشعار قانوني إلزامي: هاد المكمل الغذائي راه ماشي دوا"
                  : "Mention Légale Obligatoire : COMPLÉMENT ALIMENTAIRE N'EST PAS UN MÉDICAMENT"
                : ui.legalFooter}
            </div>

            {/* Galenic Safety Check */}
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
              <span>{loc.galenicRule}</span>
            </div>

          </div>

          {/* ========================================================= */}
          {/* COLUMN 3 (RIGHT) : 3D INTERACTIVE PILL & CONTROLS         */}
          {/* ========================================================= */}
          <div className="lg:col-span-3 flex flex-col items-center">
            <div className="w-full relative flex items-center justify-center">
              <Interactive3DPill
                colorA={0xf59e0b}
                colorB={0xfbbf24}
                shape={loc.forme?.toLowerCase().includes('effervescent') ? 'effervescent' : 'tablet'}
                label={loc.nom_commercial?.split(' ')[0] || 'DWA'}
                dosage={loc.dosage_badge}
                medicationId={loc.id}
                turnHint={ui.turn3dHint}
              />
            </div>

            {/* Official Security Notice */}
            <div className="mt-3 flex items-center justify-center gap-2 text-[11px] font-mono text-slate-500">
              <Lock className="size-3 text-slate-400" />
              <span>
                {activeLang === 'darija'
                  ? 'معطيات محمية • نشرة معتمدة'
                  : activeLang === 'ar'
                  ? 'بيانات مؤمنة • نشرة معتمدة'
                  : activeLang === 'en'
                  ? 'Encrypted Data • Official Leaflet'
                  : 'Données sécurisées • Notices officielles'}
              </span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
