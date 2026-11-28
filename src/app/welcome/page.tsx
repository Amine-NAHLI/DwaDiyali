'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import MascotScene from '@/components/MascotScene';
import { useApp } from '@/lib/app-state';
import { audioManager } from '@/lib/audio';
import { Camera, ShieldCheck, Sparkles, ArrowRight, Volume2, VolumeX, SkipForward, CheckCircle2 } from 'lucide-react';

const WELCOME_CONTENT = {
  fr: {
    badge: "Rencontre avec Dr. Pilly",
    title: "Votre compagnon de santé pour comprendre vos médicaments",
    subtitle: "Chaque année, des millions de personnes prennent des médicaments sans lire la notice. Dr. Pilly transforme les textes minuscules en explications visuelles et audio.",
    step1_title: "Photographiez votre boîte",
    step1_desc: "Prenez une photo de votre médicament ou choisissez un échantillon officiel.",
    step2_title: "Comprenez la posologie",
    step2_desc: "Consultez l'horloge 24h, les heures de prise et les aliments recommandés.",
    step3_title: "Évitez les dangers critiques",
    step3_desc: "Le bouclier de sécurité vous alerte sur les contre-indications et surdosages.",
    cta: "Accéder au scanner de médicament",
    skip: "Passer directement",
    speech: "Bonjour ! Je suis Dr. Pilly. Je suis là pour vous expliquer clairement vos notices de médicaments en toute sécurité. Cliquez sur le bouton pour scanner votre première boîte !",
  },
  darija: {
    badge: "T3erref 3la Dr. Pilly",
    title: "L-moussa3id t-tibbi dyalek bash t-fhem dwa dyalek bla khawf",
    subtitle: "Bzzaf d n-nas kay-akhdou d-dwa bla ma y-qraw la notice 7it l-kteba sghira bzzaf. Dr. Pilly kay-shre7 lik kolshi b d-darija w b t-tsawer.",
    step1_title: "Swwer l-bakiya dyal dwa",
    step1_desc: "Ghir swwer l-bakiya wlla khtar wa7ed men les médicaments li 3ndna.",
    step2_title: "Fhem l-waqt d l-makla",
    step2_desc: "Shouf l-magana dyal 24h bash t-3ref f ashmen waqt khass takhdou.",
    step3_title: "7mi rasek men l-khatar",
    step3_desc: "Dr. Pilly ghadi y-3elmek b ga3 l-mushkilat w l-a3rad l-khatira bash t-7iyed l-khatar.",
    cta: "Dkhoul l le scanner d dwa",
    skip: "Dwez l-intro",
    speech: "سلام ! أنا دكتور بيلي، غادي نكون معاك باش نشرح ليك الدوا ديالك بطريقة مفهومة وساهلة. اختار ولا صور الدوا ديالك !",
  },
  ar: {
    badge: "مساعدك الطبي الذكي",
    title: "مرشدك المعتمد لفهم النشرات الدوائية بكل وضوح",
    subtitle: "الكثير من المرضى يجدون صعوبة في قراءة النشرات الطبية. يقوم د. بيلي بتحويل هذه النصوص إلى إرشادات مرئية وصوتية سهلة الفهم.",
    step1_title: "التقاط صورة للدواء",
    step1_desc: "التقط صورة لعلبة الدواء أو اختر أحد النماذج المعتمدة فوراً.",
    step2_title: "معرفة مواعيد الجرعات",
    step2_desc: "اطلع على التوقيت الصحيح لتناول الدواء لتفادي مضاعفات المعدة.",
    step3_title: "تجنب التفاعلات الخطيرة",
    step3_desc: "درع الأمان الطبي ينبهك إلى موانع الاستعمال والجرعات القصوى.",
    cta: "الانتقال إلى ماسح الأدوية",
    skip: "تخطي الآن",
    speech: "أهلاً بك! أنا الدكتور بيلي، رفيقك لفهم نشرات الأدوية بأمان ودقة. تفضل بالانتقال للماسح الضوئي لتصوير دوائك!",
  },
  en: {
    badge: "Meet Dr. Pilly",
    title: "Your clear medical companion for patient package inserts",
    subtitle: "Millions take prescription medicine without reading warning leaflets. Dr. Pilly turns complex medical jargon into clear spoken advice.",
    step1_title: "Photograph the medicine",
    step1_desc: "Snap a photo of the box or select from our verified test database.",
    step2_title: "Understand the dosage",
    step2_desc: "View the 24-hour visual clock to see exact timing and meal instructions.",
    step3_title: "Avoid critical dangers",
    step3_desc: "The safety shield flags absolute contraindications and overdose limits.",
    cta: "Proceed to Medicine Scanner",
    skip: "Skip Introduction",
    speech: "Hello! I am Dr. Pilly. I am here to guide you through your medicine package insert with clarity and zero confusion. Let's scan your medication!",
  },
};

