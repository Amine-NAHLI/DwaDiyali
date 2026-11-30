'use client';

import React, { useState, useRef } from 'react';
import { SupportedLanguage } from '@/types/medication';
import { audioManager } from '@/lib/audio';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Sparkles,
  Volume2,
  Check,
  Pill,
  Radio,
  FileQuestion,
  FileCheck2,
  Camera,
  Upload,
  RefreshCw,
  ScanLine,
  Image as ImageIcon,
} from 'lucide-react';

export type InteractionSeverity = 'safe' | 'caution' | 'danger' | 'missing';

export interface InteractionRule {
  drugId: string;
  nameFr: string;
  nameAr: string;
  nameDarija: string;
  nameEn: string;
  hasOfficialNotice: boolean;
  severity: InteractionSeverity;
  badgeTagFr?: string;
  badgeTagAr?: string;
  badgeTagDarija?: string;
  badgeTagEn?: string;
  headlineFr: string;
  headlineAr: string;
  headlineDarija: string;
  headlineEn: string;
  detailsFr: string;
  detailsAr: string;
  detailsDarija: string;
  detailsEn: string;
  audioSpeechFr: string;
  audioSpeechAr: string;
  audioSpeechDarija: string;
  audioSpeechEn: string;
}

export interface NoticeInteractionRadarProps {
  currentMed?: any;
  activeLang: SupportedLanguage;
  userName?: string;
}

