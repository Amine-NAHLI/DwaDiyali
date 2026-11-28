'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, SkipForward, Camera, ShieldCheck, HelpCircle, ArrowRight, CheckCircle2, Sparkles, Volume2, VolumeX } from 'lucide-react';
import MascotScene from './MascotScene';
import { SupportedLanguage } from '@/types/medication';
import { audioManager } from '@/lib/audio';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: SupportedLanguage;
}

const ONBOARDING_TEXTS = {
  fr: {
    welcome: "Bienvenue sur Med-Tip",
    subtitle: "Votre assistant médical 3D intelligent pour comprendre vos médicaments",
    step1_title: "1. Photographiez votre boîte",
    step1_desc: "Prenez une photo de votre médicament. Notre IA identifie instantanément sa notice officielle.",
    step2_title: "2. Explications claires & visuelles",
    step2_desc: "Adieu les textes minuscules ! La posologie, les risques et les effets secondaires sont illustrés.",
    step3_title: "3. Dr. Pilly vous guide oralement",
    step3_desc: "Posez vos questions en Darija, Arabe ou Français. Notre mascotte vous répond sans jargon.",
    skip: "Passer l'intro",
    start: "Commencer l'expérience",
    next: "Étape suivante",
    speech: "Bonjour ! Je suis Dr. Pilly, votre guide médical virtuel. Avec Med-Tip, vous n'aurez plus jamais de doute sur vos médicaments. Photographiez simplement votre boîte !"
  },
  darija: {
    welcome: "Merhba bik f Med-Tip",
    subtitle: "L-moussa3id t-tibbi dyalek l-3aqlani bash t-fhem dwa dyalek bla ma t-7iyer",
    step1_title: "1. Swwer l-bakiya d dwa",
    step1_desc: "Ghir swwer dwa dyalek, l-AI ghadi y-3ref smitou w y-jbed la notice r-resmiya.",
    step2_title: "2. Shar7 wadi7 b t-tsawer",
    step2_desc: "Baraka men l-kteba s-sghira ! L-waqt d l-makla w l-khatar w l-a3rad m-biyyin b t-tsawer.",
    step3_title: "3. Dr. Pilly kay-shre7 lik b d-darija",
    step3_desc: "Sowwel b d-darija wlla l-français, Dr. Pilly ghadi y-jawebk b lougha sahla w mafhouma.",
    skip: "Dwez l-intro",
    start: "Bda daba",
    next: "Zid l-qeddam",
    speech: "Salam ! Ana Dr. Pilly, l-guide dyalek f had l-application. M3a Med-Tip ghadi t-fhem dwa dyalek w l-khatar dyalo b tariqa sahla. Yallah swwer d-dwa !"
  },
  ar: {
    welcome: "مرحباً بكم في Med-Tip",
    subtitle: "مساعدك الطبي التفاعلي ثلاثي الأبعاد لفهم أدويتك بدقة ووضوح",
    step1_title: "1. التقاط صورة الدواء",
    step1_desc: "التقط صورة لعلبة الدواء وسيتعرف الذكاء الاصطناعي فوراً على النشرة الرسمية المعتمدة.",
    step2_title: "2. شرح مبسط ومدعوم بالصور",
    step2_desc: "وداعاً للنصوص المعقدة والمطبوعة بخط صغير! الجرعات والتحذيرات معروضة بشكل مرئي.",
    step3_title: "3. د. بيلي يشرح لك صوتياً",
    step3_desc: "شرح باللغة العربية والدارجة يوضح لك مواعيد التناول والمخاطر لتجنب أي أخطاء دوائية.",
    skip: "تخطي المقدمة",
    start: "ابدأ الآن",
    next: "التالي",
    speech: "أهلاً بك! أنا الدكتور بيلي، مرشدك الطبي. مع Med-Tip ستفهم أدويتك وطريقة تناولها الصحيحة بأمان تام. تفضل بتصوير الدواء!"
  },
  en: {
    welcome: "Welcome to Med-Tip",
    subtitle: "Your intelligent 3D medical companion to understand patient leaflets",
    step1_title: "1. Snap a Photo of your Medicine",
    step1_desc: "Take a picture of the box. Our AI instantly matches verified official patient notices.",
    step2_title: "2. Clear Visual Breakdown",
    step2_desc: "No more unreadable fine print! Dosage, warnings, and side effects are clearly illustrated.",
    step3_title: "3. Dr. Pilly Explains Aloud",
    step3_desc: "Listen to spoken advice in your preferred language without confusing medical jargon.",
    skip: "Skip Tutorial",
    start: "Start Experience",
    next: "Next Step",
    speech: "Hello! I am Dr. Pilly, your 3D health companion. With Med-Tip, you'll never struggle with tiny package leaflets again. Let's scan your medication!"
  }
};

