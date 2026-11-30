'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import FreeRoamingMascot from '@/components/FreeRoamingMascot';
import HeroDeviceMockup from '@/components/HeroDeviceMockup';
import {
  Globe,
  Mic,
  ArrowRight,
  Check,
  Sparkles,
  Volume2,
  Search,
  Smartphone,
  ClipboardCheck,
  Lock,
  User,
} from 'lucide-react';
import { useApp } from '@/lib/app-state';
import { SupportedLanguage } from '@/types/medication';
import { detectSpokenLanguage, audioManager } from '@/lib/audio';
import { SCAN_GUIDANCE_GREETINGS } from '@/app/scan/page';

export function getWelcomeGreeting(lang: SupportedLanguage, name?: string): string {
  const cleanName = (name || '').trim();
  if (lang === 'darija') {
    return cleanName
      ? `سلام ${cleanName} ! مرحبا بك ! أنا دكتور بيلي، فرحان بزاف حينت غادي نعاونك تفهم الدوا ديالك بطريقة ساهلة ومفهومة. يلا نبداو بكل حماس !`
      : `سلام ! مرحبا بك ! أنا دكتور بيلي، فرحان بزاف حينت غادي نعاونك تفهم الدوا ديالك بطريقة ساهلة ومفهومة. يلا نبداو بكل حماس !`;
  }
  if (lang === 'ar') {
    return cleanName
      ? `أهلاً وسهلاً بك يا ${cleanName} ! أنا الدكتور بيلي، مرشدك الطبي الذكي. سأشرح لك نشرات الأدوية بكل وضوح وأمان لنضمن صحتك دائماً. هيا بنا نبدأ !`
      : `أهلاً وسهلاً بك ! أنا الدكتور بيلي، مرشدك الطبي الذكي. سأشرح لك نشرات الأدوية بكل وضوح وأمان لنضمن صحتك دائماً. هيا بنا نبدأ !`;
  }
  if (lang === 'en') {
    return cleanName
      ? `Hello ${cleanName}! So wonderful to meet you! I am Dr. Pilly, your personal medical guide. Together, we will make understanding your prescriptions simple, clear, and safe. Let's get started!`
      : `Hello! So wonderful to meet you! I am Dr. Pilly, your personal medical guide. Together, we will make understanding your prescriptions simple, clear, and safe. Let's get started!`;
  }
  return cleanName
    ? `Bonjour ${cleanName} ! Ravi de faire votre connaissance ! Je suis Dr. Pilly, votre guide médical interactif. Ensemble, nous allons décrypter tous vos médicaments en toute simplicité. C'est parti !`
    : `Bonjour ! Ravi de faire votre connaissance ! Je suis Dr. Pilly, votre guide médical interactif. Ensemble, nous allons décrypter tous vos médicaments en toute simplicité. C'est parti !`;
}

export const WELCOME_GREETINGS: Record<SupportedLanguage, string> = {
  darija: getWelcomeGreeting('darija'),
  ar: getWelcomeGreeting('ar'),
  fr: getWelcomeGreeting('fr'),
  en: getWelcomeGreeting('en'),
};

const PAGE_TEXTS: Record<
  SupportedLanguage,
  {
    stepBadge: string;
    titlePre: string;
    titleHighlight: string;
    speechPrompt: string;
    reListen: string;
    voicePrompt: string;
    parlerBtn: string;
    continueBtn: string;
    nameInputLabel: string;
    nameInputPlaceholder: string;
    nameInputHint: string;
    cards: Record<
      SupportedLanguage,
      { title: string; sub: string; region: string }
    >;
    steps: Array<{ label: string; desc: string }>;
    security: string;
  }
