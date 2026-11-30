'use client';

import React, { useState, useEffect } from 'react';
import { SupportedLanguage } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import { Sun, Moon, AlertTriangle, Volume2, MoonStar, Clock, Sparkles, MapPin, Loader2, LocateFixed, Check } from 'lucide-react';

interface NoticeDosageProps {
  loc: LocalizedMedicationData;
  ui: UIStrings;
  activeLang: SupportedLanguage;
  isSpeaking: boolean;
  explainingSection: string | null;
  timelineHour: number;
  setTimelineHour: (val: number) => void;
  onExplainSection: (section: string) => void;
  posologieTheme: {
    bg: string;
    badge: string;
    title: string;
    subtitle: string;
    cardActive: string;
    cardInactive: string;
    iconColorActive: string;
    iconColorInactive: string;
    timeTextActive: string;
    timeTextInactive: string;
    badgeActive: string;
    badgeInactive: string;
    ruleBar: string;
    ruleBadge: string;
  };
}

const MOROCCAN_CITIES = [
  { id: 'Casablanca', nameFr: 'Casablanca', nameAr: 'الدار البيضاء', nameDarija: 'كازا', lat: 33.5731, lon: -7.5898 },
  { id: 'Rabat', nameFr: 'Rabat', nameAr: 'الرباط', nameDarija: 'الرباط', lat: 34.0209, lon: -6.8416 },
  { id: 'Fes', nameFr: 'Fès', nameAr: 'فاس', nameDarija: 'فاس', lat: 34.0331, lon: -5.0003 },
  { id: 'Marrakech', nameFr: 'Marrakech', nameAr: 'مراكش', nameDarija: 'مراكش', lat: 31.6295, lon: -7.9811 },
  { id: 'Tanger', nameFr: 'Tanger', nameAr: 'طنجة', nameDarija: 'طنجة', lat: 35.7595, lon: -5.8340 },
  { id: 'Agadir', nameFr: 'Agadir', nameAr: 'أكادير', nameDarija: 'أكادير', lat: 30.4278, lon: -9.5981 },
  { id: 'Oujda', nameFr: 'Oujda', nameAr: 'وجدة', nameDarija: 'وجدة', lat: 34.6814, lon: -1.9086 },
  { id: 'Meknes', nameFr: 'Meknès', nameAr: 'مكناس', nameDarija: 'مكناس', lat: 33.8938, lon: -5.5516 },
  { id: 'Tetouan', nameFr: 'Tétouan', nameAr: 'تطوان', nameDarija: 'تطوان', lat: 35.5889, lon: -5.3626 },
  { id: 'Kenitra', nameFr: 'Kénitra', nameAr: 'القنيطرة', nameDarija: 'القنيطرة', lat: 34.2610, lon: -6.5802 },
];

function findNearestCity(lat: number, lon: number): string {
  let minDistance = Infinity;
  let nearestCity = 'Casablanca';

  for (const city of MOROCCAN_CITIES) {
    const d = Math.hypot(city.lat - lat, city.lon - lon);
    if (d < minDistance) {
      minDistance = d;
      nearestCity = city.id;
    }
  }
  return nearestCity;
}