export default function OnboardingModal({
  isOpen,
  onClose,
  language = 'fr',
}: OnboardingModalProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const t = ONBOARDING_TEXTS[language] || ONBOARDING_TEXTS.fr;

  useEffect(() => {
    if (isOpen && !isMuted) {
      setIsSpeaking(true);
      audioManager.speak(t.speech, language, 1.0).then(() => {
        setIsSpeaking(false);
      });
    }

    return () => {
      audioManager.stop();
    };
  }, [isOpen, language, isMuted]);

  if (!isOpen) return null;

  const handleToggleVoice = () => {
    if (isMuted) {
      setIsMuted(false);
      audioManager.speak(t.speech, language);
    } else {
      setIsMuted(true);
      audioManager.stop();
    }
  };

  const steps = [
    {
      title: t.step1_title,
      desc: t.step1_desc,
      icon: Camera,
      tag: "Vision AI",
    },
    {
      title: t.step2_title,
      desc: t.step2_desc,
      icon: ShieldCheck,
      tag: "UX Médicale",
    },
    {
      title: t.step3_title,
      desc: t.step3_desc,
      icon: Sparkles,
      tag: "Agent Dr. Pilly",
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-xl"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-3xl glass-panel-glow rounded-3xl p-6 sm:p-10 text-white z-10 border border-cyan-500/30 overflow-hidden my-auto"
        >
          {/* Top Bar with Skip and Voice buttons */}
          <div className="flex items-center justify-between border-b border-slate-700/60 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-mono tracking-wider uppercase text-cyan-400 font-semibold">
                Tutoriel Interactif
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleVoice}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700"
                title="Activer/Couper la voix"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <span>{t.skip}</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Main 3D Mascot Stage & Speech Bubble */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Mascot 3D Column */}
            <div className="md:col-span-5 h-[260px] sm:h-[320px] relative rounded-2xl bg-gradient-to-b from-cyan-950/20 to-slate-900/60 border border-cyan-500/20 overflow-hidden">
              <MascotScene mood={isSpeaking ? 'explaining' : 'happy'} isSpeaking={isSpeaking} cameraDistance={3.8} />

              <div className="absolute bottom-3 inset-x-3 p-2.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-cyan-500/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                  Dr. Pilly
                </span>
                <span className="text-slate-400 font-mono text-[11px]">Compagnon 3D</span>
              </div>
            </div>

            {/* Content & Steps Column */}
            <div className="md:col-span-7 flex flex-col justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
                  {t.welcome}
                </h1>
                <p className="text-sm text-slate-300 mb-6">
                  {t.subtitle}
                </p>

                {/* Steps Accordion / Carousel */}
                <div className="space-y-3 mb-6">
                  {steps.map((st, idx) => {
                    const isActive = activeStep === idx;
                    const Icon = st.icon;
                    return (
                      <div
                        key={idx}
                        onClick={() => setActiveStep(idx)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          isActive
                            ? 'bg-cyan-500/10 border-cyan-400 shadow-md shadow-cyan-500/5'
                            : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-xl shrink-0 ${
                            isActive ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-semibold text-white">{st.title}</h3>
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-cyan-300 border border-slate-700">
                                {st.tag}
                              </span>
                            </div>
                            {isActive && (
                              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                                {st.desc}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-700/60">
                <div className="flex gap-1.5">
                  {steps.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveStep(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        activeStep === i ? 'w-8 bg-cyan-400' : 'w-2 bg-slate-700'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  {activeStep < steps.length - 1 ? (
                    <button
                      onClick={() => setActiveStep(prev => prev + 1)}
                      className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-2 border border-slate-700 transition-all"
                    >
                      <span>{t.next}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : null}

                  <button
                    onClick={onClose}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 text-xs sm:text-sm font-bold shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-2"
                  >
                    <span>{t.start}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
