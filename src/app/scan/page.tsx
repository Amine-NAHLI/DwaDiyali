'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Webcam from 'react-webcam';
import FreeRoamingMascot from '@/components/FreeRoamingMascot';
import SearchLensLoader from '@/components/SearchLensLoader';
import {
  Camera,
  Upload,
  RefreshCw,
  ArrowLeft,
  Check,
  FileImage,
  ScanLine,
  Lock,
  Volume2,
  Mic,
  MessageSquare,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/lib/app-state';
import { Medication, SupportedLanguage } from '@/types/medication';
import { audioManager } from '@/lib/audio';
import medicamentsData from '@/data/medicaments.json';

export const SCAN_GUIDANCE_GREETINGS: Record<SupportedLanguage, string> = {
  fr: "Bonjour ! Prêt pour l'étape suivante ? Prenez en photo ou déposez l'image de votre boîte de médicament pour que je puisse l'analyser !",
  darija: "سلام ! واجد للمرحلة الجاية ؟ صور ولا حط تصويرة باكيطة الدوا ديالك باش نقراها ونفهموها مجموعين !",
  ar: "أهلاً بك ! هل أنت جاهز للخطوة التالية ؟ التقط صورة لعلبة الدواء أو قم بتحميلها هنا لأقوم بتحليلها فوراً !",
  en: "Hello! Ready for the next step? Take a photo or upload an image of your medicine box so I can analyze it for you!",
};

export function getScanGuidanceGreeting(lang: SupportedLanguage, name?: string): string {
  const base = SCAN_GUIDANCE_GREETINGS[lang] || SCAN_GUIDANCE_GREETINGS.fr;
  if (!name || !name.trim()) return base;
  const n = name.trim();
  switch (lang) {
    case 'fr':
      return `Bonjour ${n} ! Prêt pour l'étape suivante ? Prenez en photo ou déposez l'image de votre boîte de médicament pour que je puisse l'analyser !`;
    case 'en':
      return `Hello ${n}! Ready for the next step? Take a photo or upload an image of your medicine box so I can analyze it for you!`;
    case 'darija':
      return `سلام ${n} ! واجد للمرحلة الجاية ؟ صور ولا حط تصويرة باكيطة الدوا ديالك باش نقراها ونفهموها مجموعين !`;
    case 'ar':
      return `أهلاً بك يا ${n} ! هل أنت جاهز للخطوة التالية ؟ التقط صورة لعلبة الدواء أو قم بتحميلها هنا لأقوم بتحليلها فوراً !`;
    default:
      return base;
  }
}

const SCAN_PAGE_TEXTS: Record<
  SupportedLanguage,
  {
    backBtn: string;
    stepBadge: string;
    titlePre: string;
    titleHighlight: string;
    subtitle: string;
    tabUpload: string;
    tabCamera: string;
    dropTitle: string;
    dropSubtitle: string;
    browseBtn: string;
    dropHint: string;
    cameraCapture: string;
    cameraSwitch: string;
    rightCardTitle: string;
    step1Label: string;
    step1Desc: string;
    step2Label: string;
    step2Desc: string;
    step3Label: string;
    step3Desc: string;
    security: string;
    reListen: string;
    speechPrompt: string;
    analyzingTitle: string;
    analyzingStep1: string;
    analyzingStep2: string;
  }
> = {
  fr: {
    backBtn: "Retour",
    stepBadge: "Étape 2 • Scanner ou Déposer",
    titlePre: "Photographiez ou déposez",
    titleHighlight: "votre boîte de médicament",
    subtitle: "Déposez une photo claire de votre boîte ou activez la caméra en direct pour obtenir une explication instantanée.",
    tabUpload: "Déposer une image",
    tabCamera: "Scanner avec la caméra",
    dropTitle: "Glissez-déposez la photo de votre boîte ici",
    dropSubtitle: "ou cliquez pour sélectionner une photo depuis vos dossiers",
    browseBtn: "Choisir un fichier",
    dropHint: "Formats acceptés : JPG, PNG, WEBP • Face avant avec texte lisible",
    cameraCapture: "Prendre la photo",
    cameraSwitch: "Changer de caméra",
    rightCardTitle: "Étape en cours",
    step1Label: "Étape 1 :",
    step1Desc: "Choix de la langue",
    step2Label: "Étape 2 :",
    step2Desc: "Scan du médicament",
    step3Label: "Étape 3 :",
    step3Desc: "Explications & Dr. Pilly",
    security: "Données sécurisées • Analyse en temps réel",
    reListen: "Réécouter",
    speechPrompt: "Bonjour ! Prêt pour l'étape suivante ? Prenez en photo ou déposez l'image de votre boîte de médicament pour que je puisse l'analyser !",
    analyzingTitle: "Analyse intelligente de la boîte...",
    analyzingStep1: "Détection des contours et du texte...",
    analyzingStep2: "Identification du nom commercial et du dosage avec l'IA...",
  },
  darija: {
    backBtn: "رجوع",
    stepBadge: "المرحلة 2 • تصوير ولا حط الباكيطة",
    titlePre: "صور ولا حط تصويرة",
    titleHighlight: "باكيطة الدوا ديالك",
    subtitle: "حط تصويرة واضحة ديال علبة الدوا ديالك ولا خدم الكاميرا دابا باش نفهمو شنو فيها ونشرحوه ليك.",
    tabUpload: "حط تصويرة",
    tabCamera: "خدم الكاميرا",
    dropTitle: "جر وحط تصويرة باكيطة الدوا هنا",
    dropSubtitle: "ولا ورّك باش تختار تصويرة من ملفاتك",
    browseBtn: "اختار تصويرة",
    dropHint: "الصور المقبولة : JPG, PNG, WEBP • واجهة واضحة وفيها الكلمات",
    cameraCapture: "صور الباكيطة",
    cameraSwitch: "بدل الكاميرا",
    rightCardTitle: "المرحلة الحالية",
    step1Label: "المرحلة 1 :",
    step1Desc: "اختيار لغة الشرح",
    step2Label: "المرحلة 2 :",
    step2Desc: "تصوير باكيطة الدوا",
    step3Label: "المرحلة 3 :",
    step3Desc: "الشرح مع دكتور بيلي",
    security: "معلومات مؤمنة • تحليل مباشر",
    reListen: "عاود سمع",
    speechPrompt: "سلام ! واجد للمرحلة الجاية ؟ صور ولا حط تصويرة باكيطة الدوا ديالك باش نقراها ونفهموها مجموعين !",
    analyzingTitle: "جاري تحليل باكيطة الدوا بالذكاء الاصطناعي...",
    analyzingStep1: "التعرف على الكلمات المكتوبة على الباكيطة...",
    analyzingStep2: "تحديد سمية الدوا والجرعة ديالو...",
  },
  ar: {
    backBtn: "رجوع",
    stepBadge: "الخطوة 2 • مسح أو تحميل العلبة",
    titlePre: "التقط صورة لعلبة الدواء أو",
    titleHighlight: "قم بإسقاطها هنا",
    subtitle: "قم بتحميل صورة واضحة لواجهة علبة الدواء أو فعّل الكاميرا للمسح المباشر والحصول على إرشادات مبسطة فوراً.",
    tabUpload: "تحميل صورة",
    tabCamera: "مسح بالكاميرا المباشرة",
    dropTitle: "اسحب وأفلت صورة علبة الدواء هنا",
    dropSubtitle: "أو انقر لاختيار صورة من جهازك",
    browseBtn: "اختر ملفاً",
    dropHint: "الصيغ المدعومة : JPG, PNG, WEBP • واجهة أمامية واضحة للنصوص",
    cameraCapture: "التقاط الصورة",
    cameraSwitch: "تبديل الكاميرا",
    rightCardTitle: "الخطوة الحالية",
    step1Label: "الخطوة 1 :",
    step1Desc: "إعداد لغة الشرح",
    step2Label: "الخطوة 2 :",
    step2Desc: "مسح علبة الدواء",
    step3Label: "الخطوة 3 :",
    step3Desc: "الإرشادات والدكتور بيلي",
    security: "بيانات مشفرة وآمنة • تحليل فوري",
    reListen: "إعادة الاستماع",
    speechPrompt: "أهلاً بك ! هل أنت جاهز للخطوة التالية ؟ التقط صورة لعلبة الدواء أو قم بتحميلها هنا لأقوم بتحليلها فوراً !",
    analyzingTitle: "جاري تحليل العلبة بالذكاء الاصطناعي...",
    analyzingStep1: "التعرف على النصوص المطبوعة على العلبة...",
    analyzingStep2: "تحديد الاسم التجاري والجرعة بدقة...",
  },
  en: {
    backBtn: "Back",
    stepBadge: "Step 2 • Scan or Drop",
    titlePre: "Photograph or drop",
    titleHighlight: "your medicine box",
    subtitle: "Drop a clear photo of your medicine box or activate the live camera for instant simplified guidance.",
    tabUpload: "Drop an image",
    tabCamera: "Scan with camera",
    dropTitle: "Drag & drop your medicine box photo here",
    dropSubtitle: "or click to select a photo from your files",
    browseBtn: "Choose a file",
    dropHint: "Accepted formats: JPG, PNG, WEBP • Front label with legible text",
    cameraCapture: "Take Photo",
    cameraSwitch: "Switch Camera",
    rightCardTitle: "Current step",
    step1Label: "Step 1:",
    step1Desc: "Language selection",
    step2Label: "Step 2:",
    step2Desc: "Medicine box scan",
    step3Label: "Step 3:",
    step3Desc: "Guidance & Dr. Pilly",
    security: "Secure data • Real-time analysis",
    reListen: "Listen again",
    speechPrompt: "Hello! Ready for the next step? Take a photo or upload an image of your medicine box so I can analyze it for you!",
    analyzingTitle: "Intelligent AI box analysis in progress...",
    analyzingStep1: "Detecting outlines and text on the box...",
    analyzingStep2: "Identifying medicine commercial name and dosage...",
  },
};

export default function ScanPage() {
  const router = useRouter();
  const { language, userName, setSelectedMedication } = useApp();
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeLang: SupportedLanguage = language || 'fr';
  const currentTexts = SCAN_PAGE_TEXTS[activeLang] || SCAN_PAGE_TEXTS.fr;
  const guidanceSpeech = getScanGuidanceGreeting(activeLang, userName);

  // Active tab: 'upload' (default) or 'camera'
  const [activeTab, setActiveTab] = useState<'upload' | 'camera'>('upload');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<string>('');
  const [isScanComplete, setIsScanComplete] = useState(false);

  const medications: Medication[] = (medicamentsData as any).medicaments;
  const hasSpokenRef = useRef(false);

  // Automatically welcome the user with Dr. Pilly speech when entering the scan page
  useEffect(() => {
    hasSpokenRef.current = false;
    audioManager.prefetch(guidanceSpeech, activeLang);

    const timer = setTimeout(() => {
      if (!hasSpokenRef.current) {
        hasSpokenRef.current = true;
        audioManager.speak(guidanceSpeech, activeLang);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [guidanceSpeech, activeLang]);

  const handleReplayGreeting = () => {
    audioManager.unlock();
    audioManager.speak(guidanceSpeech, activeLang);
  };

  const handleSelectMed = (med: Medication) => {
    audioManager.stop();
    setSelectedMedication(med);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('current_medication', JSON.stringify(med));
    }
    router.push(`/notice/${med.id}`);
  };

  const processMedicationImage = async (base64Image: string) => {
    setIsAnalyzing(true);
    setAnalysisStatus(currentTexts.analyzingStep1);

    try {
      await new Promise(r => setTimeout(r, 500));
      setAnalysisStatus(currentTexts.analyzingStep2);

      // Call our dedicated GPT-4o Vision API route
      const response = await fetch('/api/analyze-medication', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Image,
          language: activeLang,
        }),
      });

      let finalMed: Medication | undefined;

      if (response.ok) {
        const data = await response.json();
        if (data.medication) {
          finalMed = data.medication;
        }
      }

      if (finalMed) {
        setAnalysisStatus(`${currentTexts.analyzingTitle} (${finalMed.nom_commercial} ${finalMed.dosage})`);
        setIsScanComplete(true);
        await new Promise(r => setTimeout(r, 650));
        setIsAnalyzing(false);
        handleSelectMed(finalMed);
      } else {
        // Redirige proprement vers la vue dédiée aux médicaments non reconnus / en cours d'intégration
        setIsScanComplete(true);
        await new Promise(r => setTimeout(r, 500));
        setIsAnalyzing(false);
        audioManager.stop();
        router.push('/notice/unknown-medication');
      }
    } catch {
      setIsScanComplete(true);
      setIsAnalyzing(false);
      audioManager.stop();
      router.push('/notice/unknown-medication');
    }
  };

  const handleCapture = useCallback(() => {
    if (!webcamRef.current) return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;
    processMedicationImage(imageSrc);
  }, [webcamRef]);

  const handleFileChange = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      processMedicationImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileChange(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      handleFileChange(file);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-100">
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center relative z-10">
        {/* Top Navigation Row: Back Button + Step Badge */}
        <div className="flex items-center gap-3 mb-6 sm:mb-8">
          <button
            onClick={() => {
              audioManager.stop();
              router.push('/');
            }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200/90 text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer group"
          >
            <ArrowLeft className="size-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>{currentTexts.backBtn}</span>
          </button>

          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100/90 border border-slate-200/90 text-xs font-semibold text-slate-700 shadow-2xs">
            <span className="size-1.5 rounded-full bg-blue-600" />
            <span>{currentTexts.stepBadge}</span>
          </span>
        </div>

        {/* 3-Column Layout Matching User Reference Mockup media_1795825062129_e929f8cf.png */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-start">
          {/* Column 1 (Left): 3D Dr. Pilly Mascot + Speech Bubble Card directly beneath */}
          <div className="lg:col-span-4 flex flex-col items-center">
            {/* Background Dot Matrix Pattern on the left */}
            <div
              className="absolute -top-10 -left-10 w-[280px] h-[280px] opacity-35 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#94a3b8 1.2px, transparent 1.2px)',
                backgroundSize: '18px 18px',
                maskImage: 'radial-gradient(circle at 40% 40%, black 50%, transparent 95%)',
                WebkitMaskImage: 'radial-gradient(circle at 40% 40%, black 50%, transparent 95%)',
              }}
            />

            {/* 3D Dr. Pilly Canvas with Head-Attached Bubble */}
            <div className="w-full h-[320px] sm:h-[350px] relative flex items-center justify-center">
              <FreeRoamingMascot
                embedded={true}
                visible={true}
                mood="happy"
                autoSpeak={false}
                language={activeLang}
                speechText={guidanceSpeech}
                showBubble={true}
              />
            </div>

            {/* Replay action pill below Dr. Pilly */}
            <div className="mt-2 flex items-center justify-center">
              <button
                onClick={handleReplayGreeting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
                title="Réécouter Dr. Pilly"
              >
                <Volume2 className="size-3.5 text-blue-600" />
                <span>{currentTexts.reListen} Dr. Pilly</span>
              </button>
            </div>
          </div>

          {/* Column 2 (Center): Title + Tabs + Dedicated Drop/Scan Viewport */}
          <div className="lg:col-span-5 space-y-4">
            {/* Main Headline */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {currentTexts.titlePre} <br />
                <span className="text-blue-600">{currentTexts.titleHighlight}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                {currentTexts.subtitle}
              </p>
            </div>

            {/* Realistic Modern Tab Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'upload'
                    ? 'bg-white text-slate-900 border border-slate-300 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Upload className="size-3.5 text-blue-600" />
                <span>{currentTexts.tabUpload}</span>
              </button>

              <button
                onClick={() => setActiveTab('camera')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  activeTab === 'camera'
                    ? 'bg-white text-slate-900 border border-slate-300 shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Camera className="size-3.5 text-blue-600" />
                <span>{currentTexts.tabCamera}</span>
              </button>
            </div>

            {/* Analysis In Progress State */}
            {isAnalyzing ? (
              <div className="w-full bg-white rounded-3xl border border-blue-200 p-8 sm:p-10 shadow-sm text-center space-y-4">
                <div className="size-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto animate-pulse">
                  <ScanLine className="size-6" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">{currentTexts.analyzingTitle}</h2>
                  <p className="text-xs text-blue-600 font-medium mt-1">{analysisStatus}</p>
                </div>
                <div className="w-40 h-1.5 bg-slate-100 rounded-full mx-auto overflow-hidden">
                  <div className="w-full h-full bg-blue-600 animate-[pulse_1s_infinite]" />
                </div>
              </div>
            ) : activeTab === 'upload' ? (
              /* Dedicated Drag & Drop Box (Pure & Clean) */
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`w-full rounded-3xl border-2 border-dashed p-8 sm:p-12 transition-all flex flex-col items-center justify-center text-center cursor-pointer group shadow-xs ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50/50 scale-[1.01]'
                    : 'border-slate-300 hover:border-blue-500 bg-white hover:bg-slate-50/40'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                <div className="size-14 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <FileImage className="size-7" />
                </div>

                <h2 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
                  {currentTexts.dropTitle}
                </h2>
                <p className="text-xs text-slate-500 mb-5">
                  {currentTexts.dropSubtitle}
                </p>

                <button
                  type="button"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition-all flex items-center gap-2 group-hover:shadow"
                >
                  <Upload className="size-3.5" />
                  <span>{currentTexts.browseBtn}</span>
                </button>

                <div className="text-[11px] text-slate-400 font-medium mt-4">
                  {currentTexts.dropHint}
                </div>
              </div>
            ) : (
              /* Live Camera Scanner */
              <div className="rounded-3xl bg-white border border-slate-200 p-3 sm:p-4 shadow-sm relative overflow-hidden">
                <div className="relative aspect-video sm:aspect-[4/3] max-h-[380px] w-full flex items-center justify-center overflow-hidden rounded-2xl bg-slate-950">
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    videoConstraints={{ facingMode }}
                    className="w-full h-full object-cover"
                  />

                  {/* Viewfinder reticle */}
                  <div className="absolute inset-8 sm:inset-10 border-2 border-dashed border-white/70 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                    <div className="flex justify-between">
                      <span className="size-5 border-t-2 border-l-2 border-white" />
                      <span className="size-5 border-t-2 border-r-2 border-white" />
                    </div>
                    <div className="absolute left-0 right-0 h-0.5 bg-blue-400 shadow-[0_0_8px_#38bdf8] animate-pulse" />
                    <div className="flex justify-between">
                      <span className="size-5 border-b-2 border-l-2 border-white" />
                      <span className="size-5 border-b-2 border-r-2 border-white" />
                    </div>
                  </div>

                  {/* Switch camera button */}
                  <button
                    type="button"
                    onClick={() => setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'))}
                    className="absolute top-4 right-4 p-2.5 rounded-xl bg-slate-900/70 text-white hover:bg-slate-900 transition-colors cursor-pointer"
                    title={currentTexts.cameraSwitch}
                  >
                    <RefreshCw className="size-4" />
                  </button>

                  {/* Capture trigger */}
                  <div className="absolute bottom-4 inset-x-0 flex justify-center">
                    <button
                      type="button"
                      onClick={handleCapture}
                      disabled={isAnalyzing}
                      className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
                    >
                      <Camera className="size-4" />
                      <span>{currentTexts.cameraCapture}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Column 3 (Right): Timeline Card "Étape en cours" + Security Notice */}
          <div className="lg:col-span-3 space-y-4">
            {/* Timeline Card */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                {currentTexts.rightCardTitle}
              </h2>

              <div className="space-y-3">
                {/* Step 1: Language selection (Completed / Passed -> Green checkmark badge) */}
                <div className="flex items-center gap-3">
                  <div className="size-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <Check className="size-4.5 stroke-[3]" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 font-semibold">
                      {currentTexts.step1Label}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-800">
                      {currentTexts.step1Desc}
                    </div>
                  </div>
                </div>

                {/* Step 2: Medicine scan (Active or Completed) */}
                <div
                  className={`relative flex items-center gap-3 p-2 rounded-xl transition-colors ${
                    isScanComplete
                      ? 'bg-emerald-50/60 border border-emerald-200'
                      : 'bg-blue-50/50 border border-blue-200'
                  }`}
                >
                  {!isScanComplete && (
                    <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-7 bg-blue-600 rounded-full" />
                  )}

                  {isScanComplete ? (
                    <div className="size-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Check className="size-4.5 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="size-9 rounded-xl overflow-hidden shrink-0 border border-blue-200 bg-white shadow-2xs">
                      <img
                        src="/images/steps/step_2.png"
                        alt={currentTexts.step2Desc}
                        className="w-full h-full object-contain p-0.5"
                      />
                    </div>
                  )}

                  <div>
                    <div
                      className={`text-[11px] font-bold ${
                        isScanComplete ? 'text-emerald-700' : 'text-blue-700'
                      }`}
                    >
                      {currentTexts.step2Label}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                      {currentTexts.step2Desc}
                    </div>
                  </div>
                </div>

                {/* Step 3: Explanations & Dr. Pilly (Upcoming / Pending) */}
                <div className="flex items-center gap-3 opacity-60">
                  <div className="size-9 rounded-xl overflow-hidden shrink-0 border border-slate-200 bg-white">
                    <img
                      src="/images/steps/step_3.png"
                      alt={currentTexts.step3Desc}
                      className="w-full h-full object-contain p-0.5"
                    />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400 font-medium">
                      {currentTexts.step3Label}
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-slate-600">
                      {currentTexts.step3Desc}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Security footer below timeline card */}
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium flex items-center justify-center gap-1.5 pt-1">
              <Lock className="size-3 text-slate-400" />
              <span>{currentTexts.security}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