export default function NoticeDosage({
  loc,
  ui,
  activeLang,
  isSpeaking,
  explainingSection,
  timelineHour,
  setTimelineHour,
  onExplainSection,
  posologieTheme,
}: NoticeDosageProps) {
  const [isRamadanMode, setIsRamadanMode] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Casablanca');
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [hasAutoDetected, setHasAutoDetected] = useState(false);
  const [prayerTimes, setPrayerTimes] = useState<{
    maghrib: string;
    sahra: string;
    imsak: string;
    fajr: string;
  }>({
    maghrib: '18:25',
    sahra: '23:30',
    imsak: '05:30',
    fajr: '05:45',
  });
  const [isLoadingTimes, setIsLoadingTimes] = useState(false);
  const [apiSource, setApiSource] = useState<string>('وزارة الأوقاف والشؤون الإسلامية');

  // Automatic geolocation detection to set nearest Moroccan city
  const detectUserCity = () => {
    if (typeof window === 'undefined' || !navigator?.geolocation) return;
    setIsDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const nearest = findNearestCity(latitude, longitude);
        setSelectedCity(nearest);
        setHasAutoDetected(true);
        setIsDetectingLocation(false);
      },
      (err) => {
        console.warn('Geolocation access:', err?.message || err);
        setIsDetectingLocation(false);
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  };

  // Auto-detect when Ramadan mode is opened
  useEffect(() => {
    if (isRamadanMode && !hasAutoDetected) {
      detectUserCity();
    }
  }, [isRamadanMode, hasAutoDetected]);

  // Real-time prayer times API fetch for Ramadan mode
  useEffect(() => {
    if (!isRamadanMode) return;
    let isMounted = true;
    setIsLoadingTimes(true);

    fetch(`/api/ramadan-timings?city=${encodeURIComponent(selectedCity)}&country=Morocco`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        if (data?.timings) {
          setPrayerTimes(data.timings);
          if (data.source) setApiSource(data.source);
        }
      })
      .catch((err) => {
        console.warn('Ramadan prayer timings API fetch failed:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoadingTimes(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isRamadanMode, selectedCity]);

  const isDosageSpeaking = isSpeaking && explainingSection === 'dosage';
  const isNight = timelineHour === 20 || (isRamadanMode && timelineHour === 23);

  // Ramadan specific circadian slots (Iftar, Sahra, Suhoor) - Synchronized with live API
  const ramadanSlots = [
    {
      id: 19,
      title:
        activeLang === 'ar'
          ? 'الإفطار (أذان المغرب)'
          : activeLang === 'darija'
          ? 'الفطور (مع المغرب)'
          : activeLang === 'en'
          ? 'Iftar (Sunset Break-Fast)'
          : 'Ftour (Rupture du Jeûne)',
      time: prayerTimes.maghrib,
      badge:
        activeLang === 'ar'
          ? 'أذان المغرب المباشر'
          : activeLang === 'darija'
          ? 'أذان المغرب المباشر'
          : activeLang === 'en'
          ? 'Live Maghrib'
          : 'Heure Maghrib Direct',
      advice:
        activeLang === 'ar'
          ? 'تناول الدواء مع كأس ماء كبير وتمر عند الإفطار لضمان الهضم السليم والراحة التامة.'
          : activeLang === 'darija'
          ? 'شرب الحبة مع كاس كبير د الما وتمرات ف الفطور، وبدا بيها باش ما تجيكش الحرقة.'
          : activeLang === 'en'
          ? 'Take your medicine with a large glass of plain water and dates when breaking your fast.'
          : "Prenez votre médicament avec un grand verre d'eau et vos dattes lors de la rupture du jeûne.",
      note:
        activeLang === 'ar'
          ? 'احرص على شرب الماء بوفرة عند الإفطار.'
          : activeLang === 'darija'
          ? 'شرب الما مزيان ف الفطور.'
          : activeLang === 'en'
          ? 'Hydrate properly upon breaking fast.'
          : "Bien s'hydrater après la journée de jeûne.",
      icon: Sun,
    },
    {
      id: 23,
      title:
        activeLang === 'ar'
          ? 'منتصف الليل (السهرة)'
          : activeLang === 'darija'
          ? 'وسط السهرة'
          : activeLang === 'en'
          ? 'Mid-Evening (Sahra)'
          : 'Milieu de Soirée (Sahra)',
      time: prayerTimes.sahra,
      badge:
        activeLang === 'ar'
          ? 'عند الجرعة المزدوجة'
          : activeLang === 'darija'
          ? 'إلا كان 2 حبات'
          : activeLang === 'en'
          ? 'If Twice Daily'
          : 'Si 2 prises / jour',
      advice:
        activeLang === 'ar'
          ? 'مناسب إذا وصف لك الطبيب جرعتين يومياً، أو للمكملات المهدئة للعضلات قبل النوم.'
          : activeLang === 'darija'
          ? 'مناسب إلا كنتي كتاخد 2 حبات ف اليوم، ولا باش ترخي العضلات ف النعاس.'
          : activeLang === 'en'
          ? 'Ideal for twice-daily regimens or relaxing muscle supplements before bedtime.'
          : 'Idéal pour une 2ème prise ou pour détendre les muscles avant le repos.',
      note:
        activeLang === 'ar'
          ? 'تجنب الشاي الثقيل تزامناً مع الدواء.'
          : activeLang === 'darija'
          ? 'بعد على أتاي قاصح مع الدوا.'
          : activeLang === 'en'
          ? 'Avoid strong tea with intake.'
          : 'À distance des thés très forts.',
      icon: Moon,
    },
    {
      id: 4,
      title:
        activeLang === 'ar'
          ? 'السحور (قبل الإمساك)'
          : activeLang === 'darija'
          ? 'السحور (قبل الإمساك)'
          : activeLang === 'en'
          ? 'Suhoor (Pre-Dawn)'
          : "Shour (Avant l'Imsak)",
      time: prayerTimes.imsak,
      badge:
        activeLang === 'ar'
          ? `قبل الفجر (${prayerTimes.fajr})`
          : activeLang === 'darija'
          ? `قبل الفجر (${prayerTimes.fajr})`
          : activeLang === 'en'
          ? `Before Dawn (${prayerTimes.fajr})`
          : `Avant Fajr (${prayerTimes.fajr})`,
      advice:
        activeLang === 'ar'
          ? 'تناول الدواء مع وجبة السحور وكأس ماء كبير قبل أذان الفجر لحمايتك أثناء الصيام.'
          : activeLang === 'darija'
          ? 'خود الحبة مع وجبة السحور وكاس ماء كبير ربع ساعة قبل أذان الفجر باش تحميك نهار كلو.'
          : activeLang === 'en'
          ? 'Take with your pre-dawn Suhoor meal and water before fasting resumes.'
          : "Prenez avec votre repas de Shour et un grand verre d'eau 20 min avant l'Imsak.",
      note:
        activeLang === 'ar'
          ? 'يحظر تناول الدواء نهاراً عند النسيان.'
          : activeLang === 'darija'
          ? 'ممنوع تسرط الدوا ف نهار الصيام.'
          : activeLang === 'en'
          ? 'Never catch up a dose while fasting.'
          : 'Ne jamais rattraper en journée si oublié.',
      icon: Moon,
    },
  ];

  // Standard 3 daily slots
  const standardSlots = [
    {
      id: 8,
      title: loc.dailyAdvice?.matin?.title || '08:00 (Matin)',
      time: loc.dailyAdvice?.matin?.time || '08:00',
      badge: loc.dailyAdvice?.matin?.badge || 'Matin',
      advice: loc.dailyAdvice?.matin?.advice || '',
      note: loc.dailyAdvice?.matin?.note || '',
      icon: Sun,
    },
    {
      id: 12,
      title: loc.dailyAdvice?.midi?.title || '12:00 (Midi)',
      time: loc.dailyAdvice?.midi?.time || '12:00',
      badge: loc.dailyAdvice?.midi?.badge || 'Midi',
      advice: loc.dailyAdvice?.midi?.advice || '',
      note: loc.dailyAdvice?.midi?.note || '',
      icon: Sun,
    },
    {
      id: 20,
      title: loc.dailyAdvice?.soir?.title || '20:00 (Soir)',
      time: loc.dailyAdvice?.soir?.time || '20:00',
      badge: loc.dailyAdvice?.soir?.badge || 'Soir',
      advice: loc.dailyAdvice?.soir?.advice || '',
      note: loc.dailyAdvice?.soir?.note || '',
      icon: Moon,
    },
  ];

  const activeSlots = isRamadanMode ? ramadanSlots : standardSlots;

  return (
    <section className={`relative w-full py-16 sm:py-24 transition-colors duration-700 ${posologieTheme.bg}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className={`inline-flex items-center gap-1 text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1 rounded-full border transition-colors ${posologieTheme.badge}`}>
              <Clock className="size-3.5 text-current" />
              {ui.dosageTag}
            </span>

            {/* Ramadan Mode Toggle Button */}
            <button
              type="button"
              onClick={() => {
                const nextMode = !isRamadanMode;
                setIsRamadanMode(nextMode);
                if (nextMode) setTimelineHour(19);
                else setTimelineHour(8);
              }}
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full transition-all cursor-pointer shadow-xs border ${
                isRamadanMode
                  ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-300/60 scale-105'
                  : 'bg-white/90 hover:bg-white text-slate-700 border-slate-200'
              }`}
              title={isRamadanMode ? 'Désactiver le mode Ramadan' : 'Activer l’adaptation de la posologie pour le Ramadan'}
            >
              <MoonStar className={`size-3.5 ${isRamadanMode ? 'text-slate-950 fill-current' : 'text-amber-500'}`} />
              <span>
                {isRamadanMode
                  ? activeLang === 'ar'
                    ? 'وضع رمضان مفعل 🌙'
                    : activeLang === 'darija'
                    ? 'وضع رمضان مخدّم 🌙'
                    : activeLang === 'en'
                    ? 'Ramadan Mode ON 🌙'
                    : 'Mode Ramadan Actif 🌙'
                  : activeLang === 'ar'
                  ? 'تفعيل وضع رمضان 🌙'
                  : activeLang === 'darija'
                  ? 'خدم وضع رمضان 🌙'
                  : activeLang === 'en'
                  ? 'Enable Ramadan Mode 🌙'
                  : 'Activer Mode Ramadan 🌙'}
              </span>
            </button>
          </div>

          <h2
            className={`text-3xl sm:text-4xl font-black tracking-tight transition-colors ${posologieTheme.title}`}
            style={{ color: isNight ? '#ffffff' : undefined }}
          >
            {isRamadanMode
              ? activeLang === 'ar'
                ? 'مواقيت العلاج خلال شهر رمضان المبارك'
                : activeLang === 'darija'
                ? 'كيفاش تنظم شريب دواك ف رمضان بلا ما تضر صحتك'
                : activeLang === 'en'
                ? 'Ramadan Fasting Posology & Schedule'
                : 'Posologie Vivante Adaptée au Ramadan'
              : ui.dosageTitle}
          </h2>

          <p
            className={`text-sm sm:text-base font-medium leading-relaxed transition-colors ${posologieTheme.subtitle}`}
            style={{ color: isNight ? '#c7d2fe' : undefined }}
          >
            {isRamadanMode
              ? activeLang === 'ar'
                ? 'إعادة جدولة علمية آمنة لجرعات الدواء بين أذان المغرب والسحور لضمان فعالية العلاج وسلامة صيامك.'
                : activeLang === 'darija'
                ? 'إعادة توزيع ذكية لمواعيد الشريب بين الفطور والسحور باش الدوا يبقى فعال وما يأثرش على صيامك.'
                : activeLang === 'en'
                ? 'Smart circadian rescheduling between Iftar and Suhoor to ensure therapeutic efficacy while fasting safely.'
                : 'Recalcul automatique et sécurisé de vos prises entre la rupture du jeûne et le Shour pour protéger votre santé.'
              : ui.dosageSubtitle}
          </p>

          {/* Ramadan City Selector & Live Habous API Synchronization Bar */}
          {isRamadanMode && (
            <div className="pt-2 flex flex-col items-center justify-center gap-2.5">
              <div className="inline-flex items-center gap-2 bg-slate-900/80 backdrop-blur-md border border-amber-400/30 rounded-2xl p-1.5 px-3 text-xs shadow-lg">
                <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
                  <MapPin className="size-3.5 text-amber-400" />
                  <span>
                    {activeLang === 'ar' || activeLang === 'darija' ? 'المدينة :' : 'Ville :'}
                  </span>
                </div>

                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-slate-800 text-amber-100 font-bold text-xs rounded-xl px-2.5 py-1 border border-amber-500/30 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
                >
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {activeLang === 'ar' ? c.nameAr : activeLang === 'darija' ? `${c.nameDarija} (${c.nameFr})` : c.nameFr}
                    </option>
                  ))}
                </select>

                {/* GPS Auto-Detect Button */}
                <button
                  type="button"
                  onClick={detectUserCity}
                  disabled={isDetectingLocation}
                  title={activeLang === 'ar' || activeLang === 'darija' ? 'تحديد مدينتي تلقائياً عبر GPS' : 'Détecter automatiquement ma ville par GPS'}
                  className={`p-1 px-2 rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
                    isDetectingLocation
                      ? 'bg-amber-400 text-slate-950 animate-pulse'
                      : hasAutoDetected
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40 hover:bg-emerald-500/30'
                      : 'bg-slate-800 text-amber-300 border-amber-500/30 hover:bg-slate-700'
                  }`}
                >
                  {isDetectingLocation ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <LocateFixed className="size-3" />
                  )}
                  <span className="text-[10px] font-bold">
                    {isDetectingLocation
                      ? (activeLang === 'ar' || activeLang === 'darija' ? 'جاري التحديد...' : 'Localisation...')
                      : hasAutoDetected
                      ? (activeLang === 'ar' || activeLang === 'darija' ? 'تم التحديد ✓' : 'GPS ✓')
                      : (activeLang === 'ar' || activeLang === 'darija' ? 'تحديد موقعي' : 'Détecter')}
                  </span>
                </button>

                <div className="flex items-center gap-1.5 pl-2 border-l border-white/10 text-[11px] text-emerald-400">
                  {isLoadingTimes ? (
                    <Loader2 className="size-3 animate-spin text-amber-400" />
                  ) : (
                    <span className="size-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  )}
                  <span className="hidden sm:inline">
                    {activeLang === 'ar'
                      ? 'مواقيت الأذان حية (وزارة الأوقاف)'
                      : activeLang === 'darija'
                      ? 'أوقات الأذان مباشرة من وزارة الأوقاف'
                      : activeLang === 'en'
                      ? 'Live Official Prayer Times'
                      : 'Horaires officiels en direct'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Audio Explanation Button */}
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onExplainSection('dosage')}
              className={`inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-md cursor-pointer ${
                isDosageSpeaking
                  ? 'bg-blue-600 text-white animate-pulse ring-4 ring-blue-400/40'
                  : isNight
                  ? 'bg-indigo-950/90 hover:bg-indigo-900 text-indigo-100 border border-indigo-600'
                  : 'bg-white/95 hover:bg-white text-slate-900 border border-slate-200'
              }`}
            >
              <Volume2 className="size-4 text-blue-500" />
              <span>
                {isDosageSpeaking ? ui.stopExplain : ui.listenSectionDosage}
              </span>
            </button>
          </div>
        </div>

        {/* 3 Day Slots (Standard or Ramadan) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
          {activeSlots.map((slot) => {
            const SlotIcon = slot.icon;
            const isSelected = timelineHour === slot.id;
            return (
              <div
                key={slot.id}
                onClick={() => setTimelineHour(slot.id)}
                className={`p-6 sm:p-7 rounded-3xl border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? `${posologieTheme.cardActive} scale-105 ring-2 ring-blue-400/30`
                    : `${posologieTheme.cardInactive}`
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      isSelected ? posologieTheme.badgeActive : posologieTheme.badgeInactive
                    }`}>
                      {slot.badge}
                    </span>
                    <SlotIcon className={`size-5 ${isSelected ? posologieTheme.iconColorActive : posologieTheme.iconColorInactive}`} />
                  </div>

                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider block opacity-75">
                      {slot.title}
                    </span>
                    <span className={`text-3xl font-black tracking-tight ${isSelected ? posologieTheme.timeTextActive : posologieTheme.timeTextInactive}`}>
                      {slot.time}
                    </span>
                  </div>

                  <p className="text-xs leading-snug font-medium opacity-90">
                    {slot.advice}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-current/15 text-[11px] font-medium opacity-85">
                  {slot.note}
                </div>
              </div>
            );
          })}
        </div>

        {/* Golden Administration Rule Bar (Dynamically adapts to Ramadan) */}
        <div className={`max-w-4xl mx-auto p-5 sm:p-6 rounded-3xl border transition-all duration-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${posologieTheme.ruleBar}`}>
          <div className="flex items-center gap-3">
            <div className={`size-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs`}>
              {isRamadanMode ? <MoonStar className="size-5" /> : <AlertTriangle className="size-5" />}
            </div>
            <div>
              <strong className="text-sm font-bold block">
                {isRamadanMode
                  ? activeLang === 'ar'
                    ? 'القاعدة الذهبية للصيام العلاجي'
                    : activeLang === 'darija'
                    ? 'قاعدة الصيام الذهبية ف الشريب'
                    : activeLang === 'en'
                    ? 'Golden Fasting Medication Rule'
                    : "Règle d'Administration Spéciale Ramadan"
                  : ui.dosageRuleTag}
              </strong>
              <p className="text-xs leading-snug opacity-90 font-medium">
                {isRamadanMode
                  ? activeLang === 'ar'
                    ? 'يحظر تماماً تناول أي دواء عن طريق الفم خلال ساعات الصيام بين الإمساك والمغرب. عند نسيان جرعة السحور، لا تعوضها نهاراً واستشر طبيبك عند الأعراض.'
                    : activeLang === 'darija'
                    ? 'ممنوع تشرب الدوا ف نهار رمضان بين الإمساك والمغرب. ولا نسيتي جرعة السحور، ما تدوبلهاش ف الفطور وكمل عادي.'
                    : activeLang === 'en'
                    ? 'Never take oral medication during daylight fasting hours. If you missed your Suhoor dose, never double up at Iftar.'
                    : "Ne jamais prendre de médicament oral pendant les heures de jeûne entre l'Imsak et le Maghrib. En cas d'oubli au Shour, ne pas doubler au Ftour."
                  : loc.galenicRule || ui.dosageRuleText}
              </p>
            </div>
          </div>

          <div className={`text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 ${posologieTheme.ruleBadge}`}>
            {isRamadanMode
              ? activeLang === 'ar'
                ? 'فطور • سحور'
                : activeLang === 'darija'
                ? 'فطور • سحور'
                : activeLang === 'en'
                ? 'Iftar • Suhoor'
                : 'Ftour • Shour'
              : ui.dosageRuleBadge}
          </div>
        </div>

      </div>
    </section>
  );
}
