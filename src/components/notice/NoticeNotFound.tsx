'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { SupportedLanguage } from '@/types/medication';
import FreeRoamingMascot from '@/components/FreeRoamingMascot';
import { ArrowLeft, Camera, Search, Sparkles, Clock } from 'lucide-react';

interface NoticeNotFoundProps {
  medicationId: string;
  language: SupportedLanguage;
}

const NOT_FOUND_TEXTS: Record<
  SupportedLanguage,
  {
    badge: string;
    title: string;
    message: string;
    subtext: string;
    scanAnother: string;
    backHome: string;
    speech: string;
  }
> = {
  darija: {
    badge: 'دوا ديالي • تحديث قادم',
    title: 'هاد الدوا غادي يتزاد قريب بزاف ف DwaDiyali',
    message:
      'الدكتور بيلي والفريق الطبي ديالنا خدامين باش يوجدو النشرة الصوتية والتفاعلية المعتمدة لهاد الدوا ف أقرب وقت ممكن.',
    subtext: 'تقدر تصور علبة أخرى أو ترجع تختار من الأدوية المتوفرة حالياً.',
    scanAnother: 'مسح علبة دواء أخرى',
    backHome: 'الرجوع للصفحة الرئيسية',
    speech:
      'سلام عليكم ! هاد الدوا غادي يتزاد قريب بزاف ف تطبيق دوا ديالي. الفريق ديالنا كيقاد النشرة الصوتية ديالو باش تفهمها مزيان. جرب دابا تصور علبة أخرى.',
  },
  ar: {
    badge: 'دوا ديالي • إضافة قادمة',
    title: 'هذا الدواء ستتم إضافته قريباً إلى منصة دوا ديالي',
    message:
      'يعمل فريقنا الطبي مع الدكتور بيلي على إعداد النشرة الطبية الصوتية والتفاعلية المعتمدة لهذا المستحضر في أقرب وقت.',
    subtext: 'يمكنك مسح علبة دواء أخرى أو العودة لقائمة الأدوية المتوفرة.',
    scanAnother: 'مسح دواء آخر',
    backHome: 'العودة للرئيسية',
    speech:
      'أهلاً بك ! هذا الدواء غير متوفر حالياً وستتم إضافته قريباً جداً في منصة دوا ديالي مع الدليل الصوتي المعتمد. يمكنك مسح علبة دواء أخرى الآن.',
  },
  fr: {
    badge: 'DwaDiyali • Ajout prochain',
    title: 'Ce médicament sera ajouté très prochainement sur DwaDiyali',
    message:
      "Le Dr. Pilly et notre comité médical préparent activement la notice interactive et le guide vocal certifié de ce médicament pour l'intégrer à la base officielle.",
    subtext: 'Vous pouvez scanner une autre boîte ou consulter les médicaments déjà disponibles.',
    scanAnother: 'Scanner un autre médicament',
    backHome: "Retour à l'accueil",
    speech:
      "Bonjour ! Ce médicament sera disponible très bientôt sur DwaDiyali avec son guide vocal et sa modélisation 3D. Vous pouvez scanner un autre médicament dès maintenant.",
  },
  en: {
    badge: 'DwaDiyali • Upcoming Release',
    title: 'This medication will be added soon to DwaDiyali',
    message:
      'Dr. Pilly and our medical review board are actively creating the verified interactive notice and voice companion for this medicine.',
    subtext: 'You can scan another medication or browse already available treatments.',
    scanAnother: 'Scan another medication',
    backHome: 'Back to Home',
    speech:
      'Hello! This medicine will be added soon to DwaDiyali with a full voice guide. Feel free to scan another medication box right now.',
  },
};

export default function NoticeNotFound({ medicationId, language }: NoticeNotFoundProps) {
  const router = useRouter();
  const t = NOT_FOUND_TEXTS[language] || NOT_FOUND_TEXTS.fr;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/20 to-white flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="max-w-xl w-full text-center space-y-6">
        
        {/* Brand Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-bold shadow-2xs">
          <Clock className="size-3.5 text-blue-600" />
          <span>{t.badge}</span>
        </div>

        {/* 3D Dr. Pilly Mascot Reassuring Stage */}
        <div className="relative w-full h-[260px] sm:h-[300px] flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] opacity-40 pointer-events-none rounded-3xl" />
          <FreeRoamingMascot
            embedded={true}
            visible={true}
            mood="happy"
            autoSpeak={true}
            showBubble={false}
            language={language}
            speechText={t.speech}
          />
        </div>

        {/* Title & Explanatory Notice */}
        <div className="space-y-3 px-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
            {t.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium max-w-lg mx-auto">
            {t.message}
          </p>
          <p className="text-xs text-slate-400 font-mono">
            {medicationId ? `Réf : ${medicationId}` : ''} • {t.subtext}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => router.push('/scan')}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Camera className="size-4" />
            <span>{t.scanAnother}</span>
          </button>

          <button
            onClick={() => router.push('/')}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-all shadow-2xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="size-4" />
            <span>{t.backHome}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