export default function NoticeInteractionRadar({
  currentMed,
  activeLang,
  userName,
}: NoticeInteractionRadarProps) {
  const [selectedDrug, setSelectedDrug] = useState<InteractionRule | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [isSpeakingResult, setIsSpeakingResult] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cleanUser = (userName || '').trim();
  const primaryName = currentMed?.denomination || currentMed?.nom_commercial || 'Médicament Actif';
  const currentMedId = currentMed?.id || currentMed?.nom_commercial || '';

  // Process uploaded photo of the second medicine box
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setPreviewImage(base64);
      setIsAnalyzingPhoto(true);

      try {
        // Query the official database (medicaments.json) dynamically via radar API
        const res = await fetch('/api/radar-interaction', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64,
            currentMedId: currentMedId,
            language: activeLang,
            userName: cleanUser,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.interaction) {
            setSelectedDrug(data.interaction);
          }
        }
      } catch (err) {
        console.warn('Vision analysis failed:', err);
      } finally {
        setIsAnalyzingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSpeakDiagnosis = (rule: InteractionRule) => {
    let text = rule.audioSpeechFr;
    if (activeLang === 'ar') text = rule.audioSpeechAr;
    else if (activeLang === 'darija') text = rule.audioSpeechDarija;
    else if (activeLang === 'en') text = rule.audioSpeechEn;

    if (cleanUser) {
      if (activeLang === 'fr') text = `${cleanUser}, ` + text.toLowerCase();
      else if (activeLang === 'en') text = `${cleanUser}, ` + text;
      else if (activeLang === 'darija') text = `يا ${cleanUser}، ` + text;
      else if (activeLang === 'ar') text = `يا ${cleanUser}، ` + text;
    }

    setIsSpeakingResult(true);
    audioManager.speak(text, activeLang);
    setTimeout(() => setIsSpeakingResult(false), 5000);
  };

  // Dynamic badge tag derived from the AI analysis of both official leaflets without static hardcoding
  const getDynamicBadgeTag = (severity: InteractionSeverity) => {
    if (activeLang === 'ar') {
      return selectedDrug?.badgeTagAr || (
        severity === 'danger'
          ? 'خطر حرج • تجنب الجمع'
          : severity === 'caution'
          ? 'تنبيه • احتياط عند الاستعمال'
          : severity === 'safe'
          ? 'توافق آمن 100%'
          : 'نشرة غير متوفرة • استشر الطبيب'
      );
    }
    if (activeLang === 'darija') {
      return selectedDrug?.badgeTagDarija || (
        severity === 'danger'
          ? 'خطر مميت • ممنوع الجمع'
          : severity === 'caution'
          ? 'رد بالك • احتياطات خاصة'
          : severity === 'safe'
          ? 'مسموح وسليم 100%'
          : 'ورقة ما كايناش • سوّل الطبيب'
      );
    }
    if (activeLang === 'en') {
      return selectedDrug?.badgeTagEn || (
        severity === 'danger'
          ? 'Critical Hazard • Avoid'
          : severity === 'caution'
          ? 'Caution • Special Precautions'
          : severity === 'safe'
          ? 'Safe & Compatible'
          : 'Leaflet Missing • Ask Doctor'
      );
    }
    return selectedDrug?.badgeTagFr || (
      severity === 'danger'
        ? 'Danger Vital • Éviter'
        : severity === 'caution'
        ? 'Vigilance • Précautions Requises'
        : severity === 'safe'
        ? 'Association Sécurisée'
        : 'Notice Manquante • Demandez au Médecin'
    );
  };

  // Severity full-card styling palette (ENTIRE CARD INTENSELY COLORED AS REQUESTED)
  const severityBadge = selectedDrug
    ? {
        safe: {
          cardBg: 'bg-emerald-100 border-2 border-emerald-400 text-emerald-950 shadow-md ring-4 ring-emerald-300/40',
          headerBadge: 'bg-emerald-200 text-emerald-950 border border-emerald-400',
          subBox: 'bg-white/85 border border-emerald-300 text-emerald-950 shadow-xs',
          icon: ShieldCheck,
          color: 'text-emerald-700',
          tag: getDynamicBadgeTag('safe'),
        },
        caution: {
          cardBg: 'bg-amber-100 border-2 border-amber-400 text-amber-950 shadow-md ring-4 ring-amber-300/40',
          headerBadge: 'bg-amber-200 text-amber-950 border border-amber-400',
          subBox: 'bg-white/85 border border-amber-300 text-amber-950 shadow-xs',
          icon: Clock,
          color: 'text-amber-700',
          tag: getDynamicBadgeTag('caution'),
        },
        danger: {
          cardBg: 'bg-red-100 border-2 border-red-400 text-red-950 shadow-md ring-4 ring-red-300/40',
          headerBadge: 'bg-red-200 text-red-950 border border-red-400',
          subBox: 'bg-white/85 border border-red-300 text-red-950 shadow-xs',
          icon: ShieldAlert,
          color: 'text-red-700',
          tag: getDynamicBadgeTag('danger'),
        },
        missing: {
          cardBg: 'bg-amber-100 border-2 border-amber-400 text-amber-950 shadow-md ring-4 ring-amber-300/40',
          headerBadge: 'bg-amber-200 text-amber-950 border border-amber-400',
          subBox: 'bg-white/85 border border-amber-300 text-amber-950 shadow-xs',
          icon: FileQuestion,
          color: 'text-amber-800',
          tag: getDynamicBadgeTag('missing'),
        },
      }[selectedDrug.severity]
    : null;

  const SeverityIcon = severityBadge ? severityBadge.icon : Camera;

  return (
    <section className="relative w-full py-16 sm:py-20 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-y border-slate-200/90 overflow-hidden">
      
      {/* Background soft pulse radar rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-blue-200/30 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full border border-blue-200/40 pointer-events-none animate-ping opacity-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-blue-300/50 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-3.5 py-1.5 rounded-full shadow-2xs">
            <Radio className="size-3.5 text-blue-600 animate-pulse" />
            {activeLang === 'ar'
              ? 'الرادار الإكلينيكي الذكي لتفاعلات الأدوية'
              : activeLang === 'darija'
              ? 'رادار الأمان وتفاعلات الأدوية (Duo-Scan)'
              : activeLang === 'en'
              ? 'Clinical Drug-Drug Interaction Radar'
              : 'Radar Clinique d’Interactions Médicamenteuses'}
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
            {activeLang === 'ar'
              ? 'هل تتناول دواءً آخر مع هذا المستحضر ؟'
              : activeLang === 'darija'
              ? 'واش كتاخد دوا آخر مع هاد الدوا ؟ كشف التفاعلات دابا'
              : activeLang === 'en'
              ? 'Taking Another Medicine? Live Safety Cross-Check'
              : 'Vous prenez un autre médicament ? Testez l’interaction'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-medium">
            {activeLang === 'ar'
              ? 'التقط صورة لعلبة الدواء الثاني وسيقوم الرادار بفحص النشرتين الرسميتين معاً فوراً.'
              : activeLang === 'darija'
              ? 'صور باكيطة الدوا التاني والرادار غادي يقارن النشرات الرسمية بجوج ف الحين.'
              : activeLang === 'en'
              ? 'Take a photo of the second medicine box to cross-analyze both official leaflets.'
              : 'Prenez en photo la boîte du second médicament pour analyser conjointement les deux notices.'}
          </p>
        </div>

        {/* Double Notice Verification Status Bridge */}
        <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Notice 1 (Current Active Medicine) */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="size-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                <FileCheck2 className="size-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 block">
                  {activeLang === 'ar' ? 'النشرة 1 (الدواء الأساسي)' : activeLang === 'darija' ? 'الورقة 1 (دواك الأساسي)' : activeLang === 'en' ? 'Notice 1 (Primary Medicine)' : 'Notice 1 (Médicament Actif)'}
                </span>
                <strong className="text-slate-950 text-sm sm:text-base block">
                  {primaryName}
                </strong>
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <Check className="size-3" />
                  {activeLang === 'ar' ? 'النشرة الرسمية محملة وموثقة (DMP)' : activeLang === 'darija' ? 'الورقة الرسمية كاينا (DMP)' : 'Notice officielle certifiée (DMP)'}
                </span>
              </div>
            </div>

            {/* Plus Connection Badge */}
            <div className="size-8 rounded-full bg-slate-100 border border-slate-300 text-slate-700 flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
              +
            </div>

            {/* Notice 2 (Companion Medicine from photo) */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div
                className={`size-11 rounded-2xl flex items-center justify-center font-bold shrink-0 shadow-xs ${
                  severityBadge
                    ? severityBadge.headerBadge
                    : 'bg-slate-100 text-slate-500 border border-slate-200'
                }`}
              >
                {selectedDrug && severityBadge ? (
                  <SeverityIcon className={`size-5 ${severityBadge.color}`} />
                ) : (
                  <Camera className="size-5 text-slate-400" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block">
                  {activeLang === 'ar'
                    ? 'النشرة 2 (الدواء الثاني)'
                    : activeLang === 'darija'
                    ? 'الورقة 2 (الدوا التاني)'
                    : activeLang === 'en'
                    ? 'Notice 2 (Companion Medicine)'
                    : 'Notice 2 (Second Médicament)'}
                </span>
                <strong className="text-slate-950 text-sm sm:text-base block">
                  {selectedDrug
                    ? activeLang === 'ar'
                      ? selectedDrug.nameAr
                      : activeLang === 'darija'
                      ? selectedDrug.nameDarija
                      : activeLang === 'en'
                      ? selectedDrug.nameEn
                      : selectedDrug.nameFr
                    : activeLang === 'ar'
                    ? 'في انتظار صورة العلبة...'
                    : activeLang === 'darija'
                    ? 'ف انتظار تصويرة الدوا...'
                    : 'En attente de la photo de la boîte...'}
                </strong>
                {selectedDrug ? (
                  selectedDrug.hasOfficialNotice ? (
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                      <Check className="size-3" />
                      {activeLang === 'ar'
                        ? 'النشرة الرسمية متوفرة'
                        : activeLang === 'darija'
                        ? 'الورقة الرسمية متوفرة'
                        : 'Notice officielle disponible'}
                    </span>
                  ) : (
                    <span className="text-[10px] text-red-600 font-semibold flex items-center gap-1 animate-pulse">
                      <AlertTriangle className="size-3" />
                      {activeLang === 'ar'
                        ? 'النشرة الرسمية مفقودة'
                        : activeLang === 'darija'
                        ? 'الورقة ما كايناش'
                        : 'Notice officielle manquante'}
                    </span>
                  )
                ) : (
                  <span className="text-[10px] text-slate-400 font-medium">
                    {activeLang === 'ar'
                      ? 'التقط صورة العلبة بالأسفل'
                      : activeLang === 'darija'
                      ? 'صور الباكيطة لتحت'
                      : 'Photographiez la boîte ci-dessous'}
                  </span>
                )}
              </div>
            </div>

          </div>

          {/* Notice Analysis Status Banner */}
          <div
            className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
              !selectedDrug
                ? 'bg-blue-50/70 border-blue-200 text-blue-900'
                : selectedDrug.hasOfficialNotice
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            {!selectedDrug ? (
              <>
                <ScanLine className="size-4 text-blue-600 shrink-0 animate-pulse" />
                <span>
                  {activeLang === 'ar'
                    ? 'وجه الكاميرا لعلبة الدواء الثاني للتحقق الفوري من توافق النشرتين الرسميتين'
                    : activeLang === 'darija'
                    ? 'صور باكيطة الدوا التاني باش نقارنو الورقات الرسمية بجوج ف البلاصة'
                    : activeLang === 'en'
                    ? 'Take a photo of your second medicine box to cross-analyze both official leaflets'
                    : 'Prenez en photo une boîte de médicament ci-dessous pour lancer l’analyse croisée des 2 notices officielles'}
                </span>
              </>
            ) : selectedDrug.hasOfficialNotice ? (
              <>
                <FileCheck2 className="size-4 text-emerald-600 shrink-0" />
                <span>
                  {activeLang === 'ar'
                    ? 'تم فحص النشرتين الطبيتين بنجاح • التحليل الإكلينيكي مبني على الوثائق الرسمية فقط'
                    : activeLang === 'darija'
                    ? 'تم فحص الورقات بجوج بنجاح • التحليل مبني فقط على النشرات الرسمية'
                    : activeLang === 'en'
                    ? 'Both official leaflets successfully loaded • Clinical audit grounded 100% on official leaflets'
                    : 'Les deux notices officielles ont été analysées avec succès • Audit clinique 100% certifié'}
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="size-4 text-amber-600 shrink-0" />
                <span>
                  {activeLang === 'ar'
                    ? 'تنبيه أمان : النشرة غير متوفرة • يُمنع التخمين حفاظاً على سلامتك ويجب استشارة الطبيب'
                    : activeLang === 'darija'
                    ? 'تنبيه الأمان : الورقة ما كايناش • ممنوع نخمنو على صحتك وخاصك تسول الطبيب'
                    : activeLang === 'en'
                    ? 'Safety warning: Missing leaflet • No guesswork allowed, please consult your physician'
                    : 'Alerte sécurité : Notice manquante • Aucun risque toléré, avis médical obligatoire'}
                </span>
              </>
            )}
          </div>
        </div>

        {/* PHOTO SCANNING BOX ZONE (REPLACED QUICK ACCESS AND TEXT INPUT) */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Camera className="size-4 text-blue-600" />
                <span>
                  {activeLang === 'ar'
                    ? 'التقاط صورة علبة الدواء الثاني (Duo-Scan)'
                    : activeLang === 'darija'
                    ? 'تصوير علبة الدوا التاني (Duo-Scan)'
                    : activeLang === 'en'
                    ? 'Scan Second Medicine Box (Duo-Scan)'
                    : 'Photographier la 2ème boîte (Duo-Scan)'}
                </span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeLang === 'ar'
                  ? 'وجه الكاميرا أو حمّل صورة العلبة ليتم التعرف على اسمها ونشرتها تلقائياً'
                  : activeLang === 'darija'
                  ? 'صور الباكيطة بالتلفون باش السيستيم يقرا سميتها وورقتها ف البلاصة'
                  : 'Prenez en photo la boîte pour que Dr. Pilly reconnaisse sa notice officielle'}
              </p>
            </div>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          {/* Dropzone / Camera Action Banner */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="relative border-2 border-dashed border-blue-200 hover:border-blue-400 bg-blue-50/40 hover:bg-blue-50/70 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all group"
          >
            {isAnalyzingPhoto ? (
              <div className="flex flex-col items-center gap-2 text-blue-700">
                <RefreshCw className="size-8 animate-spin text-blue-600" />
                <span className="text-xs font-bold animate-pulse">
                  {activeLang === 'ar' || activeLang === 'darija'
                    ? 'جاري فحص العلبة والبحث عن النشرة الرسمية...'
                    : 'Analyse visuelle de la boîte & recherche de la notice officielle...'}
                </span>
              </div>
            ) : previewImage ? (
              <div className="flex items-center gap-4">
                <img
                  src={previewImage}
                  alt="Aperçu boîte"
                  className="w-16 h-16 object-cover rounded-xl border border-blue-300 shadow-sm"
                />
                <div className="text-left">
                  <span className="text-xs font-bold text-slate-800 block">
                    {activeLang === 'ar' || activeLang === 'darija'
                      ? 'تم تحميل صورة العلبة'
                      : 'Photo de la boîte chargée'}
                  </span>
                  <span className="text-[11px] text-blue-600 font-semibold hover:underline">
                    {activeLang === 'ar' || activeLang === 'darija'
                      ? 'انقر لتغيير الصورة'
                      : 'Cliquer pour reprendre une photo'}
                  </span>
                </div>
              </div>
            ) : (
              <>
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                  <Camera className="size-7" />
                </div>
                <div className="text-center">
                  <span className="text-sm font-bold text-slate-900 block">
                    {activeLang === 'ar'
                      ? 'انقر لفتح الكاميرا أو تحميل صورة العلبة'
                      : activeLang === 'darija'
                      ? 'ورك باش تفتح الكاميرا ولا تحط تصويرة الباكيطة'
                      : activeLang === 'en'
                      ? 'Tap to open camera or upload box photo'
                      : 'Cliquer pour ouvrir la caméra ou importer une photo'}
                  </span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    Format JPG, PNG • Prise de vue automatique par Dr. Pilly
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* DIAGNOSTIC RADAR CARD (NEUTRAL WAITING IF NO DRUG, FULLY COLORED IF DETECTED) */}
        {!selectedDrug || !severityBadge ? (
          <div className="p-8 sm:p-10 rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50/70 text-center space-y-3">
            <div className="size-14 rounded-2xl bg-white border border-slate-200 text-blue-600 flex items-center justify-center mx-auto shadow-xs">
              <Radio className="size-7 text-blue-600 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {activeLang === 'ar'
                  ? 'الرادار في وضع الاستعداد للمقارنة'
                  : activeLang === 'darija'
                  ? 'الرادار واجد باش يقارن'
                  : 'Radar en attente de la 2ème boîte'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1">
                {activeLang === 'ar'
                  ? 'التقط صورة لعلبة الدواء الثاني أعلاه للتحقق من التوافق بين النشرتين الرسميتين والاستماع لتشخيص د. بيلي.'
                  : activeLang === 'darija'
                  ? 'صور باكيطة الدوا التاني الفوق باش تشوف التوافق وتسمع شرح دكتور بيلي المباشر.'
                  : 'Photographiez la boîte de votre second médicament ci-dessus pour afficher le diagnostic d’interaction et écouter l’avis du Dr. Pilly.'}
              </p>
            </div>
          </div>
        ) : (
          <div
            className={`p-6 sm:p-8 rounded-3xl border-2 transition-all duration-500 shadow-lg relative overflow-hidden ${severityBadge.cardBg}`}
          >
            {/* Top Status Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/10">
              <div className="flex items-center gap-3">
                <div
                  className={`size-12 rounded-2xl flex items-center justify-center font-bold shadow-xs ${severityBadge.headerBadge}`}
                >
                  <SeverityIcon className={`size-6 ${severityBadge.color}`} />
                </div>
                <div>
                  <span
                    className={`text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${severityBadge.headerBadge}`}
                  >
                    {severityBadge.tag}
                  </span>
                  <h3 className="text-lg sm:text-xl font-black mt-1">
                    {activeLang === 'ar'
                      ? selectedDrug.headlineAr
                      : activeLang === 'darija'
                      ? selectedDrug.headlineDarija
                      : activeLang === 'en'
                      ? selectedDrug.headlineEn
                      : selectedDrug.headlineFr}
                  </h3>
                </div>
              </div>

              {/* Dr. Pilly Vocal Diagnosis Trigger */}
              <button
                onClick={() => handleSpeakDiagnosis(selectedDrug)}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shrink-0 cursor-pointer shadow-2xs ${
                  isSpeakingResult
                    ? 'bg-slate-950 text-white animate-pulse'
                    : 'bg-white/90 hover:bg-white text-slate-900 border border-slate-300'
                }`}
              >
                <Volume2 className="size-4 text-blue-600" />
                <span>
                  {isSpeakingResult
                    ? activeLang === 'ar' || activeLang === 'darija'
                      ? 'جاري الشرح...'
                      : 'Dr. Pilly parle...'
                    : activeLang === 'ar'
                    ? 'استمع لتشخيص دكتور بيلي'
                    : activeLang === 'darija'
                    ? 'سمع شرح دكتور بيلي'
                    : activeLang === 'en'
                    ? 'Listen to Dr. Pilly'
                    : 'Écouter l’avis du Dr. Pilly'}
                </span>
              </button>
            </div>

            {/* Clinical Explanation Body */}
            <div className="pt-4 space-y-3">
              <p className="text-xs sm:text-sm font-medium leading-relaxed opacity-95">
                {activeLang === 'ar'
                  ? selectedDrug.detailsAr
                  : activeLang === 'darija'
                  ? selectedDrug.detailsDarija
                  : activeLang === 'en'
                  ? selectedDrug.detailsEn
                  : selectedDrug.detailsFr}
              </p>

              <div
                className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-medium ${severityBadge.subBox}`}
              >
                <Sparkles className="size-4 text-blue-600 shrink-0" />
                <span>
                  {selectedDrug.hasOfficialNotice
                    ? activeLang === 'ar'
                      ? 'تم التحقق من التفاعل عبر مضاهاة النشرتين الطبيتين المعتمدتين (DMP / Vidal).'
                      : activeLang === 'darija'
                      ? 'تحليل إكلينيكي معتمد ومطابق للنشرات الصيدلانية الرسمية بجوج (DMP Maroc).'
                      : activeLang === 'en'
                      ? 'Cross-check verified through both certified clinical pharmacology monographs.'
                      : 'Vérification croisée effectuée selon les notices officielles validées par le Ministère de la Santé (DMP Maroc).'
                    : activeLang === 'ar'
                    ? 'حرصاً على سلامتك : لا يقوم النظام بأي تخمين عند غياب النشرة الرسمية ويحيلك إلى الطبيب.'
                    : activeLang === 'darija'
                    ? 'حفاظاً على صحتك : السيستيم ما كيديرش التخمار يلا ما كايناش الورقة الرسمية، ضروري تسول طبيبك.'
                    : activeLang === 'en'
                    ? 'Patient safety first: The system never guesses without an official leaflet and mandates doctor referral.'
                    : 'Sécurité absolue : En l’absence de notice officielle, l’application refuse toute supposition et renvoie vers le médecin.'}
                </span>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

export { NoticeInteractionRadar };
