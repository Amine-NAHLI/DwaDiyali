'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useApp } from '@/lib/app-state';
import { SupportedLanguage } from '@/types/medication';
import { UI_STRINGS } from '@/lib/medication-i18n';
import { audioManager } from '@/lib/audio';
import { orchestrator } from '@/services/agents/orchestrator';
import { safetyAgent, GLOBAL_EMERGENCY_DIRECTORY } from '@/services/agents/safety-agent';

// Modular Notice Components
import NoticeHero from '@/components/notice/NoticeHero';
import NoticeMechanism from '@/components/notice/NoticeMechanism';
import NoticeDosage from '@/components/notice/NoticeDosage';
import NoticeSafety, { CountryEmergency } from '@/components/notice/NoticeSafety';
import NoticeFaq from '@/components/notice/NoticeFaq';
import NoticeModal from '@/components/notice/NoticeModal';
import NoticeNotFound from '@/components/notice/NoticeNotFound';
import { NoticeInteractionRadar } from '@/components/notice/NoticeInteractionRadar';
import { NoticeVoiceQA } from '@/components/notice/NoticeVoiceQA';
import { FileText } from 'lucide-react';

const EMERGENCY_SERVICES: Record<string, CountryEmergency> = GLOBAL_EMERGENCY_DIRECTORY;