> = {
  fr: {
    stepBadge: "Étape 1 • Configuration de la langue",
    titlePre: "Dans quelle langue souhaitez-vous consulter votre",
    titleHighlight: "notice ?",
    speechPrompt: "Bonjour ! Je suis Dr. Pilly. Dans quelle langue souhaitez-vous consulter votre notice ?",
    reListen: "Réécouter",
    voicePrompt: "Vous préférez parler ? Cliquez sur",
    parlerBtn: "Parler",
    continueBtn: "Continuer vers le scanner de médicament",
    nameInputLabel: "Comment vous appelez-vous ?",
    nameInputPlaceholder: "Votre prénom (ex : Amine, Sarah...)",
    nameInputHint: "Dr. Pilly vous appellera par votre prénom",
    cards: {
      fr: { title: "Français", sub: "Notice & Posologie", region: "Langue officielle" },
      darija: { title: "Darija", sub: "الدارجة المغربية", region: "Maroc / Maghreb" },
      ar: { title: "Arabe Standard", sub: "(العربية الفصحى)", region: "Monde Arabe" },
      en: { title: "English", sub: "(Medical Leaflet)", region: "International" },
    },
    steps: [
      { label: "Étape 1 :", desc: "Choix de la langue" },
      { label: "Étape 2 :", desc: "Scan ou photo de la boîte" },
      { label: "Étape 3 :", desc: "Explication interactive & Dr. Pilly" },
    ],
    security: "Données sécurisées • Notices officielles",
  },
  darija: {
    stepBadge: "المرحلة 1 • إعداد لغة الشرح",
    titlePre: "فأشمن لغة بغيتي تقرا وتسمع",
    titleHighlight: "النشرة ديالك ؟",
    speechPrompt: "سلام ! أنا دكتور بيلي. فأشمن لغة بغيتي تفهم وتسمع الشرح ديال الدوا ديالك ؟",
    reListen: "عاود سمع",
    voicePrompt: "كتفضل تهضر ؟ ورّك على",
    parlerBtn: "تكلم",
    continueBtn: "المتابعة إلى ماسح الدواء",
    nameInputLabel: "شنو سميتك ؟ (اختياري)",
    nameInputPlaceholder: "الاسم ديالك (مثال: أمين، سارة...)",
    nameInputHint: "باش دكتور بيلي يعيط ليك بسميتك",
    cards: {
      fr: { title: "الفرنسية", sub: "نشرة الدواء والجرعات", region: "اللغة الرسمية" },
      darija: { title: "الدارجة المغربية", sub: "شرح بالدارجة وساهل", region: "المغرب الكبير" },
      ar: { title: "العربية الفصحى", sub: "نشرة طبية باللغة العربية", region: "العالم العربي" },
      en: { title: "الإنجليزية", sub: "Medical Leaflet", region: "دولي" },
    },
    steps: [
      { label: "المرحلة 1 :", desc: "اختيار لغة الشرح" },
      { label: "المرحلة 2 :", desc: "تصوير باكيطة الدوا" },
      { label: "المرحلة 3 :", desc: "الشرح الصوتي والتفاعلي" },
    ],
    security: "معلومات مؤمنة • نشرات طبية رسمية",
  },
  ar: {
    stepBadge: "الخطوة 1 • إعداد لغة الشرح",
    titlePre: "بأي لغة ترغب في قراءة وسماع",
    titleHighlight: "نشرة الدواء ؟",
    speechPrompt: "أهلاً بك ! أنا الدكتور بيلي. بأي لغة تفضل قراءة وسماع إرشادات دوائك ؟",
    reListen: "إعادة الاستماع",
    voicePrompt: "هل تفضل التحدث ؟ انقر على",
    parlerBtn: "تحدث",
    continueBtn: "المتابعة إلى ماسح الأدوية",
    nameInputLabel: "ما هو اسمك الكريم ؟ (اختياري)",
    nameInputPlaceholder: "اكتب اسمك هنا (مثال: أمين، فاطمة...)",
    nameInputHint: "ليخاطبك الدكتور بيلي باسمك شخصياً",
    cards: {
      fr: { title: "الفرنسية", sub: "النشرة والجرعات الدوائية", region: "اللغة الرسمية" },
      darija: { title: "الدارجة المغربية", sub: "اللهجة المغربية المبسطة", region: "المغرب العربي" },
      ar: { title: "العربية الفصحى", sub: "نشرة طبية باللغة العربية", region: "العالم العربي" },
      en: { title: "الإنجليزية", sub: "Medical Leaflet", region: "دولي" },
    },
    steps: [
      { label: "الخطوة 1 :", desc: "تحديد لغة الإرشاد" },
      { label: "الخطوة 2 :", desc: "مسح علبة الدواء" },
      { label: "الخطوة 3 :", desc: "الدليل التفاعلي الصوتي" },
    ],
    security: "بيانات مشفرة وآمنة • نشرات معتمدة رسمياً",
  },
  en: {
    stepBadge: "Step 1 • Language Configuration",
    titlePre: "In which language would you like to consult your",
    titleHighlight: "leaflet?",
    speechPrompt: "Hello! I am Dr. Pilly. In which language would you like to consult your medical leaflet?",
    reListen: "Listen again",
    voicePrompt: "Prefer to speak? Click on",
    parlerBtn: "Speak",
    continueBtn: "Continue to medicine scanner",
    nameInputLabel: "What is your name? (Optional)",
    nameInputPlaceholder: "Your name (e.g. Alex, Sarah...)",
    nameInputHint: "Dr. Pilly will address you by name",
    cards: {
      fr: { title: "French", sub: "Leaflet & Dosage", region: "Official language" },
      darija: { title: "Darija", sub: "Moroccan Dialect", region: "Morocco / Maghreb" },
      ar: { title: "Standard Arabic", sub: "Modern Standard Arabic", region: "Arab World" },
      en: { title: "English", sub: "Medical Leaflet", region: "International" },
    },
    steps: [
      { label: "Step 1:", desc: "Select Preferred Language" },
      { label: "Step 2:", desc: "Scan Medicine Box" },
      { label: "Step 3:", desc: "Interactive Guide & Dr. Pilly" },
    ],
    security: "Encrypted data • Official leaflets",
  },
};

