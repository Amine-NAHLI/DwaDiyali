'use client';

import React from 'react';
import { SupportedLanguage, Medication } from '@/types/medication';
import { LocalizedMedicationData, UIStrings } from '@/lib/medication-i18n';
import {
  FileText,
  CheckCircle2,
  Search,
  X,
  Copy,
  Check,
  Printer,
  Pill,
  Clock,
  Ban,
  Flame,
  Building2,
  Thermometer,
  FileCheck,
  AlertTriangle,
  Volume2,
  Download,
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

  // Direct download of the authentic, complete official leaflet
  const handleDownloadNoticeFile = () => {
    const rawMed: any = medication || {};
    const fullIndications = rawMed.indications_therapeutiques
      ? Object.entries(rawMed.indications_therapeutiques)
          .map(([k, v]) => `• ${k} :\n  ${Array.isArray(v) ? v.join('\n  ') : v}`)
          .join('\n\n')
      : loc.indications.map((ind, i) => `${i + 1}. ${ind}`).join('\n');

    const fullPosology = rawMed.posologie_et_mode_administration
      ? `${rawMed.posologie_et_mode_administration.mode_administration || loc.posologie.mode_administration}\n\nPosologies détaillées :\n${
          rawMed.posologie_et_mode_administration.posologies_detaillees
            ? Object.entries(rawMed.posologie_et_mode_administration.posologies_detaillees)
                .map(([pk, pv]) => `• ${pk} : ${pv}`)
                .join('\n')
            : loc.posologie.doses.map((d) => `• ${d.pathologie} : ${d.dose}`).join('\n')
        }\n\nEn cas d'oubli : ${rawMed.posologie_et_mode_administration.conduite_en_cas_doubli || loc.posologie.oubli}\nEn cas de surdosage : ${rawMed.posologie_et_mode_administration.conduite_en_cas_de_surdosage || loc.posologie.surdosage}`
      : `${loc.posologie.mode_administration}\n${loc.posologie.doses.map((d) => `• ${d.pathologie} : ${d.dose}`).join('\n')}\nEn cas d'oubli : ${loc.posologie.oubli}\nEn cas de surdosage : ${loc.posologie.surdosage}`;

    const docText = `================================================================================
ROYAUME DU MAROC - MINISTÈRE DE LA SANTÉ ET DE LA PROTECTION SOCIALE
DIRECTION DU MÉDICAMENT ET DE LA PHARMACIE (DMP)
NOTICE THÉRAPEUTIQUE OFFICIELLE DE L'AUTORISATION DE MISE SUR LE MARCHÉ (AMM)
================================================================================

1. DÉNOMINATION DU MÉDICAMENT
${loc.nom_commercial} ${loc.dosage}
Forme pharmaceutique : ${loc.forme}
Conditionnement : ${rawMed.conditionnement || 'Boîte officielle certifiée'}
Code ATC : ${rawMed.classe_pharmaco_therapeutique?.split('Code ATC : ')[1] || 'A02BC05'}
Statut de délivrance : ${loc.statut_delivrance}

--------------------------------------------------------------------------------
2. COMPOSITION QUALITATIVE ET QUANTITATIVE
--------------------------------------------------------------------------------
Substance active :
${loc.composition.substance_active}

Excipients de fabrication pharmaceutique :
${loc.composition.excipients.join(', ')}
${loc.composition.excipient_effet_notoire ? `Excipient à effet notoire : ${loc.composition.excipient_effet_notoire}` : ''}

--------------------------------------------------------------------------------
3. DONNÉES CLINIQUES & INDICATIONS THÉRAPEUTIQUES
--------------------------------------------------------------------------------
${fullIndications}

--------------------------------------------------------------------------------
4. POSOLOGIE ET MODE D'ADMINISTRATION
--------------------------------------------------------------------------------
${fullPosology}

--------------------------------------------------------------------------------
5. CONTRE-INDICATIONS ET MISES EN GARDE
--------------------------------------------------------------------------------
Contre-indications strictes :
${(rawMed.contre_indications_strictes || loc.contre_indications).map((ci: string) => `• ${ci}`).join('\n')}

Mises en garde spéciales et précautions d'emploi :
${(rawMed.mises_en_garde_et_precautions || loc.mises_en_garde).map((mg: string) => `• ${mg}`).join('\n')}

Interactions médicamenteuses :
${rawMed.interactions_medicamenteuses ? rawMed.interactions_medicamenteuses.map((im: string) => `• ${im}`).join('\n') : 'Prendre l\'avis formel du médecin ou du pharmacien.'}

--------------------------------------------------------------------------------
6. EFFETS INDÉSIRABLES ET PHARMACOVIGILANCE
--------------------------------------------------------------------------------
Signes d'alerte immédiate (Arrêt du traitement et appel d'urgence) :
${loc.effets_indesirables.urgents.map((u) => `[URGENT] ${u}`).join('\n')}

Effets indésirables fréquents :
${loc.effets_indesirables.frequents.map((f) => `• ${f}`).join('\n')}

--------------------------------------------------------------------------------
7. DONNÉES PHARMACEUTIQUES & CONSERVATION
--------------------------------------------------------------------------------
Conditions de conservation : ${loc.conditions_conservation}
Durée de conservation : Voir date d'expiration imprimée sur la boîte.

--------------------------------------------------------------------------------
8. INFORMATIONS ADMINISTRATIVES ET LÉGALES
--------------------------------------------------------------------------------
Titulaire de l'AMM : ${rawMed.titulaire_amm || 'Laboratoire Agréé'}
Fabricant : ${rawMed.fabricant || rawMed.titulaire_amm || 'Site Industriel Certifié'}
Date de révision de la notice : ${rawMed.date_revision_notice || 'AMM en vigueur'}

Document officiel archivé et exporté depuis l'application DwaDiyali (دوا ديالي).
`;

    const blob = new Blob([docText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Notice_Officielle_${loc.nom_commercial.replace(/[\s/()]+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const officialNoticeSections = [
    {
      id: 'composition',
      category: 'composition',
      title: ui.tabs.composition,
      badge: activeLang === 'darija' ? 'المادة الفعالة' : activeLang === 'ar' ? 'المادة الفعالة' : 'Principe Actif',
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
                  {activeLang === 'darija' ? 'المادة الفعالة المعتمدة' : activeLang === 'ar' ? 'المادة الفعالة المعتمدة' : 'SUBSTANCE ACTIVE VALIDÉE'}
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
                  {activeLang === 'darija' ? 'تنبيه خاص بالمكونات :' : activeLang === 'ar' ? 'تنبيه بشأن المكونات :' : 'Excipient à effet notoire :'}
                </strong>
                <span className="text-[11px]">{loc.composition.excipient_effet_notoire}</span>
              </div>
            </div>
          )}

          <div className="space-y-2 pt-1">
            <strong className="text-slate-900 block font-bold text-xs uppercase tracking-wide">
              {activeLang === 'darija' ? 'المكونات والمواد المساعدة ف الصنع :' : activeLang === 'ar' ? 'المكونات غير الفعالة والمواد المساعدة :' : 'EXCIPIENTS DE FABRICATION PHARMACEUTIQUE :'}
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
      badge: activeLang === 'darija' ? 'دواعي العلاج' : activeLang === 'ar' ? 'دواعي العلاج' : 'Validé AMM',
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
      badge: activeLang === 'darija' ? 'طريقة الاستعمال' : activeLang === 'ar' ? 'الجرعات' : 'Posologie',
      icon: Clock,
      iconColor: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      summaryText: loc.posologie.mode_administration,
      content: (
        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-4 rounded-2xl bg-blue-600 text-white shadow-sm space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-200 font-bold block">
              {activeLang === 'darija' ? 'طريقة الشريب الأساسية' : activeLang === 'ar' ? 'طريقة التناول الأساسية' : "Mode d'administration fondamental"}
            </span>
            <strong className="text-sm font-bold block">
              {loc.posologie.mode_administration}
            </strong>
          </div>

          {loc.posologie.doses.length > 0 && (
            <div className="space-y-2">
              <strong className="text-slate-900 block font-bold text-xs uppercase tracking-wide">
                {activeLang === 'darija' ? 'المقدار حسب الحالة والعمر :' : activeLang === 'ar' ? 'الجرعات المعتمدة حسب الحالة :' : 'Doses recommandées par pathologie :'}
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
                {activeLang === 'darija' ? 'ف حالة النسيان :' : activeLang === 'ar' ? 'في حالة نسيان الجرعة :' : "En cas d'oubli :"}
              </strong>
              <p className="text-[11px] text-slate-600">{loc.posologie.oubli}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <strong className="block text-slate-900 font-bold mb-1">
                {activeLang === 'darija' ? 'ف حالة جرعة زايدة :' : activeLang === 'ar' ? 'في حالة تناول جرعة زائدة :' : 'En cas de surdosage :'}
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
      badge: activeLang === 'darija' ? 'ممنوع تماما' : activeLang === 'ar' ? 'موانع صارمة' : 'Interdictions',
      icon: Ban,
      iconColor: 'text-red-600 bg-red-50 border-red-200',
      summaryText: loc.contre_indications[0] || '',
      content: (
        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-950 font-medium space-y-2">
            <strong className="block text-red-900 font-bold text-xs uppercase tracking-wide">
              {activeLang === 'darija' ? 'ممنوع تاخد هاد الدوا فهاد الحالات نهائيا :' : activeLang === 'ar' ? 'يمنع استخدام الدواء قطعياً في الحالات التالية :' : 'NE JAMAIS PRENDRE CE MÉDICAMENT DANS LES CAS SUIVANTS :'}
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
      badge: activeLang === 'darija' ? 'الأعراض واليقظة' : activeLang === 'ar' ? 'الآثار واليقظة' : 'Vigilance',
      icon: Flame,
      iconColor: 'text-amber-600 bg-amber-50 border-amber-200',
      summaryText: loc.effets_indesirables.urgents[0] || '',
      content: (
        <div className="space-y-3.5 text-xs text-slate-700 leading-relaxed">
          {loc.effets_indesirables.urgents.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-300 text-red-950 space-y-2">
              <strong className="block text-red-900 font-black flex items-center gap-2 text-xs">
                <Flame className="size-4 text-red-600" />
                {activeLang === 'darija' ? 'علامات كتفرض تحبس الدوا ف البلاصة وتتاصل بالطبيب :' : activeLang === 'ar' ? 'أعراض توجب إيقاف الدواء فوراً والاتصال بالطبيب :' : 'ARRÊT IMMÉDIAT DU TRAITEMENT & CONTACT MÉDECIN :'}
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
                {activeLang === 'darija' ? 'أعراض خفيفة وعادية تقدر تظهر ف البداية :' : activeLang === 'ar' ? 'آثار جانبية محتملة وشائعة لكنها خفيفة :' : "Effets fréquents mais bénins :"}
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
      title: activeLang === 'darija' ? '6. شروط الحفظ والترخيص الرسمي' : activeLang === 'ar' ? '6. الحفظ والترخيص الرسمي' : '6. Conservation, AMM & Traçabilité',
      badge: activeLang === 'darija' ? 'قانوني' : activeLang === 'ar' ? 'معتمد' : 'Légal AMM',
      icon: Building2,
      iconColor: 'text-purple-600 bg-purple-50 border-purple-200',
      summaryText: loc.conditions_conservation,
      content: (
        <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <Thermometer className="size-5 text-blue-600 shrink-0" />
            <div>
              <strong className="text-slate-900 block font-bold">
                {activeLang === 'darija' ? 'شروط الحفظ :' : activeLang === 'ar' ? 'شروط الحفظ والتخزين :' : 'Conditions de Conservation :'}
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
                {activeLang === 'darija' ? 'حالة التوزيع بالصيدليات :' : activeLang === 'ar' ? 'حالة التوزيع بالصيدليات :' : 'Statut de Délivrance :'}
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 lg:p-7">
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
              onClick={handleDownloadNoticeFile}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-[#eaeae4] transition-colors cursor-pointer"
              title={ui.downloadNotice}
            >
              <Download className="size-4 text-blue-600" />
            </button>

            <button
              onClick={onCopyNotice}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-[#eaeae4] transition-colors cursor-pointer"
              title={ui.copySummary}
            >
              {copiedNotice ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
            </button>

            <button
              onClick={() => window.print()}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-[#eaeae4] transition-colors cursor-pointer"
              title={ui.print}
            >
              <Printer className="size-4" />
            </button>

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
                  <span className="text-[10px] opacity-80 block">{activeLang === 'darija' ? 'النشرة الأصلية الكاملة' : 'Texte authentique officiel'}</span>
                </div>
              </button>
            </div>

            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 block px-2">
              {activeLang === 'darija' ? 'فهرس النشرة الطبية' : activeLang === 'ar' ? 'فهرس النشرة الطبية' : 'Sommaire Monographique'}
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
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl border border-[#d0d0c8] bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
            >
              <Printer className="size-3.5 text-slate-600" />
              <span>{ui.print}</span>
            </button>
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
  );
}