export default function WelcomePage() {
  const router = useRouter();
  const { language } = useApp();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const safeLang = language || 'fr';
  const t = WELCOME_CONTENT[safeLang] || WELCOME_CONTENT.fr;

  useEffect(() => {
    return audioManager.subscribeState((speaking) => {
      setIsSpeaking(speaking);
    });
  }, []);

  useEffect(() => {
    if (!isMuted) {
      audioManager.speak(t.speech, safeLang, 1.0);
    }
  }, [safeLang, isMuted]);

  const handleToggleVoice = () => {
    if (isMuted) {
      setIsMuted(false);
      audioManager.speak(t.speech, safeLang);
    } else {
      setIsMuted(true);
      audioManager.stop();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center">
        {/* Step Badge */}
        <div className="flex items-center justify-between mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
            <Sparkles className="size-3.5 text-sky-600" />
            <span>Étape 2 sur 4 : {t.badge}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleVoice}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 flex items-center gap-1.5 shadow-xs"
            >
              {isMuted ? <VolumeX className="size-4 text-rose-600" /> : <Volume2 className="size-4 text-sky-600" />}
              <span>{isMuted ? 'Son coupé' : 'Voix active'}</span>
            </button>

            <button
              onClick={() => router.push('/scan')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span>{t.skip}</span>
              <SkipForward className="size-3.5" />
            </button>
          </div>
        </div>

        {/* 2-Column Airy Presentation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-10">
          {/* Mascot 3D Card (Clean, light pedestal) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-between relative overflow-hidden">
              <div className="w-full flex justify-between items-center text-xs text-slate-500 font-medium z-10 mb-2">
                <span className="font-bold text-slate-900">Dr. Pilly</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                  Assistant Médical
                </span>
              </div>

              {/* 3D Scene */}
              <div className="h-[280px] w-full flex items-center justify-center">
                <MascotScene mood={isSpeaking ? 'explaining' : 'happy'} isSpeaking={isSpeaking} cameraDistance={3.8} />
              </div>

              {/* Speech Subtitle Pill */}
              <div className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed text-center font-medium">
                "{t.speech}"
              </div>
            </div>
          </div>

          {/* Value Proposition & 3 Steps */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight text-balance">
                {t.title}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed text-pretty">
                {t.subtitle}
              </p>
            </div>

            {/* 3 Steps list */}
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-4">
                <div className="size-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700 shrink-0 font-bold text-sm">
                  1
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{t.step1_title}</h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.step1_desc}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-4">
                <div className="size-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700 shrink-0 font-bold text-sm">
                  2
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{t.step2_title}</h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.step2_desc}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-start gap-4">
                <div className="size-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700 shrink-0 font-bold text-sm">
                  3
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{t.step3_title}</h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.step3_desc}</p>
                </div>
              </div>
            </div>

            {/* CTA to Step 3 */}
            <div className="pt-2">
              <button
                onClick={() => router.push('/scan')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 hover:translate-x-0.5"
              >
                <span>{t.cta}</span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
