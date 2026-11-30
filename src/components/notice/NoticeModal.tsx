'use client';

import React from 'react';
import { SupportedLanguage, Medication } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import {
  FileText,
  CheckCircle2,
  Search,
  X,
  Pill,
  Clock,
  Ban,
  Flame,
  Building2,
  Thermometer,
  FileCheck,
  AlertTriangle,
  Volume2,
  ScrollText,
} from 'lucide-react';

interface NoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  loc: LocalizedMedicationData;
  ui: UIStrings;
  activeLang: SupportedLanguage;
  medication: Medication | null;
  noticeSearchQuery: string;
  setNoticeSearchQuery: (q: string) => void;
  activeNoticeTab: string;
  setActiveNoticeTab: (tab: string) => void;
  copiedNotice: boolean;
  onCopyNotice: () => void;
  isSpeaking: boolean;
  explainingSection: string | null;
  onExplainSection: (sec: string) => void;
}

export default function NoticeModal({
  isOpen,
  onClose,
  loc,
  ui,
  activeLang,
  medication,
  noticeSearchQuery,
  setNoticeSearchQuery,
  activeNoticeTab,
  setActiveNoticeTab,
  copiedNotice,
  onCopyNotice,
  isSpeaking,
  explainingSection,
  onExplainSection,
}: NoticeModalProps) {
  if (!isOpen) return null;

  const isNoticeSpeaking = isSpeaking && explainingSection === 'notice';

  const officialNoticeSections = [
    {
      id: 'composition',
      category: 'composition',
      title: ui.tabs.composition,
      badge: activeLang === 'darija' ? 'المادة الفعالة' : activeLang === 'ar' ? 'المادة الفعالة' : activeLang === 'en' ? 'Active Ingredient' : 'Principe Actif',
      icon: Pill,
      iconColor: 'text-blue-600 bg-blue-50 border-blue-200',
      summaryText: loc.composition.substance_active,
      content: (
        <div className="space-y-5 text-xs text-slate-700 leading-relaxed">
          <div className="p-4 sm:p-5 rounded-2xl bg-[#f4f7fb] border border-blue-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="size-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Pill className="size-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 block">
                  {activeLang === 'darija' ? 'المادة الفعالة المعتمدة' : activeLang === 'ar' ? 'المادة الفعالة المعتمدة' : activeLang === 'en' ? 'APPROVED ACTIVE SUBSTANCE' : 'SUBSTANCE ACTIVE VALIDÉE'}
                </span>
                <strong className="text-slate-900 text-sm block mt-0.5">
                  {loc.nom_commercial}
                </strong>
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-xl bg-[#fef9ed] border border-[#f3e7c8] text-slate-900 text-xs font-bold shadow-2xs">
              {loc.composition.substance_active}
            </div>
          </div>

          {loc.composition.excipient_effet_notoire && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 font-medium flex items-start gap-3">
              <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-amber-900 text-xs font-bold">
                  {activeLang === 'darija' ? 'تنبيه خاص بالمكونات :' : activeLang === 'ar' ? 'تنبيه بشأن المكونات :' : activeLang === 'en' ? 'Ingredient Alert:' : 'Excipient à effet notoire :'}
                </strong>
                <span className="text-[11px]">{loc.composition.excipient_effet_notoire}</span>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-1">
            <strong className="text-slate-900 block font-bold text-xs uppercase tracking-wide">
              {activeLang === 'darija' ? 'المكونات والمواد المساعدة ف الصنع :' : activeLang === 'ar' ? 'المكونات غير الفعالة والمواد المساعدة :' : activeLang === 'en' ? 'PHARMACEUTICAL INACTIVE EXCIPIENTS:' : 'EXCIPIENTS DE FABRICATION PHARMACEUTIQUE :'}
            </strong>
            <div className="flex flex-wrap gap-2">
              {loc.composition.excipients.map((exc, idx) => (
                <span key={idx} className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium border border-[#d8d8d0] shadow-2xs transition-colors">
                  {exc}
                </span>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'indications',
      category: 'indications',
      title: ui.tabs.indications,
      badge: activeLang === 'darija' ? 'دواعي العلاج' : activeLang === 'ar' ? 'دواعي العلاج' : activeLang === 'en' ? 'Approved Indications' : 'Validé AMM',
      icon: CheckCircle2,
      iconColor: 'text-cyan-600 bg-cyan-50 border-cyan-200',
      summaryText: loc.indications[0] || '',
      content: (
        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <ul className="space-y-2">
            {loc.indications.map((ind: string, idx: number) => (
              <li key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <CheckCircle2 className="size-4 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-slate-800 font-medium text-xs sm:text-sm">{ind}</span>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    {
      id: 'posologie',
      category: 'posologie',
      title: ui.tabs.posologie,
      badge: activeLang === 'darija' ? 'طريقة الاستعمال' : activeLang === 'ar' ? 'الجرعات' : activeLang === 'en' ? 'Dosage' : 'Posologie',
      icon: Clock,
      iconColor: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      summaryText: loc.posologie.mode_administration,
      content: (
        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-4 rounded-2xl bg-blue-600 text-white shadow-sm space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-200 font-bold block">
              {activeLang === 'darija' ? 'طريقة الشريب الأساسية' : activeLang === 'ar' ? 'طريقة التناول الأساسية' : activeLang === 'en' ? 'Core Administration Method' : "Mode d'administration fondamental"}
            </span>
            <strong className="text-sm font-bold block">
              {loc.posologie.mode_administration}
            </strong>
          </div>

          {loc.posologie.doses.length > 0 && (
            <div className="space-y-2">
              <strong className="text-slate-900 block font-bold text-xs uppercase tracking-wide">
                {activeLang === 'darija' ? 'المقدار حسب الحالة والعمر :' : activeLang === 'ar' ? 'الجرعات المعتمدة حسب الحالة :' : activeLang === 'en' ? 'Recommended doses by condition:' : 'Doses recommandées par pathologie :'}
              </strong>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {loc.posologie.doses.map((dose, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-white border border-[#d8d8d0] space-y-1 shadow-2xs">
                    <span className="text-[11px] font-bold text-blue-900 block">{dose.pathologie}</span>
                    <p className="text-xs text-slate-700 font-semibold">{dose.dose}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {activeLang === 'darija' ? 'ف حالة النسيان :' : activeLang === 'ar' ? 'في حالة نسيان الجرعة :' : activeLang === 'en' ? 'In case of missed dose:' : "En cas d'oubli :"}
              </strong>
              <p className="text-[11px] text-slate-600">{loc.posologie.oubli}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {activeLang === 'darija' ? 'ف حالة جرعة زايدة :' : activeLang === 'ar' ? 'في حالة تناول جرعة زائدة :' : activeLang === 'en' ? 'In case of overdose:' : 'En cas de surdosage :'}
              </strong>
              <p className="text-[11px] text-slate-600">{loc.posologie.surdosage}</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'contre_indications',
      category: 'contre_indications',
      title: ui.tabs.contre_indications,
      badge: activeLang === 'darija' ? 'ممنوع تماما' : activeLang === 'ar' ? 'موانع صارمة' : activeLang === 'en' ? 'Forbidden' : 'Interdictions',
      icon: Ban,
      iconColor: 'text-red-600 bg-red-50 border-red-200',
      summaryText: loc.contre_indications[0] || '',
      content: (
        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-950 font-medium space-y-2">
            <strong className="block text-red-900 font-bold text-xs uppercase tracking-wide">
              {activeLang === 'darija' ? 'ممنوع تاخد هاد الدوا فهاد الحالات نهائيا :' : activeLang === 'ar' ? 'يمنع استخدام الدواء قطعياً في الحالات التالية :' : activeLang === 'en' ? 'NEVER TAKE THIS MEDICINE IN THE FOLLOWING CASES:' : 'NE JAMAIS PRENDRE CE MÉDICAMENT DANS LES CAS SUIVANTS :'}
            </strong>
            <ul className="space-y-1.5">
              {loc.contre_indications.map((ci: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="size-1.5 rounded-full bg-red-600 mt-1.5 shrink-0" />
                  <span className="text-red-950 font-semibold">{ci}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'effets',
      category: 'effets',
      title: ui.tabs.effets,
      badge: activeLang === 'darija' ? 'الأعراض واليقظة' : activeLang === 'ar' ? 'الآثار واليقظة' : activeLang === 'en' ? 'Vigilance' : 'Vigilance',
      icon: Flame,
      iconColor: 'text-amber-600 bg-amber-50 border-amber-200',
      summaryText: loc.effets_indesirables.urgents[0] || '',
      content: (
        <div className="space-y-3.5 text-xs text-slate-700 leading-relaxed">
          {loc.effets_indesirables.urgents.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-300 text-red-950 space-y-2">
              <strong className="block text-red-900 font-black flex items-center gap-2 text-xs">
                <Flame className="size-4 text-red-600" />
                {activeLang === 'darija' ? 'علامات كتفرض تحبس الدوا ف البلاصة وتتاصل بالطبيب :' : activeLang === 'ar' ? 'أعراض توجب إيقاف الدواء فوراً والاتصال بالطبيب :' : activeLang === 'en' ? 'STOP IMMEDIATELY & CONTACT EMERGENCY DOCTOR:' : 'ARRÊT IMMÉDIAT DU TRAITEMENT & CONTACT MÉDECIN :'}
              </strong>
              <ul className="list-disc list-inside space-y-1 text-[11px] font-semibold">
                {loc.effets_indesirables.urgents.map((eff: string, idx: number) => (
                  <li key={idx}>{eff}</li>
                ))}
              </ul>
            </div>
          )}

          {loc.effets_indesirables.frequents.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <strong className="block text-slate-900 font-bold text-xs">
                {activeLang === 'darija' ? 'أعراض خفيفة وعادية تقدر تظهر ف البداية :' : activeLang === 'ar' ? 'آثار جانبية محتملة وشائعة لكنها خفيفة :' : activeLang === 'en' ? 'Common but mild side effects:' : "Effets fréquents mais bénins :"}
              </strong>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-600">
                {loc.effets_indesirables.frequents.map((eff: string, idx: number) => (
                  <li key={idx}>{eff}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'legal',
      category: 'legal',
      title: activeLang === 'darija' ? '6. شروط الحفظ والترخيص الرسمي' : activeLang === 'ar' ? '6. الحفظ والترخيص الرسمي' : activeLang === 'en' ? '6. Storage, Regulatory Status & Traceability' : '6. Conservation, AMM & Traçabilité',
      badge: activeLang === 'darija' ? 'قانوني' : activeLang === 'ar' ? 'معتمد' : activeLang === 'en' ? 'Official' : 'Légal AMM',
      icon: Building2,
      iconColor: 'text-purple-600 bg-purple-50 border-purple-200',
      summaryText: loc.conditions_conservation,
      content: (
        <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <Thermometer className="size-5 text-blue-600 shrink-0" />
            <div>
              <strong className="text-slate-900 block font-bold">
                {activeLang === 'darija' ? 'شروط الحفظ :' : activeLang === 'ar' ? 'شروط الحفظ والتخزين :' : activeLang === 'en' ? 'Storage conditions:' : 'Conditions de Conservation :'}
              </strong>
              <span className="text-slate-600">
                {loc.conditions_conservation}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <FileCheck className="size-5 text-emerald-600 shrink-0" />
            <div>
              <strong className="text-slate-900 block font-bold">
                {activeLang === 'darija' ? 'حالة التوزيع بالصيدليات :' : activeLang === 'ar' ? 'حالة التوزيع بالصيدليات :' : activeLang === 'en' ? 'Dispensing status:' : 'Statut de Délivrance :'}
              </strong>
              <span className="text-slate-600 font-semibold">{loc.statut_delivrance}</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 font-medium pt-1">
            {ui.legalFooter}
          </p>
        </div>
      ),
    },
  ];

  const query = noticeSearchQuery.toLowerCase().trim();
  const filteredSections = query
    ? officialNoticeSections.filter(
        (sec) =>
          sec.title.toLowerCase().includes(query) ||
          sec.summaryText.toLowerCase().includes(query)
      )
    : officialNoticeSections;

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. ON-SCREEN INTERACTIVE MODAL (COMPLETELY HIDDEN DURING PRINTING)        */}
      {/* ========================================================================= */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 lg:p-7 print:hidden">
        {/* Backdrop blur */}
        <div
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
        />

        {/* Centered Modal Dialog - Realistic Pharmaceutical Paper Sheet ("Feuille") */}
        <div className="relative w-full max-w-5xl h-[90vh] max-h-[880px] bg-[#fbfbf9] rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.5)] flex flex-col z-10 overflow-hidden border border-[#e5e5df] text-slate-800 animate-in fade-in-50 zoom-in-95 duration-200">
        
        {/* Header: Document Title, Badges & Instant Search Bar */}
        <div className="p-4 sm:p-5 border-b border-[#e5e5df] bg-[#fbfbf9] flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <FileText className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  {ui.noticeModalTitle}
                </h2>
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                  <CheckCircle2 className="size-3 text-emerald-600" /> {ui.noticeModalValidated}
                </span>
                <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 hidden sm:inline">
                  Code ATC : {medication?.classe_pharmaco_therapeutique?.split('Code ATC : ')[1] || 'A02BC05'}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                {loc.nom_commercial} ({loc.composition?.substance_active || 'Principe actif'}) • {loc.forme}
              </p>
            </div>
          </div>

          {/* Search Bar & Actions */}
          <div className="flex items-center gap-2">
            {/* Audio Explanation Button for Official Notice */}
            <button
              onClick={() => onExplainSection('notice')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                isNoticeSpeaking
                  ? 'bg-blue-600 text-white animate-pulse'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
              }`}
              title={ui.explainSection}
            >
              <Volume2 className="size-3.5" />
              <span className="hidden sm:inline">
                {isNoticeSpeaking
                  ? ui.stopExplain
                  : activeLang === 'darija'
                  ? 'شرح النشرة بالصوت'
                  : activeLang === 'ar'
                  ? 'استمع لشرح النشرة'
                  : activeLang === 'en'
                  ? 'Listen to leaflet'
                  : 'Écouter la notice'}
              </span>
            </button>

            <div className="relative w-full sm:w-64">
              <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={noticeSearchQuery}
                onChange={(e) => setNoticeSearchQuery(e.target.value)}
                placeholder={ui.searchNoticePlaceholder}
                className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-[#d8d8d0] bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all shadow-2xs"
              />
              {noticeSearchQuery && (
                <button
                  onClick={() => setNoticeSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-[#eaeae4] transition-colors cursor-pointer ml-1"
              title={ui.close}
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Two-Column Monographie Master-Detail Layout */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative z-10">
          
          {/* Left Column: Sommaire Monographique Navigation */}
          <div className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-[#e5e5df] bg-[#f7f7f3] p-3 sm:p-4 space-y-2 overflow-y-auto">
            {/* Direct Switcher to Authentic Paper Sheet Mode */}
            <div className="pb-2 border-b border-[#e5e5df]">
              <button
                onClick={() => {
                  setActiveNoticeTab('raw_paper');
                  if (noticeSearchQuery) setNoticeSearchQuery('');
                }}
                className={`w-full p-3 rounded-2xl text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  activeNoticeTab === 'raw_paper'
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'bg-white hover:bg-slate-50 text-slate-800 border border-[#d8d8d0] font-semibold text-xs'
                }`}
              >
                <ScrollText className="size-4 shrink-0" />
                <div className="leading-tight">
                  <span className="block text-xs font-bold">{ui.viewOriginalNotice}</span>
                  <span className="text-[10px] opacity-80 block">{activeLang === 'darija' ? 'النشرة الأصلية الكاملة' : activeLang === 'ar' ? 'النشرة الأصلية الكاملة' : activeLang === 'en' ? 'Authentic Official Leaflet' : 'Texte authentique officiel'}</span>
                </div>
              </button>
            </div>

            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block px-2">
              {activeLang === 'darija' ? 'فهرس النشرة الطبية' : activeLang === 'ar' ? 'فهرس النشرة الطبية' : activeLang === 'en' ? 'Leaflet Table of Contents' : 'Sommaire Monographique'}
            </span>

            {officialNoticeSections.map((sec) => {
              const isCurrent = activeNoticeTab === sec.id && !noticeSearchQuery;
              const SecIcon = sec.icon;
              return (
                <button
                  key={sec.id}
                  onClick={() => {
                    setActiveNoticeTab(sec.id);
                    if (noticeSearchQuery) setNoticeSearchQuery('');
                  }}
                  className={`w-full p-3.5 rounded-2xl text-left flex items-start gap-3 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-white shadow-xs border-2 border-blue-400 text-blue-900 font-bold'
                      : 'hover:bg-white/70 text-slate-700 border border-transparent'
                  }`}
                >
                  <div className={`size-8 rounded-xl flex items-center justify-center shrink-0 border mt-0.5 ${sec.iconColor}`}>
                    <SecIcon className="size-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-xs font-bold block truncate text-slate-900">
                      {sec.title.replace(/^\d+\.\s*/, '')}
                    </span>
                    <span className="text-[11px] text-slate-500 line-clamp-2 block font-normal leading-tight">
                      {sec.summaryText}
                    </span>
                  </div>
                </button>
              );
            })}

            <div className="pt-2">
              <button
                onClick={() => setActiveNoticeTab('all')}
                className={`w-full p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeNoticeTab === 'all' || noticeSearchQuery
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-[#d8d8d0] hover:bg-slate-50'
                }`}
              >
                <FileText className="size-3.5" />
                <span>{activeLang === 'darija' ? 'عرض النشرة كاملة' : activeLang === 'ar' ? 'عرض النشرة كاملة' : 'Vue Monographie Complète'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Sheet Reading Content Area */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 bg-[#fcfcfb]">
            {activeNoticeTab === 'raw_paper' ? (
              /* ========================================================================= */
              /* AUTHENTIC OFFICIAL PAPER SHEET LEAFLET (LA MÊME NOTICE SANS RIEN MODIFIER) */
              /* ========================================================================= */
              <div className="p-6 sm:p-10 rounded-2xl border border-[#d8d8d0] bg-white shadow-sm space-y-6 text-slate-800 font-sans text-xs sm:text-[13px] leading-relaxed max-w-3xl mx-auto">
                {/* Official Paper Leaflet Header */}
                <div className="text-center pb-6 border-b-2 border-slate-900 space-y-1">
                  <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-slate-500 block">
                    ROYAUME DU MAROC • MINISTÈRE DE LA SANTÉ ET DE LA PROTECTION SOCIALE
                  </span>
                  <span className="text-[11px] font-mono font-black tracking-wider uppercase text-slate-800 block">
                    DIRECTION DU MÉDICAMENT ET DE LA PHARMACIE (DMP)
                  </span>
                  <h1 className="text-lg sm:text-xl font-black text-slate-950 uppercase tracking-tight pt-1">
                    NOTICE : INFORMATIONS DE L'AMM POUR L'UTILISATEUR
                  </h1>
                  <p className="text-xs font-bold text-blue-800 pt-0.5">
                    {loc.nom_commercial} {loc.dosage} - {loc.forme}
                  </p>
                </div>

                {/* Section 1 */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-1">
                    1. DÉNOMINATION DU MÉDICAMENT
                  </h2>
                  <p className="text-slate-800 font-medium">
                    {loc.nom_commercial} {loc.dosage}, {loc.forme}.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Code ATC : {medication?.classe_pharmaco_therapeutique?.split('Code ATC : ')[1] || 'A02BC05'} • {loc.classe}
                  </p>
                </div>

                {/* Section 2 */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-1">
                    2. COMPOSITION QUALITATIVE ET QUANTITATIVE
                  </h2>
                  <p className="text-slate-800 font-semibold">
                    Substance active : {loc.composition.substance_active}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-bold text-slate-800">Excipients de fabrication : </span>
                    {loc.composition.excipients.join(', ')}.
                  </p>
                  {loc.composition.excipient_effet_notoire && (
                    <p className="text-amber-900 bg-amber-50 p-2 rounded-lg border border-amber-200 text-[11px] font-semibold">
                      Excipient à effet notoire : {loc.composition.excipient_effet_notoire}.
                    </p>
                  )}
                </div>

                {/* Section 3 */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-1">
                    3. DANS QUELS CAS EST-IL UTILISÉ (INDICATIONS THÉRAPEUTIQUES)
                  </h2>
                  <ul className="list-disc list-inside space-y-1 text-slate-700">
                    {loc.indications.map((ind, i) => (
                      <li key={i}>{ind}</li>
                    ))}
                  </ul>
                </div>

                {/* Section 4 */}
                <div className="space-y-2.5">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-1">
                    4. INFORMATIONS NÉCESSAIRES AVANT DE PRENDRE CE MÉDICAMENT
                  </h2>
                  <div className="space-y-1.5">
                    <strong className="block text-red-700 font-bold">Ne prenez jamais ce médicament dans les cas suivants :</strong>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                      {loc.contre_indications.map((ci, i) => (
                        <li key={i}>{ci}</li>
                      ))}
                    </ul>
                  </div>

                  {loc.mises_en_garde.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <strong className="block text-slate-900 font-bold">Mises en garde spéciales et précautions d'emploi :</strong>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                        {loc.mises_en_garde.map((mg, i) => (
                          <li key={i}>{mg}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-1 pt-1">
                    <strong className="block text-slate-900 font-bold">Grossesse et allaitement :</strong>
                    <p className="text-slate-700">
                      {loc.faq.pregnancy.answer}
                    </p>
                  </div>

                  <div className="space-y-1 pt-1">
                    <strong className="block text-slate-900 font-bold">Conduite de véhicules et utilisation de machines :</strong>
                    <p className="text-slate-700">
                      {loc.faq.car.answer}
                    </p>
                  </div>
                </div>

                {/* Section 5 */}
                <div className="space-y-2">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-1">
                    5. COMMENT PRENDRE CE MÉDICAMENT (POSOLOGIE & MODE D'ADMINISTRATION)
                  </h2>
                  <p className="text-slate-800 font-semibold bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    Mode d'administration : {loc.posologie.mode_administration}
                  </p>
                  {loc.posologie.doses.length > 0 && (
                    <div className="space-y-1">
                      <strong className="block text-slate-900 font-bold">Doses recommandées :</strong>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                        {loc.posologie.doses.map((d, i) => (
                          <li key={i}><span className="font-semibold">{d.pathologie} :</span> {d.dose}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-600">
                    <span className="font-bold text-slate-800">En cas d'oubli :</span> {loc.posologie.oubli}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    <span className="font-bold text-slate-800">En cas de surdosage :</span> {loc.posologie.surdosage}
                  </p>
                </div>

                {/* Section 6 */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-1">
                    6. QUELS SONT LES EFFETS INDÉSIRABLES ÉVENTUELS
                  </h2>
                  {loc.effets_indesirables.urgents.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-950 text-[11px]">
                      <strong className="block text-red-900 font-bold mb-1">Arrêt immédiat et consultation médicale :</strong>
                      <ul className="list-disc list-inside space-y-0.5">
                        {loc.effets_indesirables.urgents.map((u, i) => (
                          <li key={i}>{u}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {loc.effets_indesirables.frequents.length > 0 && (
                    <div className="text-[11px] text-slate-600 space-y-0.5 pt-1">
                      <strong className="block text-slate-800 font-bold">Effets indésirables fréquents mais bénins :</strong>
                      <ul className="list-disc list-inside">
                        {loc.effets_indesirables.frequents.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Section 7 */}
                <div className="space-y-1.5">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-950 border-b border-slate-200 pb-1">
                    7. COMMENT CONSERVER CE MÉDICAMENT
                  </h2>
                  <p className="text-slate-700">
                    {loc.conditions_conservation}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Tenir hors de la portée et de la vue des enfants. Ne pas utiliser après la date de péremption figurant sur l'emballage.
                  </p>
                </div>

                {/* Section 8 */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                  <p><span className="font-bold text-slate-700">Titulaire de l'AMM :</span> {medication?.titulaire_amm || 'Laboratoire Agréé DMP'}</p>
                  <p><span className="font-bold text-slate-700">Statut de délivrance :</span> {loc.statut_delivrance}</p>
                  <p><span className="font-bold text-slate-700">Source :</span> Notice officielle d'Autorisation de Mise sur le Marché certifiée.</p>
                </div>
              </div>
            ) : filteredSections.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs">
                {activeLang === 'darija' ? 'ما كاين حتى نتيجة كتطابق البحث.' : `Aucun résultat ne correspond à "${noticeSearchQuery}".`}
              </div>
            ) : (
              filteredSections
                .filter((sec) => activeNoticeTab === 'all' || noticeSearchQuery.length > 0 || sec.id === activeNoticeTab)
                .map((sec) => {
                  const SecIcon = sec.icon;
                  return (
                    <div key={sec.id} className="p-6 rounded-3xl border border-[#e5e5df] bg-white shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-3 border-b border-[#e5e5df]">
                        <div className="flex items-center gap-3">
                          <div className={`size-9 rounded-xl flex items-center justify-center shrink-0 border ${sec.iconColor}`}>
                            <SecIcon className="size-4" />
                          </div>
                          <div>
                            <h3 className="text-sm sm:text-base font-black text-slate-900">
                              {sec.title}
                            </h3>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {sec.summaryText}
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#f7f7f3] border border-[#e0e0d8] text-slate-700 shadow-2xs">
                          {sec.badge}
                        </span>
                      </div>

                      <div className="pt-1">
                        {sec.content}
                      </div>
                    </div>
                  );
                })
            )}
          </div>

        </div>

        {/* Official Legal Document Footer */}
        <div className="p-3.5 sm:p-4 border-t border-[#e5e5df] bg-[#f5f5f0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs relative z-10">
          <span className="text-slate-600 font-medium text-center sm:text-left text-[11px] leading-relaxed max-w-2xl">
            {ui.legalFooter} • {medication?.titulaire_amm || ''} • {loc.statut_delivrance}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
            >
              {ui.close}
            </button>
          </div>
        </div>

      </div>
    </div>

      {/* ========================================================================= */}
      {/* 2. DEDICATED CLEAN A4 PRINTABLE OFFICIAL MEDICAL LEAFLET                  */}
      {/* ========================================================================= */}
      <div id="printable-official-notice" className="hidden print:block font-sans text-slate-900 bg-white">
        {/* Official Header */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-600 mb-1">
            <span>
              {activeLang === 'ar' || activeLang === 'darija'
                ? 'المملكة المغربية • وزارة الصحة والحماية الاجتماعية • مديرية الأدوية والصيدلة (DMP)'
                : activeLang === 'en'
                ? 'KINGDOM OF MOROCCO • MINISTRY OF HEALTH • MEDICINES & PHARMACY DIRECTORATE (DMP)'
                : 'ROYAUME DU MAROC • MINISTÈRE DE LA SANTÉ • DIRECTION DU MÉDICAMENT ET DE LA PHARMACIE (DMP)'}
            </span>
            <span className="font-bold text-slate-900">
              {activeLang === 'ar' || activeLang === 'darija'
                ? 'نشرة طبية رسمية معتمدة (AMM)'
                : activeLang === 'en'
                ? 'VALIDATED OFFICIAL PATIENT LEAFLET (AMM)'
                : 'NOTICE OFFICIELLE VALIDÉE (AMM)'}
            </span>
          </div>

          <div className="flex items-baseline justify-between mt-2">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase">
                {loc.nom_commercial} {loc.dosage}
              </h1>
              <p className="text-xs font-semibold text-slate-700 mt-0.5">
                {loc.forme} • {loc.classe}
              </p>
            </div>
            <div className="text-right text-[11px] font-mono">
              <span className="block font-bold text-blue-800">
                Code ATC : {medication?.classe_pharmaco_therapeutique?.split('Code ATC : ')[1] || 'A02BC05'}
              </span>
              <span className="block text-slate-600 mt-0.5">
                {loc.statut_delivrance}
              </span>
            </div>
          </div>
        </div>

        {/* Section 1: Quantitative & Qualitative Composition */}
        <div className="mb-4 print-avoid-break">
          <h2 className="text-xs font-black uppercase tracking-wider text-blue-900 border-b border-blue-200 pb-0.5 mb-1.5">
            {activeLang === 'ar' || activeLang === 'darija'
              ? '1. التركيب والمواد الفعالة والمساعدة'
              : activeLang === 'en'
              ? '1. QUALITATIVE & QUANTITATIVE COMPOSITION'
              : '1. COMPOSITION QUALITATIVE ET QUANTITATIVE'}
          </h2>
          <div className="space-y-1 text-xs leading-normal">
            <p>
              <strong>
                {activeLang === 'ar' || activeLang === 'darija' ? 'المادة الفعالة : ' : activeLang === 'en' ? 'Active Substance: ' : 'Substance Active : '}
              </strong>
              {loc.composition.substance_active}
            </p>
            {loc.composition.excipients.length > 0 && (
              <p>
                <strong>
                  {activeLang === 'ar' || activeLang === 'darija' ? 'المواد المساعدة : ' : activeLang === 'en' ? 'Excipients: ' : 'Excipients : '}
                </strong>
                {loc.composition.excipients.join(', ')}
              </p>
            )}
            {loc.composition.excipient_effet_notoire && (
              <p className="font-semibold text-amber-900">
                {activeLang === 'ar' || activeLang === 'darija' ? 'تنبيه بشأن المكونات : ' : activeLang === 'en' ? 'Ingredient Alert: ' : 'Excipient à effet notoire : '}
                {loc.composition.excipient_effet_notoire}
              </p>
            )}
          </div>
        </div>

        {/* Section 2: Approved Indications */}
        <div className="mb-4 print-avoid-break">
          <h2 className="text-xs font-black uppercase tracking-wider text-blue-900 border-b border-blue-200 pb-0.5 mb-1.5">
            {activeLang === 'ar' || activeLang === 'darija'
              ? '2. دواعي الاستعمال العلاجية المرخصة (AMM)'
              : activeLang === 'en'
              ? '2. APPROVED THERAPEUTIC INDICATIONS (AMM)'
              : '2. INDICATIONS THÉRAPEUTIQUES VALIDÉES (AMM)'}
          </h2>
          <ul className="list-disc list-inside space-y-0.5 text-xs text-slate-800 leading-normal">
            {loc.indications.map((ind, i) => (
              <li key={i}>{ind}</li>
            ))}
          </ul>
        </div>

        {/* Section 3: Posology & Administration */}
        <div className="mb-4 print-avoid-break">
          <h2 className="text-xs font-black uppercase tracking-wider text-blue-900 border-b border-blue-200 pb-0.5 mb-1.5">
            {activeLang === 'ar' || activeLang === 'darija'
              ? '3. الجرعات وطريقة التناول والاستعمال'
              : activeLang === 'en'
              ? '3. DOSAGE & METHOD OF ADMINISTRATION'
              : "3. POSOLOGIE ET MODE D'ADMINISTRATION"}
          </h2>
          <div className="space-y-1.5 text-xs leading-normal">
            <p>
              <strong>
                {activeLang === 'ar' || activeLang === 'darija' ? 'طريقة الاستعمال : ' : activeLang === 'en' ? 'Administration Method: ' : "Mode d'administration : "}
              </strong>
              {loc.posologie.mode_administration}
            </p>
            {loc.posologie.doses.length > 0 && (
              <div className="pt-0.5">
                <span className="font-bold block mb-0.5">
                  {activeLang === 'ar' || activeLang === 'darija' ? 'الجرعات المعتمدة حسب الحالة :' : activeLang === 'en' ? 'Dosage by condition:' : 'Posologies par indication :'}
                </span>
                <ul className="list-disc list-inside space-y-0.5">
                  {loc.posologie.doses.map((d, i) => (
                    <li key={i}>
                      <strong>{d.pathologie} :</strong> {d.dose}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <strong>
                  {activeLang === 'ar' || activeLang === 'darija' ? 'في حال نسيان الجرعة :' : activeLang === 'en' ? 'In case of missed dose:' : "En cas d'oubli :"}
                </strong>
                <p>{loc.posologie.oubli}</p>
              </div>
              <div>
                <strong>
                  {activeLang === 'ar' || activeLang === 'darija' ? 'في حال تناول جرعة زائدة :' : activeLang === 'en' ? 'In case of overdose:' : 'En cas de surdosage :'}
                </strong>
                <p>{loc.posologie.surdosage}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Absolute Contraindications */}
        <div className="mb-4 print-avoid-break">
          <h2 className="text-xs font-black uppercase tracking-wider text-red-800 border-b border-red-300 pb-0.5 mb-1.5">
            {activeLang === 'ar' || activeLang === 'darija'
              ? '4. موانع الاستعمال والتحذيرات الصارمة'
              : activeLang === 'en'
              ? '4. CONTRAINDICATIONS & MANDATORY WARNINGS'
              : '4. CONTRE-INDICATIONS ET MISES EN GARDE STRICTES'}
          </h2>
          <div className="space-y-1.5 text-xs leading-normal">
            <p className="font-bold text-red-900">
              {activeLang === 'ar' || activeLang === 'darija'
                ? 'ممنوع منعاً باتاً تناول هذا الدواء في الحالات التالية :'
                : activeLang === 'en'
                ? 'Strictly contraindicated in the following situations:'
                : 'Ne jamais prendre ce médicament dans les cas suivants :'}
            </p>
            <ul className="list-disc list-inside space-y-0.5">
              {loc.contre_indications.map((ci, i) => (
                <li key={i} className="font-semibold text-red-950">{ci}</li>
              ))}
            </ul>
            {loc.mises_en_garde.length > 0 && (
              <div className="pt-0.5">
                <span className="font-bold block mb-0.5">
                  {activeLang === 'ar' || activeLang === 'darija' ? 'تحذيرات خاصة :' : activeLang === 'en' ? 'Special warnings:' : "Mises en garde spéciales :"}
                </span>
                <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                  {loc.mises_en_garde.map((mg, i) => (
                    <li key={i}>{mg}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Section 5: Adverse Effects */}
        <div className="mb-4 print-avoid-break">
          <h2 className="text-xs font-black uppercase tracking-wider text-amber-900 border-b border-amber-300 pb-0.5 mb-1.5">
            {activeLang === 'ar' || activeLang === 'darija'
              ? '5. الآثار الجانبية وعلامات الخطر'
              : activeLang === 'en'
              ? '5. ADVERSE EFFECTS & EMERGENCY SYMPTOMS'
              : '5. EFFETS INDÉSIRABLES ET SIGNES DE VIGILANCE'}
          </h2>
          <div className="space-y-1.5 text-xs leading-normal">
            {loc.effets_indesirables.urgents.length > 0 && (
              <div>
                <strong className="block text-red-900 font-bold mb-0.5">
                  {activeLang === 'ar' || activeLang === 'darija'
                    ? '[أعراض خطيرة تستوجب إيقاف العلاج فوراً] :'
                    : activeLang === 'en'
                    ? '[URGENT: STOP TREATMENT & CALL EMERGENCY] :'
                    : '[URGENCE : ARRÊT DU TRAITEMENT & APPEL MÉDECIN] :'}
                </strong>
                <ul className="list-disc list-inside space-y-0.5 font-semibold text-red-950">
                  {loc.effets_indesirables.urgents.map((u, i) => (
                    <li key={i}>{u}</li>
                  ))}
                </ul>
              </div>
            )}
            {loc.effets_indesirables.frequents.length > 0 && (
              <div>
                <strong className="block text-slate-700 font-bold mb-0.5">
                  {activeLang === 'ar' || activeLang === 'darija' ? 'آثار جانبية محتملة لكنها طفيفة :' : activeLang === 'en' ? 'Common but mild effects:' : 'Effets fréquents mais bénins :'}
                </strong>
                <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                  {loc.effets_indesirables.frequents.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Section 6: Storage & Traceability */}
        <div className="mb-4 print-avoid-break border-t border-slate-300 pt-2">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <strong>
                {activeLang === 'ar' || activeLang === 'darija' ? 'شروط الحفظ :' : activeLang === 'en' ? 'Storage conditions:' : 'Conditions de conservation :'}
              </strong>
              <p>{loc.conditions_conservation}</p>
            </div>
            <div>
              <strong>
                {activeLang === 'ar' || activeLang === 'darija' ? 'حالة التوزيع :' : activeLang === 'en' ? 'Dispensing status:' : 'Statut de délivrance :'}
              </strong>
              <p>{loc.statut_delivrance}</p>
            </div>
          </div>
        </div>

        {/* Document Footer Signatures & Emergency */}
        <div className="border-t-2 border-slate-900 pt-2 flex items-center justify-between text-[10px] font-mono text-slate-600 print-avoid-break">
          <div>
            <span className="block font-bold text-slate-900">
              DwaDiyali (دوا ديالي) • Service Numérique d'Éducation Thérapeutique
            </span>
            <span className="block">
              {ui.legalFooter}
            </span>
          </div>
          <div className="text-right">
            <span className="block font-bold text-red-700">
              {activeLang === 'ar' || activeLang === 'darija'
                ? 'طوارئ الإسعاف الطبي : 141 (المغرب) / 112 (دولي)'
                : activeLang === 'en'
                ? 'EMERGENCY MEDICAL SERVICES: 141 (Morocco) / 112 (International)'
                : "URGENCES MÉDICALES : 141 (Maroc) / 112 (International)"}
            </span>
            <span className="block text-slate-500">
              Notice certifiée conforme à l'AMM
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