function NoticeDetailContent() {
  const params = useParams();
  const { language, userName } = useApp();
  const medId = (params?.id as string) || '';

  const activeLang: SupportedLanguage = language || 'darija';
  const ui = UI_STRINGS[activeLang] || UI_STRINGS.fr;

  const [sessionMed, setSessionMed] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem('current_medication');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.id?.toLowerCase() === medId.toLowerCase()) {
            setSessionMed(parsed);
          }
        }
      } catch {}
    }
  }, [medId]);

  // Master Orchestration Pipeline
  const orchestration = useMemo(() => {
    return orchestrator.orchestrate(medId, activeLang, 'MA', sessionMed, userName);
  }, [medId, activeLang, sessionMed, userName]);

  // Audio State & Explanations
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [explainingSection, setExplainingSection] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  // Interactive Section Controls
  const [timelineHour, setTimelineHour] = useState<number>(8); // 8h Matin default
  const [timeActionProgress, setTimeActionProgress] = useState<number>(1); // 1h default
  const [activeSituation, setActiveSituation] = useState<'car' | 'drink' | 'paracetamol' | 'pregnancy'>('car');

  // Emergency Location State
  const [hasRequestedLocation, setHasRequestedLocation] = useState<boolean>(false);
  const [userEmergency, setUserEmergency] = useState<CountryEmergency>(EMERGENCY_SERVICES.MA);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationStatusMessage, setLocationStatusMessage] = useState<string | null>(null);

  // Official Notice Modal State
  const [isNoticeDrawerOpen, setIsNoticeDrawerOpen] = useState(false);
  const [activeNoticeTab, setActiveNoticeTab] = useState<string>('composition');
  const [noticeSearchQuery, setNoticeSearchQuery] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Audio manager state subscription
  useEffect(() => {
    return audioManager.subscribeState((speaking) => {
      setIsSpeaking(speaking);
      if (!speaking) {
        setExplainingSection(null);
      }
    });
  }, []);

  // Background pre-cache all 6 section speeches so playback is always instantaneous
  useEffect(() => {
    if (!orchestration.localizedData) return;
    const l = orchestration.localizedData;
    const items = [
      l.introSpeech,
      l.sectionExplanations.mechanism,
      l.sectionExplanations.dosage,
      l.sectionExplanations.safety,
      l.sectionExplanations.faq,
      l.sectionExplanations.notice,
    ];
    items.forEach((txt) => {
      if (txt) audioManager.prefetch(txt, activeLang);
    });
  }, [orchestration.localizedData, activeLang]);

  // When medication is not found in database, render the friendly fallback
  if (!orchestration.found || !orchestration.localizedData) {
    return <NoticeNotFound medicationId={medId} language={activeLang} />;
  }

  const { localizedData: loc, medication } = orchestration;

  // Dedicated Audio Explanation Handler for each section
  const handleExplainSection = (sectionKey: string) => {
    if (explainingSection === sectionKey && isSpeaking) {
      audioManager.stop();
      setExplainingSection(null);
      return;
    }

    audioManager.stop();
    setExplainingSection(sectionKey);

    let speechText = loc.introSpeech;
    if (sectionKey === 'hero') {
      speechText = loc.sectionExplanations.hero || loc.introSpeech;
    } else if (sectionKey === 'mechanism') {
      speechText = loc.sectionExplanations.mechanism;
    } else if (sectionKey === 'dosage') {
      speechText = loc.sectionExplanations.dosage;
    } else if (sectionKey === 'safety') {
      speechText = loc.sectionExplanations.safety;
    } else if (sectionKey === 'faq') {
      speechText = loc.sectionExplanations.faq;
    } else if (sectionKey === 'notice') {
      speechText = loc.sectionExplanations.notice;
    }

    audioManager.speak(speechText, activeLang, playbackSpeed);
  };

  const handleToggleVoice = () => {
    if (isSpeaking) {
      audioManager.stop();
      setExplainingSection(null);
    } else {
      handleExplainSection('hero');
    }
  };

  const handleCopyNoticeText = () => {
    if (typeof navigator !== 'undefined') {
      const summaryText = `NOTICE OFFICIELLE : ${loc.nom_commercial} ${loc.dosage}\nForme : ${loc.forme}\nComposition : ${loc.composition.substance_active}\nMode d'administration : ${loc.posologie.mode_administration}\nContre-indications : ${loc.contre_indications.join(' - ')}\nStatut : ${loc.statut_delivrance}`;
      navigator.clipboard.writeText(summaryText);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    }
  };

  // Location detection
  const handleDetectEmergencyCountry = () => {
    setIsDetectingLocation(true);
    setLocationStatusMessage(null);

    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          let detected = EMERGENCY_SERVICES.MA;

          if (lat >= 21 && lat <= 36 && lon >= -17 && lon <= -1) {
            detected = EMERGENCY_SERVICES.MA;
          } else if (lat >= 41 && lat <= 51 && lon >= -5 && lon <= 10) {
            detected = EMERGENCY_SERVICES.FR;
          } else if (lat >= 19 && lat <= 37 && lon >= -9 && lon <= 12) {
            detected = EMERGENCY_SERVICES.DZ;
          } else if (lat >= 30 && lat <= 38 && lon >= 7 && lon <= 12) {
            detected = EMERGENCY_SERVICES.TN;
          }

          setUserEmergency(detected);
          setHasRequestedLocation(true);
          setIsDetectingLocation(false);
          setLocationStatusMessage(`${detected.country} (${detected.number})`);
        },
        () => {
          setUserEmergency(EMERGENCY_SERVICES.MA);
          setHasRequestedLocation(true);
          setIsDetectingLocation(false);
          setLocationStatusMessage('Position par défaut : Maroc (141)');
        },
        { timeout: 8000 }
      );
    } else {
      setUserEmergency(EMERGENCY_SERVICES.MA);
      setHasRequestedLocation(true);
      setIsDetectingLocation(false);
      setLocationStatusMessage('Position par défaut : Maroc (141)');
    }
  };

  // Posologie section dynamic day/night theme colors
  const posologieTheme = {
    topBridge:
      timelineHour === 8
        ? 'from-transparent via-amber-50/40 to-amber-50/90'
        : timelineHour === 12
        ? 'from-transparent via-sky-50/40 to-sky-50/90'
        : 'from-transparent via-slate-900/60 to-[#090d18]',
    bg:
      timelineHour === 8
        ? 'bg-gradient-to-b from-amber-50/90 via-amber-100/40 to-amber-50/20'
        : timelineHour === 12
        ? 'bg-gradient-to-b from-sky-50/90 via-blue-50/40 to-sky-50/20'
        : 'bg-gradient-to-b from-[#090d18] via-[#10172a] to-[#180404]',
    badge:
      timelineHour === 8
        ? 'bg-amber-100 text-amber-950 border-amber-300'
        : timelineHour === 12
        ? 'bg-sky-100 text-sky-950 border-sky-300'
        : 'bg-indigo-900/70 !text-indigo-200 border-indigo-700/80',
    title:
      timelineHour === 8 ? 'text-amber-950' : timelineHour === 12 ? 'text-sky-950' : '!text-white',
    subtitle:
      timelineHour === 8 ? 'text-amber-900/80' : timelineHour === 12 ? 'text-sky-900/80' : '!text-indigo-200',
    cardActive:
      timelineHour === 8
        ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white border-transparent shadow-xl shadow-amber-500/30 ring-4 ring-amber-300/50'
        : timelineHour === 12
        ? 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white border-transparent shadow-xl shadow-blue-500/30 ring-4 ring-sky-300/50'
        : 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white border-transparent shadow-xl shadow-indigo-600/40 ring-4 ring-indigo-400/40',
    cardInactive:
      timelineHour === 8
        ? 'bg-white/95 text-slate-800 border-amber-200/80 hover:bg-white'
        : timelineHour === 12
        ? 'bg-white/95 text-slate-800 border-sky-200/80 hover:bg-white'
        : 'bg-[#131b2e]/90 text-indigo-100 border-indigo-800/80 hover:bg-[#18223a]',
    iconColorActive: 'text-white',
    iconColorInactive: timelineHour === 8 ? 'text-amber-500' : timelineHour === 12 ? 'text-blue-500' : 'text-indigo-400',
    timeTextActive: 'text-white',
    timeTextInactive: timelineHour === 8 ? 'text-amber-950' : timelineHour === 12 ? 'text-sky-950' : 'text-white',
    badgeActive: 'bg-white/20 text-white',
    badgeInactive:
      timelineHour === 8
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : timelineHour === 12
        ? 'bg-sky-50 text-sky-800 border-sky-200'
        : 'bg-indigo-950 text-indigo-300 border-indigo-800',
    ruleBar:
      timelineHour === 8
        ? 'bg-white/95 border-amber-300/80 text-amber-950 shadow-xs'
        : timelineHour === 12
        ? 'bg-white/95 border-sky-300/80 text-sky-950 shadow-xs'
        : 'bg-[#131c30] border-indigo-700/80 text-white shadow-lg',
    ruleBadge:
      timelineHour === 8
        ? 'bg-amber-500/15 border border-amber-400 text-amber-950'
        : timelineHour === 12
        ? 'bg-blue-500/15 border border-blue-400 text-blue-950'
        : 'bg-indigo-500/25 border border-indigo-400 text-indigo-100',
  };

  // FAQ light theme colors
  const faqTheme = {
    wrapper: 'from-[#f8fafc] via-[#f1f5f9] to-[#ffffff]',
    badge: 'bg-blue-50 text-blue-800 border-blue-200',
    buttonActive: 'bg-blue-600 text-white border-blue-600 shadow-md ring-4 ring-blue-100',
    answerBox: 'bg-white border-blue-200/80 text-slate-800',
    accent: 'text-blue-600',
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1. HERO SECTION */}
      <NoticeHero
        loc={loc}
        ui={ui}
        activeLang={activeLang}
        isSpeaking={isSpeaking}
        explainingSection={explainingSection}
        playbackSpeed={playbackSpeed}
        isMuted={isMuted}
        onToggleVoice={handleToggleVoice}
        onToggleSpeed={() => setPlaybackSpeed((prev) => (prev === 1.0 ? 1.25 : 1.0))}
        onToggleMute={() => {
          const newMuted = !isMuted;
          setIsMuted(newMuted);
          if (newMuted) audioManager.stop();
        }}
        onExplainSection={handleExplainSection}
        onOpenNoticeModal={() => setIsNoticeDrawerOpen(true)}
      />

      {/* 2. MECHANISM & PHARMACOKINETICS SECTION */}
      <NoticeMechanism
        loc={loc}
        ui={ui}
        activeLang={activeLang}
        isSpeaking={isSpeaking}
        explainingSection={explainingSection}
        timeActionProgress={timeActionProgress}
        setTimeActionProgress={setTimeActionProgress}
        onExplainSection={handleExplainSection}
        topBridgeClass={posologieTheme.topBridge}
      />

      {/* 3. DOSAGE & LIVING SCHEDULE SECTION (DAY/NIGHT DYNAMIC) */}
      <NoticeDosage
        loc={loc}
        ui={ui}
        activeLang={activeLang}
        isSpeaking={isSpeaking}
        explainingSection={explainingSection}
        timelineHour={timelineHour}
        setTimelineHour={setTimelineHour}
        onExplainSection={handleExplainSection}
        posologieTheme={posologieTheme}
      />

      {/* 3.5 RADAR D'INTERACTIONS MÉDICAMENTEUSES (DUO-SCAN) */}
      <NoticeInteractionRadar
        currentMed={loc}
        activeLang={activeLang}
        userName={userName}
      />

      {/* 4. SAFETY & EMERGENCY CALLOUT SECTION */}
      <NoticeSafety
        loc={loc}
        ui={ui}
        activeLang={activeLang}
        isSpeaking={isSpeaking}
        explainingSection={explainingSection}
        onExplainSection={handleExplainSection}
        hasRequestedLocation={hasRequestedLocation}
        userEmergency={userEmergency}
        isDetectingLocation={isDetectingLocation}
        locationStatusMessage={locationStatusMessage}
        onDetectEmergencyCountry={handleDetectEmergencyCountry}
        onSelectEmergencyCountry={(code) => {
          if (EMERGENCY_SERVICES[code]) {
            setUserEmergency(EMERGENCY_SERVICES[code]);
            setHasRequestedLocation(true);
            setLocationStatusMessage(null);
          }
        }}
        onResetLocation={() => setHasRequestedLocation(false)}
        emergencyServices={EMERGENCY_SERVICES}
      />

      {/* 4.5 QUESTION VOCALE OUVERTE À DR. PILLY (VOICE AI Q&A) */}
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6">
        <NoticeVoiceQA
          medication={{
            id: medication?.id || medId,
            name: `${(medication as any)?.nom_commercial || (loc as any)?.nom_commercial || 'Médicament'} ${(medication as any)?.dosage || ''}`.trim(),
            dci: (medication as any)?.composition?.substance_active || (loc as any)?.composition?.substance_active || '',
            category: (medication as any)?.classe_pharmaco_therapeutique || (loc as any)?.classe_pharmaco_therapeutique || ''
          }}
          activeLang={activeLang}
          userName={userName}
        />
      </div>

      {/* 5. PRACTICAL FAQ SECTION (LIGHT THEME) */}
      <NoticeFaq
        loc={loc}
        ui={ui}
        activeLang={activeLang}
        isSpeaking={isSpeaking}
        explainingSection={explainingSection}
        activeSituation={activeSituation}
        setActiveSituation={setActiveSituation}
        onExplainSection={handleExplainSection}
        faqTheme={faqTheme}
      />

      {/* 6. FOOTER */}
      <footer className="w-full pt-10 pb-20 bg-slate-100/70 text-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <button
            onClick={() => setIsNoticeDrawerOpen(true)}
            className="px-8 py-4 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-md hover:shadow-lg cursor-pointer inline-flex items-center gap-2.5"
          >
            <FileText className="size-4 text-blue-400" />
            <span>
              {activeLang === 'darija'
                ? 'الاطلاع على النشرة الرسمية المعتمدة (DMP / وزارة الصحة)'
                : activeLang === 'ar'
                ? 'الاطلاع على النشرة الرسمية المعتمدة (DMP / وزارة الصحة)'
                : 'Consulter la notice officielle certifiée (DMP / Ministère de la Santé)'}
            </span>
          </button>

          <p className="text-xs text-slate-500 font-medium">
            {loc.statut_delivrance} • {medication?.titulaire_amm || 'Laboratoire Agréé'}
          </p>
        </div>
      </footer>

      {/* 7. OFFICIAL LEAFLET MODAL */}
      <NoticeModal
        isOpen={isNoticeDrawerOpen}
        onClose={() => setIsNoticeDrawerOpen(false)}
        loc={loc}
        ui={ui}
        activeLang={activeLang}
        medication={medication}
        noticeSearchQuery={noticeSearchQuery}
        setNoticeSearchQuery={setNoticeSearchQuery}
        activeNoticeTab={activeNoticeTab}
        setActiveNoticeTab={setActiveNoticeTab}
        copiedNotice={copiedNotice}
        onCopyNotice={handleCopyNoticeText}
        isSpeaking={isSpeaking}
        explainingSection={explainingSection}
        onExplainSection={handleExplainSection}
      />

    </div>
  );
}

export default function NoticeDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-slate-500 font-medium text-sm">
          Chargement du guide DwaDiyali...
        </div>
      }
    >
      <NoticeDetailContent />
    </React.Suspense>
  );
}