const LANGUAGES: Array<{
  code: SupportedLanguage;
  codeBadge: string;
}> = [
  { code: 'fr', codeBadge: 'FR' },
  { code: 'darija', codeBadge: 'MA' },
  { code: 'ar', codeBadge: 'AR' },
  { code: 'en', codeBadge: 'EN' },
];

export default function HomePage() {
  const router = useRouter();
  const { setLanguage, userName, setUserName } = useApp();

  // Screen 1: Start phase -> when false, show initial clean landing. When true, show language choices.
  const [hasStarted, setHasStarted] = useState(false);

  // Selected language: strictly null initially so nothing is checked by default!
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage | null>(null);

  // Active language for texts (defaults to 'fr' until user clicks or speaks)
  const activeLang: SupportedLanguage = selectedLang || 'fr';
  const currentTexts = PAGE_TEXTS[activeLang];
  const welcomeSpeech = getWelcomeGreeting(activeLang, userName);

  // Voice detection state
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  // Prefetch audio greetings on mount so button clicks play in 0ms instant response
  useEffect(() => {
    (['fr', 'darija', 'ar', 'en'] as SupportedLanguage[]).forEach((l) => {
      audioManager.prefetch(getWelcomeGreeting(l, userName), l);
      audioManager.prefetch(SCAN_GUIDANCE_GREETINGS[l], l);
    });
  }, [userName]);

  const handleStartExperience = () => {
    audioManager.unlock();
    setHasStarted(true);
  };

  const handleNameChange = (val: string) => {
    setUserName(val);
    (['fr', 'darija', 'ar', 'en'] as SupportedLanguage[]).forEach((l) => {
      audioManager.prefetch(getWelcomeGreeting(l, val), l);
    });
  };

  const handleSelectLanguage = (lang: SupportedLanguage) => {
    setSelectedLang(lang);
    setLanguage(lang);
    const greeting = getWelcomeGreeting(lang, userName);
    if (greeting) {
      audioManager.speak(greeting, lang);
    }
  };

  const handleReplayGreeting = () => {
    const greeting = getWelcomeGreeting(activeLang, userName);
    if (greeting) {
      audioManager.speak(greeting, activeLang);
    }
  };

  const handleVoiceDetection = async () => {
    setIsListening(true);
    setVoiceNotice(
      activeLang === 'ar' || activeLang === 'darija'
        ? 'جاري الاستماع... تحدث بجملة في لغتك المفضلة.'
        : 'Écoute en cours... Dites une phrase dans votre langue.'
    );

    try {
      const result = await detectSpokenLanguage();
      setSelectedLang(result.language);
      setLanguage(result.language);
      setVoiceNotice(`Langue reconnue : ${result.language.toUpperCase()}`);

      const greeting = getWelcomeGreeting(result.language, userName);
      if (greeting) {
        audioManager.speak(greeting, result.language);
      }

      setTimeout(() => {
        setIsListening(false);
        setVoiceNotice(null);
      }, 1500);
    } catch {
      setVoiceNotice(
        activeLang === 'ar' || activeLang === 'darija'
          ? 'الميكروفون غير متوفر. يرجى اختيار لغتك أعلاه.'
          : 'Microphone non disponible. Veuillez choisir votre langue ci-dessus.'
      );
      setTimeout(() => {
        setIsListening(false);
        setVoiceNotice(null);
      }, 2500);
    }
  };

  const handleProceed = () => {
    audioManager.stop();
    router.push('/scan');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 relative overflow-x-hidden selection:bg-blue-100">
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center relative z-10">
        {/* Phase 0 : The "Start" Screen - Clean, Realistic & Airy (No AI-slop tags, No navbar) */}
        {!hasStarted ? (
          <div className="w-full relative">
            {/* Background Dot Matrix Pattern on the left */}
            <div
              className="absolute -top-12 -left-12 w-[340px] h-[340px] opacity-40 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#94a3b8 1.2px, transparent 1.2px)',
                backgroundSize: '18px 18px',
                maskImage: 'radial-gradient(circle at 30% 40%, black 50%, transparent 95%)',
                WebkitMaskImage: 'radial-gradient(circle at 30% 40%, black 50%, transparent 95%)',
              }}
            />

            {/* Hero Main: Left Content + Right Floating 3D Device Mockup */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center relative z-10">
              {/* Left Column: Realistic Headline & Action */}
              <div className="lg:col-span-6 xl:col-span-6 space-y-5 sm:space-y-6 text-left">
                {/* Main Headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-slate-900 tracking-tight leading-[1.08] text-balance">
                  Vos médicaments enfin <br className="hidden sm:inline" />
                  expliqués <span className="text-blue-600">simplement.</span>
                </h1>

                {/* Subtitle */}
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl text-pretty font-normal">
                  Fini les notices aux textes minuscules et incompréhensibles. Découvrez la posologie, les horaires et les contre-indications grâce à votre compagnon 3D interactif dans votre langue.
                </p>

                {/* Realistic, Non-AI-Slop Action Button */}
                <div className="pt-2">
                  <button
                    onClick={handleStartExperience}
                    className="px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm sm:text-base border border-blue-700/30 shadow-xs hover:shadow transition-all flex items-center gap-2.5 group cursor-pointer"
                  >
                    <span>Commencer l'expérience</span>
                    <ArrowRight className="size-4.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                  <div className="text-xs text-slate-400 mt-2 font-medium pl-0.5">
                    Gratuit et sans inscription
                  </div>
                </div>
              </div>

              {/* Right Column: 3D Floating Smartphone & Dashboard Mockup */}
              <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-center">
                <HeroDeviceMockup />
              </div>
            </div>
          </div>
        ) : (
          /* Phase 1 : Language Selection Page (Matching mockup media_1795824041216_f95f019f.png) */
          <div className="w-full relative">
            {/* Top Badge: Centered in the middle so the mascot never hides it */}
            <div className="w-full flex justify-center items-center mb-6 sm:mb-8">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100/90 border border-slate-200/90 text-xs font-semibold text-slate-700 shadow-2xs">
                <Globe className="size-3.5 text-slate-500" />
                <span>{currentTexts.stepBadge}</span>
              </span>
            </div>

            {/* 3-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Column 1 (Left): 3D Dr. Pilly Mascot with head-attached speech bubble */}
              <div className="lg:col-span-4 flex flex-col items-center">
                {/* 3D Mascot Stage with soft floating motion & cursor tracking */}
                <div className="w-full h-[340px] sm:h-[380px] relative flex items-center justify-center">
                  <FreeRoamingMascot
                    embedded={true}
                    visible={true}
                    mood="happy"
                    autoSpeak={false}
                    language={activeLang}
                    speechText={welcomeSpeech}
                  />
                </div>

                {/* Replay action pill below Dr. Pilly */}
                <div className="mt-2 flex items-center justify-center">
                  <button
                    onClick={handleReplayGreeting}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Volume2 className="size-3.5 text-blue-600" />
                    <span>{currentTexts.reListen} Dr. Pilly</span>
                  </button>
                </div>
              </div>

              {/* Column 2 (Center): Title + 4 Language Cards + Voice Prompt */}
              <div className="lg:col-span-5 space-y-5">
                {/* Main Headline */}
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                  {currentTexts.titlePre}{' '}
                  <span className="text-blue-600">{currentTexts.titleHighlight}</span>
                </h1>

                {/* User Name Input Card */}
                <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="user-name" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <User className="size-3.5 text-blue-600" />
                      <span>{currentTexts.nameInputLabel}</span>
                    </label>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {currentTexts.nameInputHint}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="user-name"
                      type="text"
                      value={userName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder={currentTexts.nameInputPlaceholder}
                      maxLength={35}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
                    />
                    {userName && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 size-2 rounded-full bg-emerald-500 animate-pulse" />
                    )}
                  </div>
                </div>

                {/* 4 Stacked Language Selection Cards */}
                <div className="space-y-3">
                  {LANGUAGES.map((item) => {
                    const isSelected = selectedLang === item.code;
                    const cardInfo = currentTexts.cards[item.code];

                    return (
                      <button
                        key={item.code}
                        onClick={() => handleSelectLanguage(item.code)}
                        className={`w-full flex items-center justify-between p-4 sm:p-4.5 rounded-2xl border transition-all text-left cursor-pointer group ${
                          isSelected
                            ? 'bg-blue-50/40 border-2 border-blue-500 shadow-sm'
                            : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/60 shadow-xs'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          {/* Badge FR / MA / AR / EN */}
                          <div
                            className={`size-9 rounded-xl flex items-center justify-center font-bold text-xs transition-colors ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 text-slate-700 border border-slate-200 group-hover:bg-slate-200/70'
                            }`}
                          >
                            {item.codeBadge}
                          </div>

                          {/* Title & Subtitle */}
                          <div>
                            <div className="font-bold text-slate-900 text-sm sm:text-base">
                              {cardInfo.title}
                            </div>
                            <div className="text-xs text-slate-500 font-medium mt-0.5">
                              {cardInfo.sub}
                            </div>
                          </div>
                        </div>

                        {/* Right Checkmark (when selected) or Region text */}
                        {isSelected ? (
                          <div className="size-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                            <Check className="size-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="text-xs text-slate-500 font-medium">
                            {cardInfo.region}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column 3 (Right): Action Button + 3 Step Previews + Security */}
              <div className="lg:col-span-3 space-y-4">
                {/* Floating Top Card with Action Button */}
                <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 shadow-sm">
                  <button
                    onClick={handleProceed}
                    disabled={!selectedLang}
                    className={`w-full py-3.5 px-4 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      selectedLang
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md active:scale-[0.99]'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                    }`}
                  >
                    <span>{currentTexts.continueBtn}</span>
                    <ArrowRight className="size-4 shrink-0" />
                  </button>
                </div>

                {/* 3 Step Previews using cropped step illustrations */}
                <div className="space-y-2.5">
                  {currentTexts.steps.map((st, idx) => (
                    <div
                      key={idx}
                      className="bg-white/80 backdrop-blur-xs p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3"
                    >
                      <div className="size-10 rounded-xl overflow-hidden shrink-0 border border-slate-200/90 bg-white shadow-2xs">
                        <img
                          src={`/images/steps/step_${idx + 1}.png`}
                          alt={st.desc}
                          className="w-full h-full object-contain p-0.5"
                        />
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {st.label}
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-800">
                          {st.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Security Footer Notice */}
                <div className="text-[11px] sm:text-xs text-slate-500 font-medium flex items-center justify-center gap-1.5 pt-1">
                  <Lock className="size-3 text-slate-400" />
                  <span>{currentTexts.security}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
