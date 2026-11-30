import { SupportedLanguage, Medication } from '@/types/medication';

export interface LocalizedMedicationData {
  id: string;
  nom_commercial: string;
  dosage: string;
  dosage_badge: string;
  forme: string;
  classe: string;
  description: string;
  galenicRule: string;
  introSpeech: string;
  benefits: Array<{
    title: string;
    desc: string;
    icon: 'zap' | 'activity' | 'sparkles' | 'shield' | 'clock';
  }>;
  composition: {
    substance_active: string;
    excipients: string[];
    excipient_effet_notoire?: string;
  };
  indications: string[];
  posologie: {
    mode_administration: string;
    doses: Array<{ pathologie: string; dose: string }>;
    oubli: string;
    surdosage: string;
  };
  contre_indications: string[];
  mises_en_garde: string[];
  effets_indesirables: {
    urgents: string[];
    frequents: string[];
  };
  conditions_conservation: string;
  statut_delivrance: string;
  phases: Array<{
    num: string;
    time: string;
    badge: string;
    title: string;
    desc: string;
    advice: string;
    metric: string;
  }>;
  dailyAdvice: {
    matin: { title: string; time: string; badge: string; advice: string; note: string };
    midi: { title: string; time: string; badge: string; advice: string; note: string };
    soir: { title: string; time: string; badge: string; advice: string; note: string };
  };
  faq: {
    car: { title: string; answer: string; chip: string };
    drink: { title: string; answer: string; chip: string };
    paracetamol: { title: string; answer: string; chip: string };
    pregnancy: { title: string; answer: string; chip: string };
  };
  sectionExplanations: {
    hero: string;
    mechanism: string;
    dosage: string;
    safety: string;
    faq: string;
    notice: string;
  };
}

export interface UIStrings {
  back: string;
  officialNotice: string;
  listen: string;
  pause: string;
  explainSection: string;
  explaining: string;
  stopExplain: string;
  audioGuide: string;
  inspection3d: string;
  inspection3dSub: string;
  turn3dHint: string;
  mechanismTag: string;
  mechanismTitle: string;
  mechanismSubtitle: string;
  scrubberTitle: string;
  scrubberSteps: [string, string, string];
  dosageTag: string;
  dosageTitle: string;
  dosageSubtitle: string;
  dosageRuleTag: string;
  dosageRuleText: string;
  dosageRuleBadge: string;
  safetyTag: string;
  safetyTitle: string;
  safetySubtitle: string;
  strictForbiddenTag: string;
  strictForbiddenBadge: string;
  warningSignsTag: string;
  warningSignsBadge: string;
  emergencyTitle: string;
  emergencySubtitle: string;
  detectLocationBtn: string;
  directChoice: string;
  callSAMU: string;
  changeCountry: string;
  faqTag: string;
  faqTitle: string;
  faqSubtitle: string;
  noticeModalTitle: string;
  noticeModalValidated: string;
  searchNoticePlaceholder: string;
  print: string;
  close: string;
  copySummary: string;
  copied: string;
  downloadNotice: string;
  viewOriginalNotice: string;
  listenSectionMechanism: string;
  listenSectionDosage: string;
  listenSectionSafety: string;
  listenSectionFaq: string;
  reListen: string;
  productCard: string;
  morningLabel: string;
  noonLabel: string;
  nightLabel: string;
  tabs: {
    composition: string;
    indications: string;
    posologie: string;
    contre_indications: string;
    effets: string;
  };
  legalFooter: string;
}

export const UI_STRINGS: Record<SupportedLanguage, UIStrings> = {
  darija: {
    back: 'رجوع للمسح',
    officialNotice: 'الورقة الرسمية',
    listen: 'استمع',
    pause: 'توقف',
    explainSection: 'شرح ليا هاد الجزء',
    explaining: 'راه كيشرح...',
    stopExplain: 'حبس الشرح',
    audioGuide: 'دليل صوتي مبسط بالدارجة',
    inspection3d: 'مجسم ثلاثي الأبعاد 3D',
    inspection3dSub: 'فحص ف جميع الاتجاهات 360°',
    turn3dHint: 'جر ب صبعك باش تدور الحبة 360°',
    mechanismTag: 'كيفاش كيخدم الدوا ف الذات',
    mechanismTitle: 'كيفاش كيتفاعل هاد الدوا ف كرشك وف ذاتك',
    mechanismSubtitle: 'من اللحظة فاش كتشرب الحبة حتى لـ 24 ساعة : تبع خطوة بخطوة كيفاش كيعطيك الراحة.',
    scrubberTitle: 'مؤشر مفعول الدوا ف الوقت',
    scrubberSteps: ['0 دقيقة (بداية الامتصاص)', 'ساعة واحدة (قمة الراحة)', '24 ساعة (حماية مستمرة)'],
    dosageTag: 'أوقات الشريب المنضبطة',
    dosageTitle: 'الوقت المناسب والطريقة الصحيحة',
    dosageSubtitle: 'الانضباط ف الوقت هو السر ديال الشفاء. ورك على وقت باش تشوف النصائح ديالو.',
    dosageRuleTag: 'قاعدة ذهبية صارمة ف الشريب',
    dosageRuleText: 'سرط الحبة كاملة مع كاس كبير د الما، وممنوع تمضغها ولا تفرتشها.',
    dosageRuleBadge: 'حبة وحدة ف 24 ساعة',
    safetyTag: 'منطقة الخطر الشديد • أمانك أولا',
    safetyTitle: 'الحالات الممنوعة ومخاطر حقيقية',
    safetySubtitle: 'على ود سلامتك، هاد الموانع صارمة وخاصك تحترمها بالحرف بلا تهاون.',
    strictForbiddenTag: 'ممنوع منعا كليا',
    strictForbiddenBadge: 'خطر مؤكد',
    warningSignsTag: 'علامات الخطر الكبيرة',
    warningSignsBadge: 'وقف الدوا ف الحين',
    emergencyTitle: 'شكون تعيط ف بلادك إلا وقع مشكل طارئ ؟',
    emergencySubtitle: 'ورك هنا باش يحدد بلادك ويعطيك رقم الإسعاف المباشر لبلادك.',
    detectLocationBtn: 'تحديد رقم الإسعاف لبلادي',
    directChoice: 'أو اختار بلادك مباشرة :',
    callSAMU: 'اتصل بـ',
    changeCountry: 'بدل البلاد',
    faqTag: 'ف كل نهار • نصائح عملية',
    faqTitle: 'الأسئلة لي كدور ف بالك بزاف',
    faqSubtitle: 'ورك على أي حالة وتعرف ف الحين واش مسموح ولا ممنوع وشنو دير.',
    noticeModalTitle: 'الورقة الطبية الرسمية المعتمدة',
    noticeModalValidated: 'مرخص من وزارة الصحة (AMM)',
    searchNoticePlaceholder: 'قلب ف الورقة (مثلا: جرعة، كلاوي، كبدة...)',
    print: 'طبع الورقة',
    close: 'سد',
    copySummary: 'نسخ ملخص الورقة',
    copied: 'تم النسخ !',
    downloadNotice: 'تيليشارجي النشرة',
    viewOriginalNotice: 'الورقة الرسمية الأصلية (الورقية)',
    listenSectionMechanism: 'شرح ليا كيفاش كيخدم الدوا بالصوت',
    listenSectionDosage: 'شرح ليا أوقات الشريب بالصوت',
    listenSectionSafety: 'شرح ليا موانع الاستعمال والمخاطر بالصوت',
    listenSectionFaq: 'شرح ليا نصائح الحياة اليومية بالصوت',
    reListen: 'عاود سمع',
    productCard: 'بطاقة الدوا',
    morningLabel: 'الصباح 08:00',
    noonLabel: 'الظهر 12:30',
    nightLabel: 'الليل 20:00 (نعاس)',
    tabs: {
      composition: '1. التركيبة والمواد الفعالة',
      indications: '2. دواعي الاستعمال المرخصة',
      posologie: '3. المقادير وطريقة الاستعمال',
      contre_indications: '4. الموانع والمخاطر الصارمة',
      effets: '5. الأعراض والاحتياطات',
    },
    legalFooter: 'مرخص رسمياً من طرف وزارة الصحة ومديرية الأدوية والصيدلة (DMP) بالمملكة المغربية.',
  },
  ar: {
    back: 'رجوع للمسح',
    officialNotice: 'النشرة الرسمية',
    listen: 'استمع',
    pause: 'إيقاف مؤقت',
    explainSection: 'اشرح هذا القسم',
    explaining: 'جاري الشرح...',
    stopExplain: 'إيقاف الشرح',
    audioGuide: 'الدليل الصوتي التوضيحي',
    inspection3d: 'مجسم ثلاثي الأبعاد 3D',
    inspection3dSub: 'معاينة شاملة 360 درجة',
    turn3dHint: 'اسحب بإصبعك لتدوير القرص 360°',
    mechanismTag: 'آلية العمل الحركية في الجسم',
    mechanismTitle: 'كيف يتفاعل هذا الدواء داخل جسمك',
    mechanismSubtitle: 'من لحظة التناول وحتى 24 ساعة: تابع خطوة بخطوة كيف يعالج الدواء جهازك الهضمي.',
    scrubberTitle: 'مؤشر الفاعلية والتأثير عبر الوقت',
    scrubberSteps: ['0 دقيقة (الامتصاص)', 'ساعة واحدة (ذروة الراحة)', '24 ساعة (حماية كاملة)'],
    dosageTag: 'مواعيد الجرعات اليومية',
    dosageTitle: 'الجرعة الصحيحة في الوقت المناسب',
    dosageSubtitle: 'الالتزام بمواعيد الدواء هو سر الشفاء التام. انقر على التوقيت لمعرفة تفاصيل الجرعة.',
    dosageRuleTag: 'قاعدة الاستعمال الأساسية',
    dosageRuleText: 'ابلع القرص كاملاً مع كأس ماء كبير دون مضغه أو سحقه.',
    dosageRuleBadge: 'جرعة واحدة كل 24 ساعة',
    safetyTag: 'منطقة الأمان الحيوي والتحذيرات',
    safetyTitle: 'موانع الاستعمال والمخاطر الكبرى',
    safetySubtitle: 'لحمايتك التامة، هذه الموانع قطعية ويجب الالتزام بها بدقة متناهية دون تهاون.',
    strictForbiddenTag: 'ممنوع منعاً باتاً',
    strictForbiddenBadge: 'خطر مؤكد',
    warningSignsTag: 'علامات الخطر الحرجة',
    warningSignsBadge: 'أوقف العلاج فوراً',
    emergencyTitle: 'أرقام الطوارئ الطبية السريعة في بلدك',
    emergencySubtitle: 'انقر لتحديد موقعك تلقائياً وعرض زر الاتصال المباشر بالإسعاف في بلدك.',
    detectLocationBtn: 'تحديد رقم الطوارئ لبلدي',
    directChoice: 'أو اختر بلدك مباشرة:',
    callSAMU: 'اتصل بـ',
    changeCountry: 'تغيير البلد',
    faqTag: 'الحياة اليومية والأسئلة الشائعة',
    faqTitle: 'أسئلة تتكرر كثيراً حول هذا الدواء',
    faqSubtitle: 'المس أي حالة لمعرفة التوجيه الطبي الفوري وكيفية التصرف.',
    noticeModalTitle: 'النشرة الطبية الرسمية المعتمدة',
    noticeModalValidated: 'معتمد من وزارة الصحة (AMM)',
    searchNoticePlaceholder: 'ابحث في النشرة (مثال: الجرعة، الكلى، الكبد...)',
    print: 'طباعة النشرة',
    close: 'إغلاق',
    copySummary: 'نسخ ملخص النشرة',
    copied: 'تم النسخ!',
    downloadNotice: 'تحميل النشرة (PDF / ملف)',
    viewOriginalNotice: 'النشرة الرسمية الأصلية (الورقية)',
    listenSectionMechanism: 'استمع لشرح مفعول الدواء',
    listenSectionDosage: 'استمع لشرح مواعيد الجرعات',
    listenSectionSafety: 'استمع لشرح موانع الاستعمال والمخاطر',
    listenSectionFaq: 'استمع لشرح نصائح الحياة اليومية',
    reListen: 'إعادة الاستماع',
    productCard: 'بطاقة الدواء',
    morningLabel: 'الصباح 08:00',
    noonLabel: 'الظهر 12:30',
    nightLabel: 'المساء 20:00 (النوم)',
    tabs: {
      composition: '1. التركيب والمواد الفعالة',
      indications: '2. دواعي الاستعمال العلاجية',
      posologie: '3. الجرعات وطريقة التناول',
      contre_indications: '4. موانع الاستعمال الصارمة',
      effets: '5. الآثار الجانبية والتحذيرات',
    },
    legalFooter: 'معتمد رسمياً من وزارة الصحة ومديرية الأدوية والصيدلة (DMP).',
  },
  fr: {
    back: 'Retour au scanner',
    officialNotice: 'Notice Officielle',
    listen: 'Écouter',
    pause: 'Pause',
    explainSection: 'Expliquer cette section',
    explaining: 'Explication en cours...',
    stopExplain: 'Arrêter le guide',
    audioGuide: 'Guide vocal patient interactif',
    inspection3d: 'Modèle 3D Haute Définition',
    inspection3dSub: 'Inspection 360°',
    turn3dHint: 'Glisser pour tourner à 360°',
    mechanismTag: 'Pharmacocinétique & Efficacité Clinique',
    mechanismTitle: 'Comment votre traitement agit dans le corps',
    mechanismSubtitle: "De l'ingestion jusqu'à l'action continue sur 24 heures : visualisez la réponse biologique étape par étape.",
    scrubberTitle: 'Curseur de cinétique plasmatique dans le temps',
    scrubberSteps: ["0h (Absorption)", "1h (Pic de soulagement)", "24h (Protection complète)"],
    dosageTag: 'Posologie Vivante',
    dosageTitle: 'Le bon geste au bon moment',
    dosageSubtitle: "La régularité est la clé de votre guérison. Touchez une heure pour adapter l'ambiance et vos conseils.",
    dosageRuleTag: "Règle d'Administration Stricte",
    dosageRuleText: "Avaler le comprimé entier avec un grand verre d'eau sans croquer ni mâcher.",
    dosageRuleBadge: '1 prise par 24 heures',
    safetyTag: 'Zone de Vigilance Vitale • Contre-indications Absolues',
    safetyTitle: 'Contre-indications & Risques Majeurs',
    safetySubtitle: "Pour votre sécurité absolue, ces règles d'interdiction sont strictes et doivent être respectées à la lettre.",
    strictForbiddenTag: 'Strictement Interdit',
    strictForbiddenBadge: 'Danger Absolu',
    warningSignsTag: "Signes d'Alerte Majeure",
    warningSignsBadge: 'Arrêt Immédiat',
    emergencyTitle: "Numéro d'Urgence Immédiate : Qui appeler dans votre pays ?",
    emergencySubtitle: "Cliquez pour autoriser la détection et afficher le bouton d'appel direct avec le numéro officiel de secours de votre pays.",
    detectLocationBtn: "Détecter mon numéro d'urgence",
    directChoice: 'Ou choix direct :',
    callSAMU: 'Appeler le',
    changeCountry: 'Changer de pays',
    faqTag: 'Au Quotidien • Guide Pratique',
    faqTitle: 'Questions que vous vous posez souvent',
    faqSubtitle: 'Touchez une situation pour obtenir instantanément la conduite thérapeutique à tenir.',
    noticeModalTitle: 'Notice Thérapeutique Officielle',
    noticeModalValidated: 'Validé AMM',
    searchNoticePlaceholder: 'Rechercher dans la notice (ex: dose, rein, foie...)',
    print: 'Imprimer',
    close: 'Fermer',
    copySummary: 'Copier le résumé',
    copied: 'Copié !',
    downloadNotice: 'Télécharger la notice (Document)',
    viewOriginalNotice: 'Notice Officielle Intégrale (Format Papier)',
    listenSectionMechanism: "Écouter l'explication du mécanisme",
    listenSectionDosage: "Écouter l'explication des prises",
    listenSectionSafety: "Écouter l'explication des risques",
    listenSectionFaq: 'Écouter les conseils du quotidien',
    reListen: 'Réécouter',
    productCard: 'Fiche Produit',
    morningLabel: 'Matin 08:00',
    noonLabel: 'Midi 12:30',
    nightLabel: 'Soir 20:00 (Nuit)',
    tabs: {
      composition: '1. Formule & Composition Moléculaire',
      indications: '2. Indications Thérapeutiques Validées (AMM)',
      posologie: "3. Posologie & Règles d'Administration",
      contre_indications: '4. Contre-Indications & Dangers Majeurs',
      effets: '5. Effets Indésirables & Triage de Vigilance',
    },
    legalFooter: "Validé selon l'Autorisation de Mise sur le Marché (AMM) délivrée par le Ministère de la Santé • DMP Maroc.",
  },
  en: {
    back: 'Back to Scanner',
    officialNotice: 'Official Leaflet',
    listen: 'Listen',
    pause: 'Pause',
    explainSection: 'Explain this section',
    explaining: 'Explaining...',
    stopExplain: 'Stop explanation',
    audioGuide: 'Interactive Voice Companion',
    inspection3d: 'High-Definition 3D Model',
    inspection3dSub: '360° Inspection',
    turn3dHint: 'Drag to rotate 360°',
    mechanismTag: 'Pharmacokinetics & Clinical Action',
    mechanismTitle: 'How your medicine acts inside the body',
    mechanismSubtitle: 'From intake to continuous 24-hour protection: follow the biological timeline step by step.',
    scrubberTitle: 'Plasma kinetic scrubber over time',
    scrubberSteps: ['0 min (Absorption)', '1 hour (Peak relief)', '24 hours (Full protection)'],
    dosageTag: 'Living Daily Schedule',
    dosageTitle: 'The right habit at the right time',
    dosageSubtitle: 'Consistency is essential for your recovery. Tap any time slot to see targeted advice.',
    dosageRuleTag: 'Strict Administration Rule',
    dosageRuleText: 'Swallow whole with a full glass of water. Never crush, chew, or break.',
    dosageRuleBadge: '1 intake per 24 hours',
    safetyTag: 'Vital Safety Shield • Absolute Warnings',
    safetyTitle: 'Contraindications & Critical Risks',
    safetySubtitle: 'For your absolute safety, these warning rules are mandatory and must be strictly respected.',
    strictForbiddenTag: 'Strictly Forbidden',
    strictForbiddenBadge: 'Absolute Danger',
    warningSignsTag: 'Major Alert Symptoms',
    warningSignsBadge: 'Stop Treatment Immediately',
    emergencyTitle: 'Immediate Emergency Number: Who to call in your country?',
    emergencySubtitle: 'Click to detect your location and show the direct emergency call button for your country.',
    detectLocationBtn: 'Detect my emergency number',
    directChoice: 'Or direct country selection:',
    callSAMU: 'Call',
    changeCountry: 'Change country',
    faqTag: 'Daily Living • Practical Guide',
    faqTitle: 'Frequently Asked Patient Questions',
    faqSubtitle: 'Tap any lifestyle situation to get instant verified medical guidance.',
    noticeModalTitle: 'Official Medical Package Leaflet',
    noticeModalValidated: 'Validated AMM',
    searchNoticePlaceholder: 'Search in leaflet (e.g. dose, kidney, liver...)',
    print: 'Print',
    close: 'Close',
    copySummary: 'Copy summary',
    copied: 'Copied!',
    downloadNotice: 'Download Official Leaflet',
    viewOriginalNotice: 'Original Package Leaflet (Paper Sheet)',
    listenSectionMechanism: 'Listen to mechanism explanation',
    listenSectionDosage: 'Listen to dosage schedule',
    listenSectionSafety: 'Listen to safety warnings',
    listenSectionFaq: 'Listen to lifestyle advice',
    reListen: 'Listen again',
    productCard: 'Product Sheet',
    morningLabel: 'Morning 08:00',
    noonLabel: 'Noon 12:30',
    nightLabel: 'Evening 20:00 (Night)',
    tabs: {
      composition: '1. Formula & Molecular Composition',
      indications: '2. Approved Therapeutic Indications (AMM)',
      posologie: '3. Dosage & Administration Rules',
      contre_indications: '4. Contraindications & Major Hazards',
      effets: '5. Adverse Effects & Safety Triage',
    },
    legalFooter: 'Officially validated by the Ministry of Health and DMP regulatory authorities.',
  },
};

// 100% Comprehensive Translations for all medications across languages
export const LOCALIZED_MEDICATIONS: Record<string, Record<SupportedLanguage, LocalizedMedicationData>> = {
  'magfil-plus': {
    darija: {
      id: 'magfil-plus',
      nom_commercial: 'ماجفيل بلس (MAGFIL Plus)',
      dosage: 'ماغنيزيوم 375 مغ + فيتامين ب6 2 مغ + فيتامين ب2 1,4 مغ',
      dosage_badge: '375 مغ • فيتامينات ب6 وب2',
      forme: 'حبات فوارة',
      classe: 'مكمل غذائي معتمد (طاقة وتوازن بدني وعصبي)',
      description: 'تركيبة فعالة كتجمع الماغنيزيوم مع فيتامين ب6 وب2 باش تقضي على العيا البدني، تهدن الأعصاب وتسرح العضلات من التشنج.',
      galenicRule: 'ذوب الحبة كاملة ف كاس كبير د الما وشربها مباشرة، ما تسرطهاش هكاك وما تمضغهاش.',
      introSpeech: 'سلام عليكم ! هذا دوا ماجفيل بلس (MAGFIL Plus). هو مكمل غذائي معتمد بالماغنيزيوم وفيتامينات ب، مصاوب خصيصا باش يحيد عليك العيا والتعب، يهدن ليك الأعصاب ويعطيك الحيوية والطاقة طيلة اليوم. هبط ف الصفحة باش تشوف طريقة الاستعمال وكل الاحتياطات. وف كل جزء بغيتي تفهمو، ورك على زر الشرح الصوتي.',
      benefits: [
        { title: 'ضد العيا والتعب', desc: 'ماغنيزيوم 100% من الاحتياج اليومي', icon: 'zap' },
        { title: 'راحة وتوازن الأعصاب', desc: 'فيتامين ب6 وب2 مهدئ', icon: 'activity' },
        { title: 'امتصاص سريع فوار', desc: 'مذاق الليمون بلا سكر', icon: 'sparkles' },
      ],
      composition: {
        substance_active: 'ماغنيزيوم بحري 375 مغ (100% تغطية يومية) + فيتامين ب6 2 مغ + فيتامين ب2 1,4 مغ',
        excipients: ['حمض الستريك منظم الحموضة', 'بيكربونات الصوديوم', 'محلي سوربيتول وسكرين', 'نكهة الليمون الطبيعية', 'تلك وسيليكا', 'ريبوفلافين طبيعي'],
        excipient_effet_notoire: 'فيه سوربيتول (رد بالك يلا عندك حساسية من السكريات الكحولية)',
      },
      indications: [
        'العيا والإرهاق البدني والذهني المستمر.',
        'الستريس والتوتر العصبي والتشنجات العضلية (الكرومب).',
        'فترة الامتحانات والمجهود الفكري القوي.',
        'مرحلة النمو عند المراهقين والنشاط الرياضي.',
      ],
      posologie: {
        mode_administration: 'شرب ف كاس د الما. حبة وحدة فوارة ف النهار كتذوب ف كاس د الما كبير.',
        doses: [
          { pathologie: 'البالغين والمراهقين (فوق 12 عام)', dose: 'حبة وحدة فوارة ف النهار مع الصباح ف كاس ما كبير.' },
          { pathologie: 'الأطفال الصغار (حسب استشارة الطبيب)', dose: 'نصف حبة فوارة ف كاس د الما ف اليوم.' },
        ],
        oubli: 'يلا نسيتي الحبة، خدها فاش تفكرها ف نفس النهار، وممنوع تاخد جوج حبات ف دقة وحدة.',
        surdosage: 'إلا خديتي بزاف د الحبات يقدر يدير ليك جريان الكرش (إسهال خفيف) وشرب الما مزيان.',
      },
      contre_indications: [
        'حساسية مسبقة لأي مكون من مكونات هاد المكمل.',
        'مرض القصور الكلوي الشديد (الكلاوي عيانين بزاف، خاص استشارة الطبيب حيت الماغنيزيوم كيتصفى ف الكلاوي).',
      ],
      mises_en_garde: [
        'هذا مكمل غذائي وما كيعوضش الماكلة المتوازنة ونمط الحياة الصحي.',
        'احترم المقدار المحدد (حبة ف اليوم) وما تفوتوش باش ما يديرش ليك الإسهال.',
        'سد القرعة مزيان بعد كل استعمال وخليها بعيدة على الرطوبة وسخونية الشمس.',
      ],
      effets_indesirables: {
        urgents: ['حكة شديدة أو طفح جلدي يلا كانت حساسية نادرة من أحد المكونات.'],
        frequents: ['جريان الكرش خفيف (إسهال) أو غازات يلا خديتي جرعة زايدة على القياس.'],
      },
      conditions_conservation: 'خليه ف بلاصة نقية، ناشفة وباردة ما تفوتش 25 درجة، وسد الأنبوب مزيان بعد كل استعمال.',
      statut_delivrance: 'متوفر ف الصيدليات بدون وصفة طبية (Complément Alimentaire Certifié ONSSA/DMP).',
      phases: [
        {
          num: '01',
          time: '0 – 10 دقائق',
          badge: 'ذوبان فوار سريع',
          title: 'ذوبان كامل ف كاس الما',
          desc: 'الحبة كترون ف الما وتعطي محلول متجانس بنكهة الليمون، كيسهل شريبو وما كيتقالش على المعدة.',
          advice: 'ذوب الحبة كاملة حتى تصفى ف الما.',
          metric: 'ذوبان 100%',
        },
        {
          num: '02',
          time: 'ساعة واحدة',
          badge: 'امتصاص معوي عالي',
          title: 'دخول الماغنيزيوم والفيتامينات للدم',
          desc: 'الجهاز الهضمي كيمتص الماغنيزيوم بسرعة بفضل وجود فيتامين ب6 لي كيدخلو لوسط الخلايا العضلية والعصبية.',
          advice: 'كيحس المريض بالراحة ونقص التشنج.',
          metric: 'امتصاص سريع',
        },
        {
          num: '03',
          time: 'طيلة النهار (24 ساعة)',
          badge: 'طاقة مستمرة',
          title: 'استرجاع التوازن العضلي والعصبي',
          desc: 'تغطية كاملة لاحتياج الذات من الماغنيزيوم بنسبة 100% كتحميك من الفشلة والعيا وكتهدن الأعصاب.',
          advice: 'الانتظام كل صباح هو سر استرجاع القوة.',
          metric: 'تغطية 100% AJR',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'الصباح',
          time: '08:00',
          badge: 'الوقت الأفضل',
          advice: 'شربها مع الفطور ف الصباح ف كاس كبير د الما باش تعطيك الطاقة للنهار كلو.',
          note: 'مع الصباح بكري مع الفطور وكاس ما كبير.',
        },
        midi: {
          title: 'وسط النهار',
          time: '12:30',
          badge: 'إلا نسيتي الصباح',
          advice: 'تقدر تاخدها مع الغدا يلا نسيتيها ف الصباح، وما تاخدهاش معطلة بزاف ف الليل باش ما تنشطكش.',
          note: 'مع الغدا إلى ما خديتيهاش ف الصباح.',
        },
        soir: {
          title: 'العشية / الليل',
          time: '20:00',
          badge: 'لارتخاء العضلات',
          advice: 'إلا عندك تشنجات عضلية ف النعاس (الكرومب)، تقدر تاخدها ف العشية باش ترخي العضلات.',
          note: 'كيعاون على راحة العضلات وتفادي الكرومب.',
        },
      },
      faq: {
        car: {
          chip: 'السياقة والصوغان',
          title: 'السياقة والصوغان مسموحين عادي',
          answer: 'ماجفيل بلس ما كيدير لا نعاس ولا دوخة. تقدر تسوݣ الطوموبيل والموطور وتخدم عادي وبكل تركيز.',
        },
        drink: {
          chip: 'المشروبات',
          title: 'ذوبو ف الما العادي النقي',
          answer: 'ذوب الحبة ف كاس د الما العادي. تفادى المونادا الغازية باش ما تبدلش امتصاص الفيتامينات.',
        },
        paracetamol: {
          chip: 'دوليبران (باراسيتامول)',
          title: 'متوافق تماما مع دوليبران',
          answer: 'تقدر تاخد دوليبران ولا باراسيتامول مع ماجفيل بلس يلا ضرك راسك، ما كاين حتى شي تفاعل خايب.',
        },
        pregnancy: {
          chip: 'الحمالة والرضاعة',
          title: 'استشارة الطبيب ف فترة الحمالة',
          answer: 'الماغنيزيوم وفيتامين ب كيتعطاو بزاف للحوامل، ولكن ضروري تاخدي موافقة الطبيب ديالك باش يحدد ليك الجرعة المناسبة.',
        },
      },
      sectionExplanations: {
        hero: 'ماجفيل بلس هو تركيبة مقوية ومكملة كتجمع الماغنيزيوم البحري المركز مع فيتامين ب6 وب2. هاد التركيبة مصاوبة خصيصا للناس لي كيحسو بالسخفة، عيا العضلات، الكرومب، والستريس ديال الخدمة والقراية. ميزتو الكبيرة أنه كيذوب ف الما بسرعة وما كيضرش ف المعدة.',
        mechanism: 'كيفاش كيخدم ف ذاتك : فاش كتشرب الحبة الفوارة مذوبة، الماغنيزيوم كيمشي مباشرة للأمعاء بلا ما يعطل الهضم. ف ظرف ساعة وحدة، فيتامين ب6 كيعاون الماغنيزيوم يدخل ديريكت لداخل الخلايا العصبية والألياف العضلية باش يرخيها ويحيد التشنج، ومفعولو كيبقى شاد نهار كامل.',
        dosage: 'طريقة الاستعمال الصحيحة : أفضل وقت هو الصباح مع الفطور. جيب كاس كبير د الما، حط فيه حبة وحدة، خليها تذوب كاملة حتى يصفى الما وشربو. حبة وحدة ف النهار كافية 100 في المية وما تزيدش عليها باش ما يديرش ليك الجريان.',
        safety: 'احتياطات السلامة : ماجفيل بلس أمين بزاف وماشي دوا كيماوي خطير، ولكن ممنوع على الناس لي عندهم قصور كلوي حاد حيت الكلاوي هما لي كيخرجو الماغنيزيوم الزايد. وإلا حسيتي ب كرشك جرات، عرف راك خديتي جرعة زايدة ونقص منها.',
        faq: 'ف الحياة اليومية : تقدر تسوݣ عادي، تسافر وتمارس الرياضة. شربو ديما مع الما، وتقدر تخلطو مع دوليبران إلى ضرك راسك. الحوامل يطلبو رأي الطبيب باش يقاد ليهم الجرعة.',
        notice: 'النشرة الرسمية لماجفيل بلس كتأكد تسجيلو واعتمادو ف وزارة الصحة كمنتوج مطابق للمعايير الصحية. فيه 375 ميليغرام ماغنيزيوم يعني التغطية الكاملة للنهار، خالي من السكر ومناسب حتى لأصحاب السكري.',
      },
    },
    ar: {
      id: 'magfil-plus',
      nom_commercial: 'ماغفيل بلس (MAGFIL Plus)',
      dosage: 'مغنيزيوم 375 مغ + فيتامين ب6 2 مغ + فيتامين ب2 1,4 مغ',
      dosage_badge: '375 مغ • فيتامينات ب6 وب2',
      forme: 'أقراص فوّارة',
      classe: 'مكمل غذائي معتمد (طاقة وتوازن بدني وعصبي)',
      description: 'تركيبة تآزرية فعالة تجمع بين المغنيزيوم البحري وفيتامينات ب6 وب2 للقضاء على الإجهاد البدني، تهدئة الجهاز العصبي، والتخلص من التشنجات العضلية.',
      galenicRule: 'أذب القرص الفوّار تماماً في كأس ماء كبير واشربه فوراً، لا تبتلعه هكذا ولا تمضغه.',
      introSpeech: 'مرحباً بك! هذا دواء ماغفيل بلس (MAGFIL Plus)، مكمل غذائي معتمد بالمغنيسيوم وفيتامينات ب، مصمم خصيصاً للقضاء على التعب والإرهاق، وتسكين التشنجات العضلية، واستعادة الحيوية والنشاط الذهني والبدني. تصفح الصفحة لمعرفة طريقة الاستخدام والاحتياطات، ويمكنك النقر على زر الشرح الصوتي في أي قسم للاستماع إلى إرشادات تفصيلية.',
      benefits: [
        { title: 'مقاومة التعب والإرهاق', desc: 'مغنيزيوم يغطي 100% من الاحتياج اليومي', icon: 'zap' },
        { title: 'توازن الجهاز العصبي', desc: 'فيتامين ب6 وب2 لدعم الأعصاب', icon: 'activity' },
        { title: 'امتصاص فوّار سريع', desc: 'بنكهة الليمون المنعشة وخالٍ من السكر', icon: 'sparkles' },
      ],
      composition: {
        substance_active: 'مغنيزيوم بحري 375 مغ (100% من القيمة اليومية) + فيتامين ب6 2 مغ + فيتامين ب2 1,4 مغ',
        excipients: ['حمض الستريك المنظم للحموضة', 'بيكربونات الصوديوم', 'المحليات: سوربيتول وسكارين', 'نكهة الليمون الطبيعية', 'تلك وسيليكا غروية', 'ريبوفلافين طبيعي'],
        excipient_effet_notoire: 'يحتوي على السوربيتول (تنبيه لمرضى عدم تحمل السكريات الكحولية)',
      },
      indications: [
        'الإرهاق والتعب البدني والذهني المستمر.',
        'التوتر العصبي والشد العضلي وتشنجات الساقين (الكرامب).',
        'فترات الامتحانات والمجهود الفكري المكثف.',
        'مراحل النمو لدى المراهقين وممارسي الرياضة.',
      ],
      posologie: {
        mode_administration: 'عن طريق الفم بعد الإذابة في كأس ماء. قرص واحد فوّار يومياً.',
        doses: [
          { pathologie: 'البالغون والمراهقون (فوق 12 سنة)', dose: 'قرص واحد فوّار يومياً في الصباح مع كأس ماء كبير.' },
          { pathologie: 'الأطفال الصغار (وفق استشارة الطبيب)', dose: 'نصف قرص فوّار يومياً مذاباً في كأس ماء.' },
        ],
        oubli: 'إذا نسيت الجرعة، تناولها فور تذكرها خلال نفس اليوم، ولا تضاعف الجرعة لتعويض ما فاتك.',
        surdosage: 'تناول جرعات مفرطة قد يؤدي إلى تأثير ملين مؤقت (إسهال خفيف)، احرص على شرب الماء بكثرة.',
      },
      contre_indications: [
        'فرط الحساسية أو الحساسية لأي من مكونات المستحضر.',
        'القصور الكلوي الشديد (لأن المغنيزيوم يطرح أساساً عبر الكلى).',
      ],
      mises_en_garde: [
        'المكمل الغذائي لا يغني عن نظام غذائي متوازن ونمط حياة صحي وسليم.',
        'يجب الالتزام بالجرعة المقررة (قرص واحد يومياً) وعدم تجاوزها.',
        'أغلق الأنبوب بإحكام بعد كل استخدام واحفظه بعيداً عن الرطوبة.',
      ],
      effets_indesirables: {
        urgents: ['طفح جلدي أو حكة شديدة في حالات نادرة جداً نتيجة حساسية لأحد المكونات.'],
        frequents: ['اضطراب معوي خفيف أو إسهال في حالة تناول جرعات زائدة عن الحد الموصى به.'],
      },
      conditions_conservation: 'يحفظ في مكان جاف وبارد تحت 25 درجة مئوية، مع إحكام إغلاق الأنبوب جيداً بعد الاستخدام.',
      statut_delivrance: 'متوفر في الصيدليات بدون وصفة طبية (مكمل غذائي مسجل ومعتمد).',
      phases: [
        {
          num: '01',
          time: '0 – 10 دقائق',
          badge: 'ذوبان فوّار فوري',
          title: 'الذوبان الكامل في كأس الماء',
          desc: 'يذوب القرص بسرعة في الماء ليعطي محلولاً متجانساً ومنعشاً بنكهة الليمون، لطيف على المعدة.',
          advice: 'انتظر حتى يذوب القرص تماماً قبل الشرب.',
          metric: 'انحلال 100%',
        },
        {
          num: '02',
          time: 'ساعة واحدة',
          badge: 'امتصاص خلوي عالي',
          title: 'وصول المغنيزيوم والفيتامينات إلى الدم',
          desc: 'يمتص الجهاز الهضمي العناصر بسرعة بمساعدة فيتامين ب6 الذي يسهل إدخال المغنيزيوم إلى داخل الخلايا العضلية والعصبية.',
          advice: 'يبدأ الشعور بالارتياح وتراجع الشد العضلي.',
          metric: 'امتصاص سريع',
        },
        {
          num: '03',
          time: '24 ساعة متواصلة',
          badge: 'طاقة وتوازن مستمر',
          title: 'استعادة النشاط العضلي والعصبي الكامل',
          desc: 'تغطية متكاملة بنسبة 100% للاحتياج اليومي من المغنيزيوم تحميك من نوبات الخمول والإرهاق طوال اليوم.',
          advice: 'الانتظام الصباحي هو سر المحافظة على الحيوية.',
          metric: 'تغطية 100% AJR',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'الصباح',
          time: '08:00',
          badge: 'التوقيت المثالي',
          advice: 'تناوله صباحاً مع وجبة الإفطار في كأس ماء كبير ليمدك بالنشاط والحيوية طوال اليوم.',
          note: 'في الصباح الباكر مع كأس ماء كبير.',
        },
        midi: {
          title: 'منتصف النهار',
          time: '12:30',
          badge: 'في حال النسيان',
          advice: 'يمكن تناوله مع وجبة الغداء إذا نسيته صباحاً، وتجنب تناوله في وقت متأخر جداً لتفادي النشاط الزائد.',
          note: 'مع الغداء إن لم يتم تناوله صباحاً.',
        },
        soir: {
          title: 'المساء',
          time: '20:00',
          badge: 'لاسترخاء العضلات',
          advice: 'إذا كنت تعاني من تشنجات ليلية في الساقين، يمكن تناوله في المساء لتهدئة الألياف العضلية.',
          note: 'يساعد على تهدئة العضلات وتجنب التشنج الليلي.',
        },
      },
      faq: {
        car: {
          chip: 'القيادة والتركيز',
          title: 'القيادة آمنة تماماً',
          answer: 'ماغفيل بلس لا يسبب أي نعاس أو دوخة. يمكنك قيادة السيارة وممارسة أعمالك اليومية بكامل اليقظة والتركيز.',
        },
        drink: {
          chip: 'المشروبات المرافقة',
          title: 'أذبه في الماء النقي فقط',
          answer: 'أذب القرص في ماء نقي عادي. تجنب المشروبات الغازية أو العصائر الشديدة الحموضة لضمان امتصاص مثالي للفيتامينات.',
        },
        paracetamol: {
          chip: 'الباراسيتامول (دوليبران)',
          title: 'متوافق تماماً مع الباراسيتامول',
          answer: 'يمكنك تناول الباراسيتامول أو دوليبران عند الحاجة لعلاج الصداع أو الألم، ولا يوجد أي تفاعل دوائي سلبي.',
        },
        pregnancy: {
          chip: 'الحمل والرضاعة',
          title: 'استشارة الطبيب أثناء الحمل',
          answer: 'المغنيزيوم وفيتامين ب مفيدان جداً في فترات الحمل، ولكن يجب استشارة الطبيب لتحديد الجرعة المناسبة لحالتك الخاصة.',
        },
      },
      sectionExplanations: {
        hero: 'دواء ماغفيل بلس هو تركيبة غذائية علاجية متطورة تجمع بين المغنيزيوم البحري وفيتاميني ب6 وب2. يتميز بقدرته الفائقة على تزويد الجسم بـ 100% من احتياجه اليومي لتهدئة التوتر العصبي وتسكين آلام العضلات ومنحك النشاط الذهني والبدني طوال النهار.',
        mechanism: 'آلية العمل الحيوية: عند ذوبان القرص في الماء، ينتقل المحلول إلى الأمعاء في دقائق معدودة دون إرهاق المعدة. خلال ساعة واحدة، يقوم فيتامين ب6 بتسريع نفاذ المغنيزيوم إلى الخلايا العصبية والعضلية، مما يمنحك راحة متواصلة وتوازناً يدوم 24 ساعة.',
        dosage: 'إرشادات الاستعمال الصحيحة: التوقيت الموصى به هو صباحاً مع وجبة الإفطار. ضع قرصاً واحداً في كأس ماء كبير، ودعه يذوب كلياً ثم اشربه. لا تتجاوز قرصاً واحداً في اليوم حفاظاً على راحة جهازك الهضمي.',
        safety: 'احتياطات الأمان والتحذيرات: ماغفيل بلس مكمل آمن ومجرب، لكنه ممنوع قطعياً على من يعانون من قصور كلوي شديد، نظراً لأن الكلى هي المسؤولة عن تصريف الفائض من المغنيزيوم. احرص على تناول جرعتك بانتظام دون إفراط.',
        faq: 'في الحياة اليومية: القيادة وممارسة الرياضة والعمل آمنة تماماً. اشربه دائماً مع الماء العادي، ويمكنك استخدام الباراسيتامول عند الصداع بأمان. للمرأة الحامل، ننصح بأخذ توجيه الطبيب المتابع.',
        notice: 'النشرة الرسمية لماغفيل بلس معتمدة من مديرية الأدوية والصيدلة بالمغرب، وخالية من السكر والجلوتين ومناسبة لمرضى السكري والرياضيين والطلاب في فترات الضغط والامتحانات.',
      },
    },
    fr: {
      id: 'magfil-plus',
      nom_commercial: 'MAGFIL Plus',
      dosage: 'Magnésium 375 mg + Vitamine B6 2 mg + Vitamine B2 1,4 mg',
      dosage_badge: '375 mg • Vitamines B6 & B2',
      forme: 'Comprimés effervescents',
      classe: 'Complément Alimentaire Certifié (Détente, Énergie & Équilibre)',
      description: 'La synergie active de Magnésium marin et Vitamines B pour effacer la fatigue physique, apaiser le système nerveux et libérer les tensions musculaires.',
      galenicRule: "Dissoudre complètement dans un grand verre d'eau avant d'avaler. Ne jamais croquer.",
      introSpeech: "Bonjour ! Voici MAGFIL Plus, un complément alimentaire certifié associant magnésium marin et vitamines B. Il est spécialement formulé pour soulager la fatigue, apaiser le stress, détendre les muscles et restaurer votre vitalité tout au long de la journée. Faites défiler pour explorer son mode d'action et ses conseils d'utilisation. À chaque section, vous pouvez cliquer sur le bouton d'explication vocale.",
      benefits: [
        { title: 'Anti-Fatigue & Énergie', desc: 'Magnésium 100% des apports journaliers recommandés', icon: 'zap' },
        { title: 'Équilibre Nerveux & Détente', desc: 'Synergie active Vitamines B6 & B2', icon: 'activity' },
        { title: 'Assimilation Rapide', desc: 'Effervescent au goût citron sans sucre', icon: 'sparkles' },
      ],
      composition: {
        substance_active: 'Magnésium marin 375 mg (100% AJR) + Vitamine B6 2 mg + Vitamine B2 1,4 mg',
        excipients: ['Acide citrique (régulateur acidité)', 'Bicarbonate de sodium', 'Sorbitol et Saccharine (édulcorants)', 'Arôme naturel Citron', 'Talc et Silice colloïdale', 'Riboflavine naturelle'],
        excipient_effet_notoire: 'Contient du sorbitol (attention en cas de sensibilité aux polyols)',
      },
      indications: [
        'Fatigue physique, manque d’énergie et surmenage intellectuel.',
        'Stress, nervosité et tensions musculaires (crampes).',
        'Périodes d’examens et activité sportive intense.',
        'Croissance chez l’enfant et l’adolescent.',
      ],
      posologie: {
        mode_administration: "Voie orale. 1 comprimé effervescent par jour dissous dans un grand verre d'eau.",
        doses: [
          { pathologie: 'Adultes et adolescents dès 12 ans', dose: "1 comprimé effervescent par jour le matin avec un grand verre d'eau." },
          { pathologie: 'Enfants (selon avis médical)', dose: "1/2 comprimé effervescent par jour dilué dans un verre d'eau." },
        ],
        oubli: "Prenez votre comprimé dès que vous y pensez dans la journée. Ne doublez jamais la dose suivante.",
        surdosage: "Une consommation excessive peut provoquer des effets laxatifs légers et temporaires. Bien s'hydrater.",
      },
      contre_indications: [
        'Hypersensibilité ou allergie connue à l’un des composants.',
        'Insuffisance rénale sévère (le magnésium étant éliminé par voie rénale).',
      ],
      mises_en_garde: [
        'Ne remplace pas une alimentation variée et équilibrée ni un mode de vie sain.',
        'Respecter strictement la dose conseillée (1 comprimé par jour).',
        'Bien refermer le tube après usage et conserver à l’abri de l’humidité.',
      ],
      effets_indesirables: {
        urgents: ['Éruption cutanée ou démangeaisons intenses en cas d’allergie rare à un excipient.'],
        frequents: ['Légers ballonnements ou selles liquides en cas de dose excessive.'],
      },
      conditions_conservation: 'Conserver dans un endroit frais et sec à une température ne dépassant pas 25°C. Bien refermer le tube.',
      statut_delivrance: 'Disponible en pharmacie sans ordonnance (Certifié ONSSA / Ministère de la Santé).',
      phases: [
        {
          num: '01',
          time: '0 – 10 minutes',
          badge: 'Dispersion Rapide',
          title: "Dissolution totale dans l'eau",
          desc: "Le comprimé s'effervescibilise instantanément pour offrir une solution aromatisée citron facile et douce à boire.",
          advice: "Attendre la dissolution complète avant d'avaler.",
          metric: 'Dissolution 100%',
        },
        {
          num: '02',
          time: 'T + 1 heure',
          badge: 'Absorption Cellulaire',
          title: 'Pénétration sanguine du magnésium',
          desc: 'La vitamine B6 accélère le passage du magnésium dans les cellules nerveuses et musculaires pour stopper la fatigue.',
          advice: 'Sensation de relâchement et baisse des tensions.',
          metric: 'Absorption rapide',
        },
        {
          num: '03',
          time: '24 Heures Continues',
          badge: 'Équilibre Durable',
          title: 'Protection et vitalité sur 24h',
          desc: 'Une couverture complète des besoins quotidiens en magnésium (100% AJR) pour une énergie stable jour et nuit.',
          advice: 'La prise quotidienne régulière assure l’effet optimal.',
          metric: 'Stabilité 100% AJR',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'Matin',
          time: '08:00',
          badge: 'Moment Recommandé',
          advice: "Au petit-déjeuner avec un grand verre d'eau plate pour lancer la journée en pleine vitalité.",
          note: "Avec un grand verre d'eau au réveil.",
        },
        midi: {
          title: 'Midi',
          time: '12:30',
          badge: 'En cas d’oubli',
          advice: 'Au cours du déjeuner si vous avez manqué la prise matinale.',
          note: 'Pendant le déjeuner si oublié le matin.',
        },
        soir: {
          title: 'Soir',
          time: '20:00',
          badge: 'Détente Nocturne',
          advice: 'En cas de crampes nocturnes, peut être pris au dîner pour détendre les muscles avant le sommeil.',
          note: 'Détend les fibres musculaires pour la nuit.',
        },
      },
      faq: {
        car: {
          chip: 'Conduire',
          title: 'Conduite de véhicule autorisée',
          answer: 'MAGFIL Plus n’entraîne pas de baisse de vigilance ni de somnolence. Vous pouvez conduire et travailler normalement.',
        },
        drink: {
          chip: 'Boissons',
          title: "Dissoudre dans de l'eau plate",
          answer: "À dissoudre dans de l'eau pure. Éviter les sodas très acides au moment de la prise.",
        },
        paracetamol: {
          chip: 'Doliprane',
          title: 'Compatible avec le paracétamol',
          answer: 'Vous pouvez associer du paracétamol ou Doliprane sans aucun risque d’interaction médicamenteuse.',
        },
        pregnancy: {
          chip: 'Grossesse',
          title: 'Avis médical conseillé',
          answer: 'Le magnésium et les vitamines B sont couramment utilisés pendant la grossesse, mais demandez toujours confirmation à votre médecin.',
        },
      },
      sectionExplanations: {
        hero: "MAGFIL Plus est une formule synergique associant du magnésium marin hautement assimilable et les vitamines B6 et B2. Conçu pour recharger l'organisme, il neutralise la fatigue physique et nerveuse tout en soulageant les crampes musculaires.",
        mechanism: "Après dissolution, les ions magnésium sont immédiatement biodisponibles dans l'intestin. Grâce à la vitamine B6 qui sert de transporteur intracellulaire, les cellules musculaires et nerveuses absorbent le magnésium en moins d'une heure pour une couverture de 24 heures.",
        dosage: "Prenez 1 comprimé effervescent par jour, de préférence le matin avec le petit-déjeuner, dissous dans un grand verre d'eau. Ne dépassez pas un comprimé par jour pour préserver votre confort intestinal.",
        safety: "Bien qu'il s'agisse d'un complément alimentaire sûr, MAGFIL Plus est formellement contre-indiqué en cas d'insuffisance rénale sévère, le rein étant l'organe exclusif d'élimination du magnésium.",
        faq: "Ce produit ne perturbe en rien la conduite ni les activités sportives. Vous pouvez le prendre avec un traitement antidouleur comme le Doliprane. En cas de grossesse, demandez l'avis de votre médecin.",
        notice: "La notice officielle atteste de l'agrément ministériel et de la pureté du magnésium marin utilisé. Formulé sans sucre, il convient parfaitement aux diabétiques et aux régimes contrôlés.",
      },
    },
    en: {
      id: 'magfil-plus',
      nom_commercial: 'MAGFIL Plus',
      dosage: 'Magnesium 375 mg + Vitamin B6 2 mg + Vitamin B2 1.4 mg',
      dosage_badge: '375 mg • Vitamins B6 & B2',
      forme: 'Effervescent Tablets',
      classe: 'Certified Dietary Supplement (Energy, Relaxation & Balance)',
      description: 'Synergistic formulation of marine magnesium and B-complex vitamins to relieve physical exhaustion, calm the nervous system, and soothe muscle tension.',
      galenicRule: 'Dissolve completely in a full glass of water before swallowing. Never chew or swallow whole.',
      introSpeech: 'Hello! This is MAGFIL Plus, a certified dietary supplement combining marine magnesium and B-complex vitamins. It is formulated to fight fatigue, relieve stress, soothe muscle cramps, and restore daily energy. Scroll down to review dosage instructions and safety guidelines, and tap the voice explanation button in any section for spoken doctor guidance.',
      benefits: [
        { title: 'Anti-Fatigue & Energy', desc: 'Covers 100% of Recommended Daily Allowance (RDA)', icon: 'zap' },
        { title: 'Nervous System Balance', desc: 'Synergistic Vitamins B6 & B2', icon: 'activity' },
        { title: 'Fast Effervescent Action', desc: 'Refreshing lemon flavor, sugar-free', icon: 'sparkles' },
      ],
      composition: {
        substance_active: 'Marine Magnesium 375 mg (100% RDA) + Vitamin B6 2 mg + Vitamin B2 1.4 mg',
        excipients: ['Citric acid', 'Sodium bicarbonate', 'Sorbitol & Saccharin', 'Natural lemon flavor', 'Talc & Colloidal silica', 'Riboflavin'],
        excipient_effet_notoire: 'Contains sorbitol (caution in patients sensitive to polyols)',
      },
      indications: [
        'Chronic physical fatigue and mental burnout.',
        'Stress, irritability, and muscle cramps.',
        'Intense study sessions or high-demand athletic training.',
        'Growth periods in children and adolescents.',
      ],
      posologie: {
        mode_administration: 'Oral use. 1 effervescent tablet daily dissolved in a large glass of water.',
        doses: [
          { pathologie: 'Adults and adolescents over 12', dose: '1 effervescent tablet per day in the morning with a glass of water.' },
          { pathologie: 'Children (upon medical advice)', dose: '1/2 effervescent tablet per day in water.' },
        ],
        oubli: 'Take it as soon as you remember during the same day. Never take a double dose to make up for a missed tablet.',
        surdosage: 'Excessive intake may cause temporary mild laxative effects. Ensure plenty of hydration.',
      },
      contre_indications: [
        'Known hypersensitivity to any ingredient.',
        'Severe renal impairment (kidney failure, as magnesium is cleared renally).',
      ],
      mises_en_garde: [
        'Does not replace a varied, balanced diet and a healthy lifestyle.',
        'Do not exceed the recommended dose of 1 tablet per day.',
        'Keep tightly closed in a dry place away from heat and moisture.',
      ],
      effets_indesirables: {
        urgents: ['Skin rash or intense itching in rare hypersensitivity reactions.'],
        frequents: ['Mild digestive looseness or bloating if taken in excess.'],
      },
      conditions_conservation: 'Store below 25°C in a dry place. Keep tube tightly closed after use.',
      statut_delivrance: 'Available over-the-counter without prescription (Certified dietary supplement).',
      phases: [
        {
          num: '01',
          time: '0 – 10 minutes',
          badge: 'Fast Dissolution',
          title: 'Total Dissolution in Water',
          desc: 'The tablet quickly fizzes to produce a smooth, pleasant lemon-flavored beverage that is gentle on the stomach.',
          advice: 'Wait until fully dissolved before drinking.',
          metric: '100% dissolution',
        },
        {
          num: '02',
          time: '1 Hour',
          badge: 'Cellular Uptake',
          title: 'Bloodstream Absorption',
          desc: 'Vitamin B6 accelerates intracellular transport of magnesium into nerve and muscle fibers, relieving tightness.',
          advice: 'Feelable muscle relaxation and reduction in tension.',
          metric: 'Fast uptake',
        },
        {
          num: '03',
          time: '24 Hours Ongoing',
          badge: 'Continuous Energy',
          title: 'Day-Long Vitality & Balance',
          desc: 'Provides 100% of your daily magnesium requirement, maintaining continuous energy and calm day and night.',
          advice: 'Daily consistency ensures maximum benefits.',
          metric: '100% RDA coverage',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'Morning',
          time: '08:00',
          badge: 'Recommended Slot',
          advice: 'Take with breakfast in a large glass of water to power your daily energy.',
          note: 'In the morning with a full glass of water.',
        },
        midi: {
          title: 'Midday',
          time: '12:30',
          badge: 'If Missed',
          advice: 'Take with lunch if forgotten in the morning; avoid late evening intake.',
          note: 'During lunch if forgotten in the morning.',
        },
        soir: {
          title: 'Evening',
          time: '20:00',
          badge: 'Muscle Relief',
          advice: 'If prone to nocturnal leg cramps, take at dinner to soothe muscle fibers before sleep.',
          note: 'Helps relax muscles to prevent night cramps.',
        },
      },
      faq: {
        car: {
          chip: 'Driving',
          title: 'Driving is fully safe',
          answer: 'MAGFIL Plus does not cause drowsiness or reduced alertness. Driving and operating machinery is completely safe.',
        },
        drink: {
          chip: 'Beverages',
          title: 'Dissolve in plain water only',
          answer: 'Dissolve in plain drinking water. Avoid highly acidic or carbonated drinks during intake.',
        },
        paracetamol: {
          chip: 'Paracetamol',
          title: 'Compatible with Paracetamol',
          answer: 'You can safely take Paracetamol or Doliprane alongside MAGFIL Plus for headaches or pain without interactions.',
        },
        pregnancy: {
          chip: 'Pregnancy',
          title: 'Consult your doctor',
          answer: 'Magnesium and B-vitamins are frequently prescribed during pregnancy, but always verify exact dosage with your healthcare provider.',
        },
      },
      sectionExplanations: {
        hero: 'MAGFIL Plus is an advanced dietary formula combining bioavailable marine magnesium with vitamins B6 and B2. It is engineered to replenish cellular energy reserves, reduce physical and mental fatigue, and eliminate painful muscle spasms.',
        mechanism: 'Once dissolved and swallowed, magnesium ions are absorbed rapidly in the small intestine. Vitamin B6 acts as an intracellular carrier, delivering magnesium directly into nerve and muscle cells within one hour for full 24-hour efficacy.',
        dosage: 'Take 1 effervescent tablet daily, preferably in the morning with breakfast, dissolved in a tall glass of plain water. Do not exceed one tablet per day to prevent digestive discomfort.',
        safety: 'While highly safe and gentle, MAGFIL Plus is strictly contraindicated in patients with severe kidney disease, as excess magnesium is cleared exclusively through renal filtration.',
        faq: 'Driving, sports, and daily activities are completely unaffected. It is fully compatible with Paracetamol. Pregnant women should consult their physician for individual dosing guidance.',
        notice: 'The official monography validates its registration with national health authorities. Sugar-free and gluten-free, it is safe for diabetic patients and individuals on controlled diets.',
      },
    },
  },
  'raciper-20mg': {
    darija: {
      id: 'raciper-20mg',
      nom_commercial: 'راسيبر (RACIPER 20mg)',
      dosage: 'إيزوميبرازول 20 مغ',
      dosage_badge: '20 مغ • مضاد لإفراز الحمض',
      forme: 'حبات مقاومة لحموضة المعدة',
      classe: 'مثبط مضخة البروتون (IPP) - كينقص إفراز الحموضة ف المعدة',
      description: 'الدرع الواقي ديال المعدة والمريء. كيحبس إفراز الحموضة من المصدر، كيداوي التهاب المريء، وكيعالج القرحة والحريق باش ترتاح.',
      galenicRule: 'سرط الحبة كاملة مع كاس كبير د الما، وممنوع تمضغها ولا تفرتشها نهائياً حيت فيها حبيبات محمية.',
      introSpeech: 'سلام عليكم ! هذا دوا راسيبر (RACIPER 20mg). هو دوا معتمد كيحبس إفراز الحموضة ف المعدة من الأصل ديالها، كيداوي قرحة المعدة والحرقة والطلوع ديال الصهد ف المريء وكيساعد الجرح باش يبرا. هبط ف الصفحة باش تفهم كيفاش كيتفاعل ف كرشك، وقتاش تاخدو، وكل الاحتياطات. وف كل جزء بغيتي تفهمو، ورك على زر الشرح الصوتي.',
      benefits: [
        { title: 'درع ضد الحموضة', desc: 'كيحبس إفراز الحمض بنسبة كتر من 80%', icon: 'shield' },
        { title: 'علاج القرحة والمريء', desc: 'كيبرّي الالتهاب وكيصلح الجدار', icon: 'activity' },
        { title: 'حماية كاملة 24 ساعة', desc: 'حبة وحدة ف الصباح كتهنيك نهار كلو', icon: 'clock' },
      ],
      composition: {
        substance_active: 'إيزوميبرازول مغنيزيوم 20,70 مغ (يعادل 20 مغ إيزوميبرازول صافي)',
        excipients: ['حبيبات السكر (سكروز)', 'هيدروكسي بروبيل سيلولوز', 'كروسبوفيدون', 'ماكروغول', 'تلك منقى', 'سيلولوز دقيق التبلور'],
        excipient_effet_notoire: 'فيه السكروز (السكر، رد بالك يلا عندك حساسية نادرة للسكريات)',
      },
      indications: [
        'الارتجاع المعدي المريئي (RGO) : حريق المعدة والطلوع ديال الحموضة والصهد ف الصدر.',
        'علاج والتئام التهاب وقرحة المريء الناتجة عن رجوع الحمض.',
        'قرحة المعدة والاثني عشر الناتجة عن ميكروب المعدة (Helicobacter pylori) مع لونتبيوتيك.',
        'علاج والوقاية من قرحة المعدة لي كيديروها أدوية الروماتيزم ومضادات الالتهاب (AINS).',
      ],
      posologie: {
        mode_administration: 'طريق الفم. سرط الحبة كاملة مع كاس د الما. ممنوع تمضغها أو تسحقها.',
        doses: [
          { pathologie: 'حريق وارتجاع المريء (RGO)', dose: 'حبة وحدة 20 مغ ف النهار لمدة 4 أسابيع.' },
          { pathologie: 'علاج قرحة المعدة وميكروب المعدة', dose: 'حبة 20 مغ مرتين ف النهار مع المضادات الحيوية لمدة سيمانة.' },
          { pathologie: 'الوقاية مع أدوية الالتهاب والروماتيزم', dose: 'حبة وحدة 20 مغ ف النهار مدة العلاج بالالتهاب.' },
        ],
        oubli: 'خدها فاش تفكرها. إلا قرب وقت الحبة الجاية، فوتها وكمل عادي وممنوع تدوبل الحبة.',
        surdosage: 'إلا خديتي جرعة زايدة بزاف، اتصل بالطبيب أو الصيدلي ف الحين.',
      },
      contre_indications: [
        'حساسية مسبقة للإيزوميبرازول أو أدوية المعدة المشابهة (أوميبرازول، بانتوبرازول).',
        'ممنوع منعا كليا مع دوا نيلفينافير (Nelfinavir) ديال مرض السيدا (VIH).',
      ],
      mises_en_garde: [
        'علامات تستوجب فحص فوري : نقص الوزن بلا سباب، القيء بالدم، صعوبة ف السريان، الخروج كحل بالدم.',
        'الاستعمال طويل الأمد (أكتر من عام) خاص مراقبة دورية للكالسيوم والمغنيزيوم والعظام.',
        'علم الطبيب بجميع الأدوية لي كتاخد، خصوصا مسيلات الدم (الوارفارين) ولا أدوية الصرع.',
      ],
      effets_indesirables: {
        urgents: [
          'صفورية ف العينين أو الجلد مع البول كحل (مشكل ف الكبد، وقف الدوا فورا).',
          'تنفخ ف الشفايف، اللسان، الحلق وصعوبة التنفس (حساسية خطيرة، عيط للإسعاف 141).',
          'طفح جلدي شديد وقشور ف الجلد (رد فعل جلدي حاد).',
        ],
        frequents: ['صداع الراس خفيف، إسهال أو قبط، حريق ف الكرش، غازات، غثيان خفيف.'],
      },
      conditions_conservation: 'يحفظ ف حرارة ما تفوتش 25 درجة مئوية، بعيد على الرطوبة وشمس الصيف وبعيد على الدراري الصغار.',
      statut_delivrance: 'جدول C (Liste I) - كيتصرف ف الصيدلية بوصفة طبية.',
      phases: [
        {
          num: '01',
          time: '0 – 15 دقيقة',
          badge: 'حماية حمضية',
          title: 'مرور الحبة ف المعدة ب أمان',
          desc: 'الحبة مغلفة بغشاء واقي كيحميها من حموضة المعدة العالية باش تعبر سالمة للأمعاء وتفرز الحبيبات.',
          advice: 'سرط الحبة كاملة مع كاس ما كبير.',
          metric: 'pH معدي < 2',
        },
        {
          num: '02',
          time: 'ساعة واحدة',
          badge: 'قمة المفعول',
          title: 'حبس مضخات الحمض ف المعدة',
          desc: 'الدوا كيوصل لأعلى تركيز ف الدم، كيحبس مضخات البروتون ف جدار المعدة، وكتنزل الحموضة ب أكتر من 80 في المية ف الحين.',
          advice: 'كتنقص الحرقة وكيهبط الطلوع ديال الصهد.',
          metric: 'حموضة -80%',
        },
        {
          num: '03',
          time: '24 ساعة',
          badge: 'حماية متواصلة',
          title: 'راحة المعدة والتئام المريء',
          desc: 'حبة وحدة كتعطيك بيئة هادئة بلا حموضة لمدة 24 ساعة، مما كيسمح للغشاء المخاطي باش يبرا ويعاود يرمم راسو.',
          advice: 'المواظبة كل صباح كتخلي المعدة تبرا مزيان.',
          metric: 'حماية 24 ساعة',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'الصباح',
          time: '08:00',
          badge: 'التوقيت الأساسي',
          advice: 'ف الصباح بكري على الريق مع كاس كبير د الما، نص ساعة قبل الفطور.',
          note: 'مع الصباح بكري مع كاس د الما كبير بلا ما تمضغها.',
        },
        midi: {
          title: 'الظهر',
          time: '12:30',
          badge: 'إلا وصفها الطبيب',
          advice: 'إلا كانت الجرعة جوج مرات ف النهار، خود الحبة التانية قبل وجبة الغداء.',
          note: 'وسط النهار إلا كان موصوف مرتين ف النهار.',
        },
        soir: {
          title: 'الليل',
          time: '20:00',
          badge: 'حماية من حريق الليل',
          advice: 'إلا كان الحريق كيجيك ف النعاس والليل، تقدر تاخدها ف العشية قبل العشاء.',
          note: 'كيحميك من طلوع الحموضة ف النعاس.',
        },
      },
      faq: {
        car: {
          chip: 'السياقة والصوغان',
          title: 'السياقة مسموحة عادي',
          answer: 'راسيبر ما كيديرش النعاس ولا قلة التركيز. تقدر تسوݣ طوموبيلتك وتخدم عادي.',
        },
        drink: {
          chip: 'المشروبات',
          title: 'شربو مع الما العادي فقط',
          answer: 'شربو ديما مع كاس د الما العادي. تجنب العصير الحامض ولا المونادا لي فيها الغاز باش ما تحرقش المعدة.',
        },
        paracetamol: {
          chip: 'دوليبران (باراسيتامول)',
          title: 'مسموح تماماً مع دوليبران',
          answer: 'تقدر تاخد دوليبران لعلاج حريق الراس مع راسيبر بدون أي مشكل، وما كاين حتى تفاعل خايب.',
        },
        pregnancy: {
          chip: 'الحمالة والرضاعة',
          title: 'ممنوع ف الرضاعة واستشارة ف الحمالة',
          answer: 'ما معروفش واش كيدوز ف حليب الأم، إذن ممنوع على المرضعة، ولازم استشارة الطبيب ف فترة الحمالة.',
        },
      },
      sectionExplanations: {
        hero: 'راسيبر 20 مغ هو دوا من عائلة مثبطات مضخة البروتون، كيعمل كدرع واقي للمعدة والمريء. فاش كتاخدو، كينقص إفراز الحمض بنسبة كتفوت ثمانين في المية، هادشي كيعالج حريق الصدر، كيهني من ارتجاع المريء، وكيخلي قرحة المعدة تبرى وترمم ف أسرع وقت.',
        mechanism: 'آلية عمل الدوا : الحبة كتكون مغلفة بغشاء كيحميها باش ما تذوبش ف حمض المعدة، حتى كتوصل للأمعاء وتفرز الحبيبات لي كيمتصها الدم. ف ظرف ساعة وحدة، كيوصل لخلايا جدار المعدة وكيوقف المضخات لي كتنتج الحموضة، ومفعولو كيبقى حاميك 24 ساعة كاملة.',
        dosage: 'قواعد الاستعمال اليومي : خدو كل صباح مع كاس كبير د الما، قبل الفطور بنصف ساعة. أهم قاعدة : سرط الحبة كاملة، ما تمضغهاش وما تفرتشهاش باش ما يضيعش الغشاء الواقي. وإلا نسيتي جرعة، كمل عادي وما دوبلش الجرعة الموالية.',
        safety: 'المخاطر والموانع الصارمة : ممنوع نهائيا إلا عندك حساسية من أدوية المعدة، أو يلا كتاخدي دوا نيلفينافير ديال السيدا. وإلا حسيتي ب تنفاخ ف الشفايف واللسان، ولا صفورية ف العينين والبول، وقف الدوا وتصل ف الحين برقم الإسعاف 141.',
        faq: 'نصائح الحياة اليومية : تقدر تسوݣ وتخدم عادي. خود الدوا ديما بالما الصافي، وبعد من المشروبات الغازية والحارة لي كتلهب المعدة. تقدر تاخد دوليبران إلا ضرك راسك بأمان.',
        notice: 'النشرة الرسمية كتوثق ترخيص دواء راسيبر من طرف وزارة الصحة ومديرية الأدوية. الدوا كيحتاج وصفة طبية، ومكتوب فيه كل الجرعات المفصلة لمختلف أمراض المعدة والمريء.',
      },
    },
    ar: {
      id: 'raciper-20mg',
      nom_commercial: 'راسيبير (RACIPER 20mg)',
      dosage: 'إيسوميبرازول 20 مغ',
      dosage_badge: '20 مغ • مثبط حمض المعدة',
      forme: 'أقراص مقاومة لحمض المعدة',
      classe: 'مثبط مضخة البروتون (IPP) - يقلل إفراز أحماض المعدة',
      description: 'الدرع الواقي للمعدة والمريء. يثبط إفراز الأحماض من المصدر، يعالج ارتجاع المريء والتهابه، ويشفي القرحة الهضمية وحرقة الصدر بفاعلية تامة.',
      galenicRule: 'ابلع القرص كاملاً مع كأس ماء كبير دون مضغه أو سحقه نهائياً لحماية حبيباته المعوية.',
      introSpeech: 'مرحباً بك! هذا دواء راسيبير (RACIPER 20mg)، علاج معتمد يثبط إفراز أحماض المعدة عند مصدرها، يعالج الارتجاع المريئي وحرقة الصدر، ويساعد قرحة المعدة والاثني عشر على الشفاء السريع. تصفح الصفحة لمعرفة طريقة الاستخدام والاحتياطات، ويمكنك النقر على زر الشرح الصوتي في كل قسم للاستماع إلى إرشادات تفصيلية مبسطة.',
      benefits: [
        { title: 'درع واقٍ ضد الحموضة', desc: 'يخفض إفراز الحمض بنسبة تفوق 80%', icon: 'shield' },
        { title: 'التئام المريء والقرحة', desc: 'يعالج الالتهاب ويحمي بطانة المعدة', icon: 'activity' },
        { title: 'حماية كاملة 24 ساعة', desc: 'قرص واحد يومياً يمنحك راحة متواصلة', icon: 'clock' },
      ],
      composition: {
        substance_active: 'إيسوميبرازول مغنيزيوم 20.70 مغ (ما يعادل 20 مغ إيسوميبرازول نقي)',
        excipients: ['حبيبات السكروز (السكر)', 'هيدروكسي بروبيل سيلولوز', 'كروسبوفيدون', 'ماكروغول', 'تلك منقى', 'سيلولوز دقيق التبلور'],
        excipient_effet_notoire: 'يحتوي على السكروز (تنبيه لمرضى عدم تحمل السكريات النادر)',
      },
      indications: [
        'الارتجاع المعدي المريئي (GERD): علاج الحموضة، حرقة الفؤاد والتهاب المريء التآكلي.',
        'علاج قرحة المعدة والاثني عشر المرتبطة بجرثومة المعدة (Helicobacter pylori) مع المضادات الحيوية.',
        'علاج والوقاية من قرحة المعدة الناتجة عن تناول مضادات الالتهاب غير الستيرويدية (AINS).',
        'فرط إفراز حمض المعدة الشديد (متلازمة زولينجر-إليسون).',
      ],
      posologie: {
        mode_administration: 'عن طريق الفم. ابلع القرص كاملاً مع كأس ماء. لا تمضغ القرص ولا تسحقه.',
        doses: [
          { pathologie: 'أعراض الارتجاع المريئي وحرقة الفؤاد', dose: 'قرص واحد 20 مغ يومياً لمدة 4 أسابيع.' },
          { pathologie: 'علاج القرحة وجرثومة المعدة', dose: 'قرص 20 مغ مرتين يومياً مع المضادات الحيوية لمدة أسبوع.' },
          { pathologie: 'الوقاية مع أدوية الروماتيزم والالتهاب', dose: 'قرص واحد 20 مغ يومياً طوال فترة العلاج.' },
        ],
        oubli: 'تناول الجرعة فور تذكرها. وإذا اقترب موعد الجرعة التالية فتجاوزها ولا تضاعف الجرعة.',
        surdosage: 'في حال تناول جرعة زائدة، استشر الطبيب أو الصيدلي فوراً.',
      },
      contre_indications: [
        'فرط الحساسية للإيسوميبرازول أو لمثبطات مضخة البروتون المماثلة (أوميبرازول، بانتوبرازول).',
        'ممنوع تماماً مع دواء نيلفينافير (Nelfinavir) المستخدم في علاج عدوى نقص المناعة (VIH).',
      ],
      mises_en_garde: [
        'أعراض تستدعي الفحص الفوري: فقدان الوزن غير المبرر، قيء مصحوب بالدم، صعوبة البلع، براز أسود.',
        'الاستعمال المطول لأكثر من عام يتطلب مراقبة مستويات الكالسيوم والمغنيزيوم وكثافة العظام.',
        'أخبر الطبيب بكافة الأدوية الأخرى، خصوصاً مميعات الدم ومضادات الصرع.',
      ],
      effets_indesirables: {
        urgents: [
          'اصفرار الجلد أو العينين (اليرقان) مع بول داكن (إصابة حادة في الكبد، أوقف العلاج فوراً).',
          'تورم مفاجئ في الوجه، الشفتين، اللسان أو الحلق مع صعوبة التنفس (حساسية مفرطة، اتصل بالإسعاف).',
          'طفح جلدي شديد مع تقشر أو فقاعات في الجلد والأغشية المخاطية.',
        ],
        frequents: ['صداع خفيف، إسهال أو إمساك، ألم في البطن، غازات، غثيان خفيف.'],
      },
      conditions_conservation: 'يحفظ في درجة حرارة لا تتعدى 25 درجة مئوية، في مكان جاف وبعيداً عن متناول الأطفال.',
      statut_delivrance: 'جدول C (قائمة I) - يصرف بموجب وصفة طبية.',
      phases: [
        {
          num: '01',
          time: '0 – 15 دقيقة',
          badge: 'مقاومة الحموضة',
          title: 'عبور القرص في المعدة بأمان',
          desc: 'القرص مغلف بغشاء معوي يحميه من حمض المعدة القوي ليعبر سليماً إلى الأمعاء ويفرز حبيباته الفعالة.',
          advice: 'ابلع القرص كاملاً مع كأس ماء كبير.',
          metric: 'pH معدي < 2',
        },
        {
          num: '02',
          time: 'ساعة واحدة',
          badge: 'ذروة الفاعلية',
          title: 'تثبيط مضخات الحمض المعدية',
          desc: 'يصل الدواء إلى أعلى تركيز في الدم، ويثبط مضخات البروتون المسؤولة عن إفراز الحمض، فتنخفض الحموضة بأكثر من 80%.',
          advice: 'زوال سريع لحرقة الفؤاد والارتجاع الحامضي.',
          metric: 'حموضة -80%',
        },
        {
          num: '03',
          time: '24 ساعة متواصلة',
          badge: 'حماية مستمرة',
          title: 'التئام بطانة المعدة والمريء',
          desc: 'جرعة واحدة تضمن بيئة هادئة ومنخفضة الحموضة لمدة 24 ساعة كاملة، مما يتيح للأنسجة التالفة أن تلتئم وتتعافى.',
          advice: 'الالتزام الصباحي اليومي يضمن الشفاء التام.',
          metric: 'حماية 24 ساعة',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'الصباح',
          time: '08:00',
          badge: 'الموعد الموصى به',
          advice: 'في الصباح الباكر على الريق مع كأس ماء كبير، قبل الإفطار بنصف ساعة.',
          note: 'في الصباح مع كأس ماء كبير دون مضغ.',
        },
        midi: {
          title: 'الظهر',
          time: '12:30',
          badge: 'إذا وصفه الطبيب',
          advice: 'إذا كانت وصفتك قرصين يومياً، تناول الجرعة الثانية قبل وجبة الغداء.',
          note: 'مع الغداء إن كانت الجرعة مرتين يومياً.',
        },
        soir: {
          title: 'المساء',
          time: '20:00',
          badge: 'حماية ليلية',
          advice: 'إذا كانت الحموضة تزعجك أثناء النوم، يمكنك تناوله مساءً قبل وجبة العشاء.',
          note: 'يحميك من ارتجاع الحمض أثناء النوم.',
        },
      },
      faq: {
        car: {
          chip: 'القيادة والتركيز',
          title: 'القيادة آمنة تماماً',
          answer: 'راسيبير لا يسبب أي نعاس أو خمول. يمكنك قيادة السيارة ومباشرة عملك بكامل النشاط والتركيز.',
        },
        drink: {
          chip: 'المشروبات المرافقة',
          title: 'اشربه مع الماء النقي فقط',
          answer: 'تناول الدواء مع ماء نقي عادي. تجنب المشروبات الغازية أو العصائر الحمضية لكي لا تهيج المعدة.',
        },
        paracetamol: {
          chip: 'الباراسيتامول (دوليبران)',
          title: 'متوافق تماماً مع الباراسيتامول',
          answer: 'يمكنك تناول الباراسيتامول أو دوليبران لتسكين الصداع أو الحمى بأمان تام دون أي تفاعل دوائي سلبي.',
        },
        pregnancy: {
          chip: 'الحمل والرضاعة',
          title: 'ممنوع أثناء الرضاعة واستشارة في الحمل',
          answer: 'لا يعرف ما إذا كان يفرز في حليب الأم لذلك يمنع للمرضعات، ويجب استشارة الطبيب حصراً أثناء الحمل.',
        },
      },
      sectionExplanations: {
        hero: 'دواء راسيبير 20 مغ ينتمي لمجموعة مثبطات مضخة البروتون، ويعمل كدرع حيوي واقٍ لجدار المعدة والمريء. من خلال خفض إفراز الحمض بأكثر من 80%، يعالج حرقة الصدر الشديدة والارتجاع المعدي المريئي ويسمح للقرحة بالالتئام التام.',
        mechanism: 'آلية العمل: القرص مصنع بتقنية الحبيبات المعوية المحمية من العصارة الهضمية، حيث يعبر المعدة ليصل إلى الأمعاء ويتم امتصاصه. خلال ساعة واحدة، يصل إلى مضخات الحمض في جدار المعدة ويثبطها ليوفر تغطية مهدئة تمتد لـ 24 ساعة كاملة.',
        dosage: 'قواعد التناول اليومية: تناوله صباحاً قبل الإفطار بنصف ساعة مع كأس ماء كبير. القاعدة الذهبية الأهم: ابلع القرص كاملاً دون كسره أو مضغه لحماية فعاليته. وإذا نسيت الجرعة فواصل كالمعتاد ولا تضاعف الجرعة القادمة.',
        safety: 'موانع الاستعمال والتحذيرات: يمنع منعاً باتاً في حال وجود حساسية سابقة لمثبطات الحموضة، أو مع دواء نيلفينافير. وإذا ظهر تورم في الشفتين أو الوجه أو اصفرار في العينين، أوقف الدواء واتصل برقم الإسعاف فوراً.',
        faq: 'في الحياة اليومية: يمكنك القيادة والعمل بصورة طبيعية تماماً. احرص على تناول الدواء بالماء النقي وتجنب المشروبات الغازية والحارة، ويمكنك استخدام الباراسيتامول عند الحاجة.',
        notice: 'النشرة الرسمية تؤكد مطابقة راسيبير لأعلى معايير الجودة الصيدلانية المعتمدة من وزارة الصحة، وهو علاج يحتاج إلى وصفة طبية دقيقة لضبط مدة العلاج والجرعة المناسبة.',
      },
    },
    fr: {
      id: 'raciper-20mg',
      nom_commercial: 'RACIPER',
      dosage: 'Ésoméprazole 20 mg',
      dosage_badge: '20 mg • Inhibiteur Acide',
      forme: 'Comprimés gastro-résistants',
      classe: 'Inhibiteur de la pompe à protons (diminue la sécrétion acide gastrique) - Code ATC : A02BC05',
      description: 'Votre bouclier protecteur contre l’acidité stomacale. Réduit la sécrétion d’acide gastrique à la source, cicatrise la muqueuse et stoppe le reflux en douceur.',
      galenicRule: 'Avaler les comprimés entiers avec un grand verre d’eau sans les croquer ni les mâcher.',
      introSpeech: "Bonjour et bienvenue dans le guide médical officiel de RACIPER 20 milligrammes. Ce traitement est formulé pour bloquer l'acidité gastrique à sa source, soulager les brûlures et guérir les lésions de l'œsophage et de l'estomac. Faites défiler pour comprendre son mode d'action, son calendrier de prise et ses précautions d'emploi. À chaque étape, cliquez sur le bouton d'explication vocale.",
      benefits: [
        { title: 'Bouclier Anti-Acide', desc: 'Inhibition ciblée de la sécrétion gastrique > 80%', icon: 'shield' },
        { title: 'Cicatrisation Digestive', desc: 'Guérison de l’œsophagite et des ulcères', icon: 'activity' },
        { title: 'Protection 24 Heures', desc: 'Une seule prise quotidienne continue', icon: 'clock' },
      ],
      composition: {
        substance_active: 'Ésoméprazole magnésium : 20,70 mg (équivalent à 20,00 mg d’ésoméprazole)',
        excipients: ['Sphères de sucre (saccharose)', 'Hydroxypropylcellulose', 'Crospovidone', 'Macrogol', 'Talc purifié', 'Cellulose microcristalline'],
        excipient_effet_notoire: 'Saccharose (attention en cas d’intolérance aux sucres)',
      },
      indications: [
        'Reflux gastro-œsophagien (RGO) : traitement des brûlures et de l’œsophagite érosive.',
        'Ulcère de l’estomac et du duodénum lié à Helicobacter pylori (avec antibiotiques).',
        'Traitement et prévention des ulcères associés aux anti-inflammatoires (AINS).',
        'Syndrome de Zollinger-Ellison (sécrétion acide excessive).',
      ],
      posologie: {
        mode_administration: 'Voie orale. Avaler entier avec un verre d’eau sans croquer ni mâcher.',
        doses: [
          { pathologie: 'RGO et brûlures d’estomac', dose: '20 mg une fois par jour pendant 4 semaines.' },
          { pathologie: 'Ulcère et éradication Helicobacter pylori', dose: '20 mg deux fois par jour pendant une semaine avec antibiotiques.' },
          { pathologie: 'Prévention sous anti-inflammatoires (AINS)', dose: '20 mg une fois par jour pendant la durée du traitement.' },
        ],
        oubli: 'Prenez-le dès que possible. Si la prise suivante est proche, poursuivez sans doubler la dose.',
        surdosage: 'Consultez immédiatement votre médecin ou votre pharmacien.',
      },
      contre_indications: [
        'Allergie à l’ésoméprazole ou à un autre inhibiteur de pompe à protons.',
        'Prise concomitante de nelfinavir (traitement du VIH).',
      ],
      mises_en_garde: [
        'Consultez d’urgence en cas de : perte de poids inexpliquée, vomissements sanglants, selles noires.',
        'Traitement > 1 an : surveillance osseuse et équilibre phosphocalcique.',
        'Prévenez votre médecin de tout autre médicament en cours (anticoagulants, antiépileptiques).',
      ],
      effets_indesirables: {
        urgents: [
          'Jaunisse avec urines foncées (atteinte hépatique sévère, arrêt immédiat).',
          'Gonflement subit du visage, des lèvres ou de la gorge (œdème de Quincke, urgence vitale).',
          'Éruption cutanée sévère avec cloques et desquamation.',
        ],
        frequents: ['Maux de tête, diarrhée, constipation, douleurs abdominales, nausées.'],
      },
      conditions_conservation: 'Conserver à une température ne dépassant pas 25°C à l’abri de l’humidité.',
      statut_delivrance: 'Tableau C (Liste I) - Délivrance sur ordonnance médicale.',
      phases: [
        {
          num: '01',
          time: '0 – 15 minutes',
          badge: 'Gastro-Résistance',
          title: 'Franchissement gastrique intact',
          desc: 'La pellicule gastro-résistante protège les granules contre l’acidité naturelle de l’estomac pour libérer la substance dans l’intestin.',
          advice: 'Avaler entier avec un verre d’eau.',
          metric: 'pH gastrique < 2',
        },
        {
          num: '02',
          time: 'T + 1 heure',
          badge: 'Pic Thérapeutique',
          title: 'Inhibition des pompes à acide',
          desc: 'Concentration sanguine maximale : la sécrétion d’acide gastrique chute de plus de 80%, soulageant immédiatement la brûlure.',
          advice: 'Soulagement net du reflux.',
          metric: 'Acidité -80%',
        },
        {
          num: '03',
          time: '24 Heures',
          badge: 'Cicatrisation',
          title: 'Réparation tissulaire continue',
          desc: 'Une seule prise maintient un environnement protecteur jour et nuit pour permettre à la muqueuse œsophagienne de cicatriser.',
          advice: 'La régularité matinale favorise la guérison.',
          metric: 'Stabilité 24h',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'Matin',
          time: '08:00',
          badge: 'Moment Clé',
          advice: 'Au réveil avec un grand verre d’eau plate, environ 30 minutes avant le petit-déjeuner.',
          note: 'Avec un grand verre d’eau au réveil sans croquer.',
        },
        midi: {
          title: 'Midi',
          time: '12:30',
          badge: 'Si prescrit 2x/j',
          advice: 'Prendre avant le déjeuner si votre ordonnance prévoit deux prises par jour.',
          note: 'Au milieu du déjeuner si prescrit à midi.',
        },
        soir: {
          title: 'Soir',
          time: '20:00',
          badge: 'Protection Nuit',
          advice: 'Si les brûlures surviennent la nuit, peut être pris avant le dîner pour protéger votre sommeil.',
          note: 'Protège contre le reflux acide nocturne.',
        },
      },
      faq: {
        car: {
          chip: 'Conduire',
          title: 'Conduite de véhicule autorisée',
          answer: 'RACIPER n’entraîne pas de somnolence ni de baisse de vigilance. Vous pouvez conduire normalement.',
        },
        drink: {
          chip: 'Boissons',
          title: 'Eau plate pure uniquement',
          answer: 'À prendre avec de l’eau plate. Évitez les sodas gazeux et jus d’agrumes acides qui irritent la paroi.',
        },
        paracetamol: {
          chip: 'Doliprane',
          title: 'Totalement compatible avec le paracétamol',
          answer: 'Vous pouvez associer du Doliprane en cas de douleur ou de fièvre sans risque d’interaction.',
        },
        pregnancy: {
          chip: 'Grossesse',
          title: 'Contre-indiqué pendant l’allaitement',
          answer: 'Ne pas utiliser pendant l’allaitement. Demandez l’avis formel de votre médecin pendant la grossesse.',
        },
      },
      sectionExplanations: {
        hero: "RACIPER 20 mg est un inhibiteur puissant de la pompe à protons. En réduisant de plus de 80% la production d'acide gastrique, il éteint les brûlures d'estomac, stoppe le reflux acide vers l'œsophage et favorise la cicatrisation des muqueuses digestives lésées.",
        mechanism: "Grâce à son enrobage gastro-résistant de pointe, le comprimé traverse l'estomac sans être détruit. Les micro-granules libérés dans l'intestin passent dans le sang et bloquent les pompes sécrétrices d'acide en moins d'une heure, pour un soulagement continu sur 24 heures.",
        dosage: "Prenez votre comprimé le matin avec un grand verre d'eau, une demi-heure avant le repas. Règle absolue : avalez-le entier, sans jamais le croquer ni l'écraser. Si vous oubliez une dose, poursuivez votre traitement normalement sans doubler la suivante.",
        safety: "RACIPER est strictement contre-indiqué en association avec le nelfinavir (traitement du VIH) ou en cas d'allergie connue aux IPP. Consultez immédiatement en cas de gonflement du visage ou d'urines sombres inhabituelles.",
        faq: "La conduite est parfaitement autorisée. Prenez-le toujours avec de l'eau plate, en évitant les boissons gazeuses acides. L'association avec du paracétamol est totalement sûre.",
        notice: "La notice officielle reprend les indications validées par le Ministère de la Santé (AMM) et précise les posologies adaptées pour le reflux gastro-œsophagien et les ulcères gastroduodénaux.",
      },
    },
    en: {
      id: 'raciper-20mg',
      nom_commercial: 'RACIPER',
      dosage: 'Esomeprazole 20 mg',
      dosage_badge: '20 mg • Acid Reducer',
      forme: 'Gastro-resistant Tablets',
      classe: 'Proton Pump Inhibitor (reduces stomach acid production) - ATC: A02BC05',
      description: 'Your gastric protection shield. Decreases stomach acid at the source, heals esophageal erosion, and stops reflux smoothly.',
      galenicRule: 'Swallow whole with a full glass of water. Never chew or crush the tablet.',
      introSpeech: 'Welcome to the official medical guide for RACIPER 20 mg. This treatment is formulated to reduce stomach acid production at the root, relieving heartburn and healing esophageal and gastric ulcers. Scroll down to review its mechanism, schedule, and safety guidelines. Tap the audio button in any section for interactive doctor explanations.',
      benefits: [
        { title: 'Gastric Acid Shield', desc: 'Over 80% reduction in stomach acid secretion', icon: 'shield' },
        { title: 'Mucosal Healing', desc: 'Repairs acid reflux damage and ulcers', icon: 'activity' },
        { title: '24-Hour Coverage', desc: 'Single daily dose provides day and night comfort', icon: 'clock' },
      ],
      composition: {
        substance_active: 'Esomeprazole magnesium 20.70 mg (equivalent to 20.00 mg esomeprazole)',
        excipients: ['Sugar spheres (sucrose)', 'Hydroxypropylcellulose', 'Crospovidone', 'Macrogol', 'Purified talc', 'Microcrystalline cellulose'],
        excipient_effet_notoire: 'Contains sucrose (caution in hereditary sugar intolerances)',
      },
      indications: [
        'Gastroesophageal Reflux Disease (GERD): treatment of erosive reflux esophagitis and heartburn.',
        'Gastric and duodenal ulcer healing associated with Helicobacter pylori eradication.',
        'Treatment and prevention of NSAID-associated stomach ulcers.',
        'Zollinger-Ellison syndrome (severe hypersecretion of gastric acid).',
      ],
      posologie: {
        mode_administration: 'Oral use. Swallow tablets whole with water. Do not chew or crush.',
        doses: [
          { pathologie: 'GERD & acid reflux symptoms', dose: '20 mg once daily for 4 weeks.' },
          { pathologie: 'H. pylori eradication and ulcer cure', dose: '20 mg twice daily for 1 week with dual antibiotic therapy.' },
          { pathologie: 'NSAID ulcer prevention', dose: '20 mg once daily for duration of NSAID treatment.' },
        ],
        oubli: 'Take it as soon as remembered. If close to your next scheduled dose, skip and resume regular timing.',
        surdosage: 'Contact your physician or emergency services immediately in case of overdose.',
      },
      contre_indications: [
        'Allergy to esomeprazole or substituted benzimidazoles (PPIs).',
        'Concomitant administration with nelfinavir (HIV treatment).',
      ],
      mises_en_garde: [
        'Urgent warning symptoms: unexplained weight loss, vomiting blood, black stools, difficulty swallowing.',
        'Long-term use (> 1 year) requires monitoring of calcium and magnesium levels.',
        'Inform your doctor of all concurrent treatments (anticoagulants, antiepileptics).',
      ],
      effets_indesirables: {
        urgents: [
          'Jaundice (yellow skin/eyes) with dark urine (severe hepatic impairment, stop immediately).',
          'Sudden swelling of lips, tongue, or throat with breathing difficulty (Quincke edema, emergency).',
          'Severe skin blistering or peeling (Stevens-Johnson syndrome).',
        ],
        frequents: ['Headache, diarrhea, abdominal pain, constipation, flatulence, nausea.'],
      },
      conditions_conservation: 'Store below 25°C in a dry place. Keep out of reach of children.',
      statut_delivrance: 'Schedule C (List I) - Prescription required.',
      phases: [
        {
          num: '01',
          time: '0 – 15 minutes',
          badge: 'Acid Protection',
          title: 'Intact Gastric Passage',
          desc: 'Enteric coating shields pellets from harsh stomach acid, enabling safe transit to the small intestine.',
          advice: 'Swallow whole with a full glass of water.',
          metric: 'Gastric pH < 2',
        },
        {
          num: '02',
          time: '1 Hour',
          badge: 'Peak Efficacy',
          title: 'H+/K+ ATPase Pump Blockade',
          desc: 'Peak plasma levels achieved: active compound shuts down acid pumps, reducing gastric secretion by > 80%.',
          advice: 'Immediate relief from heartburn and regurgitation.',
          metric: 'Acidity -80%',
        },
        {
          num: '03',
          time: '24 Hours',
          badge: 'Mucosal Repair',
          title: 'Continuous Healing Environment',
          desc: 'A single daily intake keeps acid levels low around the clock, allowing irritated mucosa to regenerate.',
          advice: 'Morning regularity guarantees lasting healing.',
          metric: '24h stability',
        },
      ],
      dailyAdvice: {
        matin: {
          title: 'Morning',
          time: '08:00',
          badge: 'Recommended Slot',
          advice: 'Upon waking with a full glass of plain water, 30 minutes before breakfast.',
          note: 'Swallow whole with a glass of water without chewing.',
        },
        midi: {
          title: 'Midday',
          time: '12:30',
          badge: 'If prescribed 2x/day',
          advice: 'Take before lunch if your doctor prescribed twice-daily dosing.',
          note: 'Before lunch if prescribed twice daily.',
        },
        soir: {
          title: 'Evening',
          time: '20:00',
          badge: 'Night Protection',
          advice: 'If nighttime heartburn is severe, may be taken before dinner to protect sleep.',
          note: 'Protects against nocturnal acid reflux.',
        },
      },
      faq: {
        car: {
          chip: 'Driving',
          title: 'Driving is completely safe',
          answer: 'RACIPER does not cause drowsiness or impaired alertness. Operating vehicles is safe.',
        },
        drink: {
          chip: 'Beverages',
          title: 'Plain water only',
          answer: 'Take with plain water only. Avoid acidic juices and carbonated sodas that irritate gastric mucosa.',
        },
        paracetamol: {
          chip: 'Paracetamol',
          title: 'Fully compatible with Paracetamol',
          answer: 'You can safely take Paracetamol or Doliprane for pain or fever without adverse interactions.',
        },
        pregnancy: {
          chip: 'Pregnancy',
          title: 'Avoid during breastfeeding',
          answer: 'Do not use while breastfeeding. Consult your obstetrician during pregnancy.',
        },
      },
      sectionExplanations: {
        hero: 'RACIPER 20 mg is a high-potency proton pump inhibitor. By shutting down over 80% of gastric acid production, it relieves heartburn, stops reflux, and creates the ideal biological environment for damaged digestive tissues to heal.',
        mechanism: 'Protected by an advanced enteric coating, the tablet bypasses stomach breakdown. Micro-granules absorb in the intestine and reach the stomach’s parietal cells within one hour, providing continuous 24-hour acid suppression.',
        dosage: 'Take one tablet every morning with a full glass of water, half an hour before breakfast. Crucial rule: swallow it whole without chewing or crushing. If you miss a dose, continue your normal routine without doubling up.',
        safety: 'RACIPER is strictly contraindicated with HIV medication (nelfinavir) or in patients with known allergies to PPIs. Seek immediate emergency care if you experience facial swelling, severe rash, or dark urine.',
        faq: 'Driving and normal daily activities are fully permitted. Always take with plain water, avoiding carbonated sodas. Paracetamol can be taken concurrently without concern.',
        notice: 'The official patient leaflet details Ministry of Health approved indications, clinical contraindications, and targeted dosage regimens for acid reflux and peptic ulcers.',
      },
    },
  },
};

function getDynamicSafety(
  medication: Medication,
  lang: SupportedLanguage
): {
  contre_indications: string[];
  mises_en_garde: string[];
  effets_urgents: string[];
  effets_frequents: string[];
  indications: string[];
} {
  const isDarija = lang === 'darija';
  const isAr = lang === 'ar';
  const isEn = lang === 'en';

  // Read dynamically from the authentic explications_mascotte supplied in medicaments.json
  const mascotte = medication.explications_mascotte?.[lang] || medication.explications_mascotte?.fr;
  const alerteSecurite = mascotte?.alerte_securite;
  const conseilCle = mascotte?.conseil_cle;
  const resumeSimple = mascotte?.resume_simple;

  // 1. French and English: use official array fields if available, otherwise mascotte safety
  if (!isDarija && !isAr) {
    return {
      indications: Array.isArray(medication.indications_therapeutiques)
        ? medication.indications_therapeutiques
        : (medication.indications_therapeutiques as any)?.adultes || [
            resumeSimple || 'Traitement thérapeutique selon prescription médicale.',
          ],
      contre_indications: medication.contre_indications_strictes || [
        alerteSecurite || 'Contre-indiqué en cas d\'allergie connue aux composants.',
      ],
      mises_en_garde: medication.mises_en_garde_et_precautions || [
        conseilCle || 'Respecter strictement la posologie et la durée prescrites.',
      ],
      effets_urgents: [
        isEn
          ? 'Sudden facial swelling, lip or throat swelling, breathing difficulty (call emergency 141).'
          : 'Gonflement subit du visage, des lèvres ou de la gorge (œdème de Quincke, urgence vitale).',
        isEn
          ? 'Jaundice (yellow skin/eyes) with dark urine (severe hepatic impairment, stop immediately).'
          : 'Jaunisse avec urines foncées (atteinte hépatique sévère, arrêt immédiat).',
      ],
      effets_frequents: [
        isEn
          ? 'Mild digestive discomfort, transient headache, or nausea.'
          : 'Troubles digestifs légers, maux de tête passagers, nausées modérées.',
      ],
    };
  }

  // 2. Darija and Arabic: DYNAMICALLY derived from the real mascotte and medication fields in medicaments.json
  const mainContraindication =
    alerteSecurite ||
    (isDarija
      ? 'ممنوع ف حالة حساسية مسبقة لهاد الدوا أو لأي مادة مساعدة فيه.'
      : 'يمنع في حال وجود حساسية مسبقة لهذا الدواء أو مكوناته.');

  const secondContraindication = isDarija
    ? 'استشر الطبيب فورا ف حالة أمراض الكبد الشديدة، الكلاوي أو خلال فترة الحمل والرضاعة.'
    : 'استشر الطبيب فوراً في حالات القصور الكبدي أو الكلوي الشديد أو أثناء الحمل والرضاعة.';

  const mainWarning =
    conseilCle ||
    (isDarija
      ? 'احترم المقادير والجرعة المحددة من طرف الطبيب وما تزيدش من راسك.'
      : 'التزم بالجرعة المحددة من قبل الطبيب بدقة ولا تضاعف الجرعة.');

  const secondWarning = isDarija
    ? 'علامات كتفرض فحص طبي فوري : نقص الوزن بلا سباب، الترداد بالدم، الخروج كحل بالدم أو صعوبة ف السريان.'
    : 'أعراض توجب الفحص الطبي الفوري : فقدان وزن غير مبرر، قيء دموي، براز أسود أو صعوبة في البلع.';

  const urgentSigns = isDarija
    ? [
        'تنفخ ف الوجه، الشفايف، اللسان ولا الحلق مع صعوبة التنفس (حساسية مفرطة، عيط للإسعاف 141 ف الحين).',
        'صفورية ف العينين أو الجلد مع بول كحل بحال أتاي (تأثير كبدي، حبس الدوا فورا).',
        'طفح جلدي شديد مع قشور أو فقاعات ف الجلد.',
      ]
    : [
        'تورم مباغت في الوجه أو الشفتين أو اللسان أو الحلق مع ضيق في التنفس (اتصل بالطوارئ 141).',
        'اصفرار في الجلد أو العينين مع بول داكن (إصابة كبدية حادة، أوقف العلاج فوراً).',
        'طفح جلدي حاد مع تقشر أو فقاعات جلدية.',
      ];

  const frequentEffects = isDarija
    ? ['صداع الراس خفيف، إسهال ولا قبط، حريق ف الكرش، غازات وغثيان خفيف.']
    : ['صداع خفيف، إسهال أو إمساك، ألم بطني، غازات أو غثيان خفيف.'];

  return {
    indications: [
      resumeSimple ||
        (isDarija
          ? 'علاج وتسكين الأعراض المرضية حسب وصفة الطبيب.'
          : 'علاج وتخفيف الأعراض الطبية وفقاً للوصفة.'),
    ],
    contre_indications: [mainContraindication, secondContraindication],
    mises_en_garde: [mainWarning, secondWarning],
    effets_urgents: urgentSigns,
    effets_frequents: frequentEffects,
  };
}

// Generic fallback translator for any medication (e.g. difal, effipred, ixor or custom scanned meds)
export function getLocalizedMedication(
  medication: Medication,
  lang: SupportedLanguage
): LocalizedMedicationData {
  const medId = medication.id;

  // Direct custom localized data if registered
  if (LOCALIZED_MEDICATIONS[medId]?.[lang]) {
    return LOCALIZED_MEDICATIONS[medId][lang];
  }

  // Also check normalized ID
  for (const key of Object.keys(LOCALIZED_MEDICATIONS)) {
    if (medId.includes(key) || key.includes(medId)) {
      if (LOCALIZED_MEDICATIONS[key]?.[lang]) {
        return LOCALIZED_MEDICATIONS[key][lang];
      }
    }
  }

  // Generic dynamic translator for any other drug
  const isArabicFamily = lang === 'ar' || lang === 'darija';
  const isDarija = lang === 'darija';
  const isAr = lang === 'ar';
  const isEn = lang === 'en';
  const safetyData = getDynamicSafety(medication, lang);

  const mascotteSimple = medication.explications_mascotte?.[lang]?.resume_simple ||
    (isDarija
      ? `${medication.nom_commercial} كيعالج الأعراض والالتهاب وكيرد ليك الراحة ف صحتك.`
      : isAr
      ? `${medication.nom_commercial} علاج طبي معتمد لتسكين الأعراض وتخفيف المرض.`
      : isEn
      ? `${medication.nom_commercial} is an approved medication designed to alleviate symptoms and restore health.`
      : `${medication.nom_commercial} est un traitement thérapeutique validé pour soulager vos symptômes.`);

  const mascotteConseil = medication.explications_mascotte?.[lang]?.conseil_cle ||
    (isDarija
      ? 'تبع الجرعة لي حدد ليك الطبيب، وخد الحبة مع كاس كبير د الما ف وقتها المحدد.'
      : isAr
      ? 'التزم بالجرعة المقررة بدقة، وتناول الدواء مع كأس ماء في الوقت المحدد.'
      : isEn
      ? 'Follow your prescribed dosage accurately and take with a full glass of water.'
      : 'Respectez scrupuleusement la posologie et prenez votre comprimé avec un verre d’eau.');

  const mascotteAlerte = medication.explications_mascotte?.[lang]?.alerte_securite ||
    (isDarija
      ? 'ممنوع ف حالة الحساسية المسبقة، ورد بالك لأي علامة خطر بحال الحكة ولا ضيق التنفس.'
      : isAr
      ? 'ممنوع في حالة وجود حساسية سابقة، واستشر الطبيب فوراً عند ظهور أي علامات غير معتادة.'
      : isEn
      ? 'Strictly contraindicated in case of prior allergy. Consult your doctor if adverse reactions occur.'
      : 'Contre-indiqué en cas d’allergie. Consultez immédiatement en cas de réaction inhabituelle.');

  const localizedForme = isDarija
    ? (medication.forme?.toLowerCase().includes('effervescent') ? 'حبات فوارة' : medication.forme?.toLowerCase().includes('gastro') ? 'حبات كتحمي المعدة' : 'أقراص علاجية')
    : isAr
    ? (medication.forme?.toLowerCase().includes('effervescent') ? 'أقراص فوّارة' : medication.forme?.toLowerCase().includes('gastro') ? 'أقراص مقاومة لحمض المعدة' : 'أقراص طبية')
    : isEn
    ? (medication.forme?.toLowerCase().includes('effervescent') ? 'Effervescent tablets' : medication.forme?.toLowerCase().includes('gastro') ? 'Gastro-resistant tablets' : 'Tablets')
    : medication.forme;

  const localizedClasse = isDarija
    ? (medication.classe_pharmaco_therapeutique?.toLowerCase().includes('complément') ? 'مكمل غذائي معتمد' : 'دواء علاجي مرخص من وزارة الصحة')
    : isAr
    ? (medication.classe_pharmaco_therapeutique?.toLowerCase().includes('complément') ? 'مكمل غذائي معتمد' : 'دواء علاجي معتمد من وزارة الصحة')
    : isEn
    ? (medication.classe_pharmaco_therapeutique?.toLowerCase().includes('complément') ? 'Certified Dietary Supplement' : 'Approved Prescription Medicine')
    : medication.classe_pharmaco_therapeutique?.split(' - ')[0] || 'Pharmacologie Clinique';

  const introSpeech = isDarija
    ? `سلام عليكم. هذا دوا ${medication.nom_commercial} (${medication.dosage}). ${mascotteSimple} هبط ف الصفحة باش تفهم كيفاش كيتفاعل ف ذاتك، وقتاش تاخدو، وكل الاحتياطات. وف كل جزء بغيتي تفهمو، ورك على زر الشرح الصوتي.`
    : isAr
    ? `مرحباً بك. هذا هو دواء ${medication.nom_commercial} بجرعة ${medication.dosage}. ${mascotteSimple} تصفح الصفحة لمعرفة آلية عمله، ومواعيد تناوله، وكافة احتياطات الأمان. يمكنك النقر على زر الشرح الصوتي في كل قسم للاستماع إلى إرشادات تفصيلية.`
    : isEn
    ? `Welcome to your official medical guide for ${medication.nom_commercial} ${medication.dosage}. ${mascotteSimple} Scroll down to review dosage instructions and safety guidelines, and tap the audio button in any section for interactive doctor explanations.`
    : `Bonjour et bienvenue dans le guide médical officiel de ${medication.nom_commercial} ${medication.dosage}. ${mascotteSimple} Faites défiler pour découvrir son action, ses horaires de prise et ses règles de sécurité. À chaque étape, cliquez sur le bouton d'explication vocale.`;

  return {
    id: medication.id,
    nom_commercial: isArabicFamily ? `${medication.nom_commercial}` : medication.nom_commercial,
    dosage: medication.dosage,
    dosage_badge: medication.dosage,
    forme: localizedForme,
    classe: localizedClasse,
    description: mascotteSimple,
    galenicRule: mascotteConseil,
    introSpeech,
    benefits: [
      {
        title: isDarija ? 'فعالية علاجية مثبتة' : isAr ? 'فاعلية علاجية مثبتة' : isEn ? 'Clinically Proven Efficacy' : 'Efficacité Clinique Validée',
        desc: isDarija ? 'مرخص رسميا من وزارة الصحة' : isAr ? 'معتمد رسمياً من وزارة الصحة' : isEn ? 'Formulation approved by authorities' : 'Formulation validée AMM / DMP',
        icon: 'shield',
      },
      {
        title: isDarija ? 'تأثير مستهدف' : isAr ? 'تأثير علاجي مستهدف' : isEn ? 'Targeted Action' : 'Action Thérapeutique Ciblée',
        desc: isDarija ? 'تحمل ممتاز ف الذات' : isAr ? 'تحمل بيولوجي ممتاز' : isEn ? 'High patient tolerance' : 'Tolérance éprouvée',
        icon: 'activity',
      },
      {
        title: isDarija ? 'نظام شريب منضبط' : isAr ? 'جرعات منتظمة' : isEn ? 'Consistent Regimen' : 'Posologie Définie',
        desc: isDarija ? 'حسب وصفة الطبيب' : isAr ? 'وفق الإرشادات الطبية' : isEn ? 'As directed by physician' : 'Selon prescription médicale',
        icon: 'clock',
      },
    ],
    composition: {
      substance_active: medication.composition?.substance_active || `${medication.nom_commercial} ${medication.dosage}`,
      excipients: medication.composition?.excipients || [
        isDarija ? 'مواد مساعدة مرخصة' : isAr ? 'سواغ صيدلاني معتمد' : isEn ? 'Approved pharmaceutical excipients' : 'Excipients de fabrication pharmaceutique'
      ],
      excipient_effet_notoire: medication.composition?.excipient_effet_notoire,
    },
    indications: safetyData.indications,
    posologie: {
      mode_administration: medication.posologie_et_mode_administration?.mode_administration || mascotteConseil,
      doses: [
        {
          pathologie: isDarija ? 'الجرعة العامة الموصى بها' : isAr ? 'الجرعة العامة المقررة' : isEn ? 'Standard prescribed dose' : 'Dose standard recommandée',
          dose: medication.posologie_et_mode_administration?.mode_emploi || mascotteConseil,
        },
      ],
      oubli: medication.posologie_et_mode_administration?.instructions_en_cas_doubli ||
        (isDarija ? 'خد الحبة فاش تفكرها وممنوع تضاعف الجرعة.' : isAr ? 'تناول الجرعة فور تذكرها ولا تضاعف الجرعة القادمة.' : 'Prenez la dose dès que possible sans doubler.'),
      surdosage: medication.posologie_et_mode_administration?.conduite_en_cas_de_surdosage ||
        (isDarija ? 'اتصل بالطبيب أو الصيدلي ف الحين.' : isAr ? 'استشر الطبيب فوراً.' : 'Consultez immédiatement votre médecin.'),
    },
    contre_indications: safetyData.contre_indications,
    mises_en_garde: safetyData.mises_en_garde,
    effets_indesirables: {
      urgents: safetyData.effets_urgents,
      frequents: safetyData.effets_frequents,
    },
    conditions_conservation: medication.conditions_conservation ||
      (isDarija ? 'خليه ف بلاصة نقية وبعيدة على السخونية والرطوبة والدراري الصغار.' : isAr ? 'يحفظ في مكان بارد وجاف بعيداً عن الأطفال.' : 'Conserver à température ambiante à l’abri de l’humidité.'),
    statut_delivrance: medication.statut_delivrance || (isDarija ? 'صيدلي' : 'Médicament'),
    phases: [
      {
        num: '01',
        time: isDarija ? '0 – 15 دقيقة' : isAr ? '0 – 15 دقيقة' : isEn ? '0 – 15 min' : '0 – 15 minutes',
        badge: isDarija ? 'امتصاص أولي' : isAr ? 'امتصاص أولي' : isEn ? 'Initial uptake' : 'Franchissement',
        title: isDarija ? 'وصول الدوا للمعدة والأمعاء' : isAr ? 'وصول الدواء للمعدة' : isEn ? 'Initial Intake' : 'Arrivée dans l’organisme',
        desc: isDarija ? 'الحبة كتوصل للجهاز الهضمي ب أمان باش تعطي مفعولها.' : isAr ? 'يمر الدواء بسلاسة ليبدأ تفاعله البيولوجي.' : isEn ? 'The medicine safely enters the digestive tract.' : 'Le traitement est absorbé sans irriter.',
        advice: isDarija ? 'شرب مع كاس ما كبير.' : isAr ? 'تناول الدواء مع ماء وافر.' : isEn ? 'Take with water.' : 'Prendre avec un grand verre d’eau.',
        metric: 'Pharma 1',
      },
      {
        num: '02',
        time: isDarija ? 'ساعة واحدة' : isAr ? 'ساعة واحدة' : isEn ? '1 Hour' : '1 Heure',
        badge: isDarija ? 'قمة المفعول' : isAr ? 'ذروة التأثير' : isEn ? 'Peak Action' : 'Pic Thérapeutique',
        title: isDarija ? 'دخول الدوا للدم وتسكين الألم' : isAr ? 'انتشار المادة في الدم' : isEn ? 'Bloodstream Distribution' : 'Action Ciblée',
        desc: isDarija ? 'كيوصل الدوا لأعلى تركيز ف الجسم باش يحيد الحريق.' : isAr ? 'يصل الدواء إلى أقصى فاعلية لتسكين الأعراض.' : isEn ? 'Maximum plasma concentration for targeted symptom relief.' : 'Concentration maximale pour soulager la pathologie.',
        advice: isDarija ? 'راحة واضحة ف الأعراض.' : isAr ? 'راحة ملحوظة.' : isEn ? 'Clear relief.' : 'Soulagement net.',
        metric: 'Cmax',
      },
      {
        num: '03',
        time: isDarija ? '24 ساعة' : isAr ? '24 ساعة' : isEn ? '24 Hours' : '24 Heures',
        badge: isDarija ? 'حماية مستمرة' : isAr ? 'استقرار متواصل' : isEn ? 'Continuous Care' : 'Protection Continue',
        title: isDarija ? 'مفعول شاد نهار كامل' : isAr ? 'تأثير ممتد طوال اليوم' : isEn ? 'Day-Long Coverage' : 'Réponse Durable',
        desc: isDarija ? 'حبة وحدة كتضمن الاستقرار وراحة الجسم نهار كلو.' : isAr ? 'جرعة منتظمة تحافظ على استقرار الجسم.' : isEn ? 'Maintains therapeutic stability around the clock.' : 'Maintien de l’équilibre thérapeutique.',
        advice: isDarija ? 'الانضباط اليومي هو سر الشفاء.' : isAr ? 'الانتظام سر الشفاء.' : isEn ? 'Daily consistency matters.' : 'La régularité assure la guérison.',
        metric: '24h',
      },
    ],
    dailyAdvice: {
      matin: {
        title: isDarija ? 'الصباح' : isAr ? 'الصباح' : isEn ? 'Morning' : 'Matin',
        time: '08:00',
        badge: isDarija ? 'الأنسب' : isAr ? 'التوقيت الأفضل' : isEn ? 'Recommended' : 'Recommandé',
        advice: isDarija ? 'ف الصباح مع الفطور وكاس كبير د الما.' : isAr ? 'صباحاً مع وجبة الإفطار والماء.' : isEn ? 'In the morning with breakfast.' : 'Au réveil avec un grand verre d’eau.',
        note: isDarija ? 'مع كاس كبير د الما.' : isAr ? 'مع كأس ماء كبير.' : isEn ? 'With water.' : 'Avec de l’eau.',
      },
      midi: {
        title: isDarija ? 'الظهر' : isAr ? 'الظهر' : isEn ? 'Midday' : 'Midi',
        time: '12:30',
        badge: isDarija ? 'إلا موصوف' : isAr ? 'إذا لزم' : isEn ? 'If prescribed' : 'Si prescrit',
        advice: isDarija ? 'مع الغدا إلى وصفو الطبيب مرتين.' : isAr ? 'مع وجبة الغداء عند الحاجة.' : isEn ? 'With lunch if prescribed.' : 'Au milieu du déjeuner.',
        note: isDarija ? 'وسط النهار.' : isAr ? 'في الغداء.' : isEn ? 'At lunch.' : 'Au déjeuner.',
      },
      soir: {
        title: isDarija ? 'الليل' : isAr ? 'المساء' : isEn ? 'Evening' : 'Soir',
        time: '20:00',
        badge: isDarija ? 'حماية الليل' : isAr ? 'فترة المساء' : isEn ? 'Nighttime' : 'Nuit',
        advice: isDarija ? 'ف العشية مع العشاء لراحة الليل.' : isAr ? 'مساءً مع وجبة العشاء.' : isEn ? 'In the evening with dinner.' : 'Avant le coucher.',
        note: isDarija ? 'لراحة الليل.' : isAr ? 'للراحة ليلاً.' : isEn ? 'For night rest.' : 'Pour la nuit.',
      },
    },
    faq: {
      car: {
        chip: isDarija ? 'السياقة' : isAr ? 'القيادة' : isEn ? 'Driving' : 'Conduire',
        title: isDarija ? 'السياقة مسموحة' : isAr ? 'القيادة آمنة' : isEn ? 'Driving permitted' : 'Conduite autorisée',
        answer: isDarija ? 'هاد الدوا ما كيديرش الدوخة ولا النعاس. تقدر تسوݣ عادي.' : isAr ? 'هذا الدواء لا يسبب النعاس أو الدوار. يمكنك القيادة بأمان.' : isEn ? 'Does not impair driving alertness.' : 'N’entraîne pas de baisse de vigilance.',
      },
      drink: {
        chip: isDarija ? 'المشروبات' : isAr ? 'المشروبات' : isEn ? 'Drinks' : 'Café / Jus',
        title: isDarija ? 'الما النقي فقط' : isAr ? 'الماء الصافي' : isEn ? 'Plain water only' : 'Eau plate pure',
        answer: isDarija ? 'شرب ديما مع الما العادي وبعد من المونادا والعصير الحامض.' : isAr ? 'تناول الدواء مع ماء نقي وتجنب المشروبات الغازية.' : isEn ? 'Take with plain water only.' : 'Prendre toujours avec de l’eau plate pure.',
      },
      paracetamol: {
        chip: isDarija ? 'دوليبران' : isAr ? 'دوليبـران' : isEn ? 'Paracetamol' : 'Doliprane',
        title: isDarija ? 'متوافق مع دوليبران' : isAr ? 'متوافق مع الباراسيتامول' : isEn ? 'Paracetamol compatible' : 'Compatible Doliprane',
        answer: isDarija ? 'تقدر تاخد دوليبران عند الحاجة بلا حتى شي مشكل.' : isAr ? 'يمكنك تناول الباراسيتامول عند الحاجة بأمان.' : isEn ? 'Safe to combine with Paracetamol.' : 'Totalement compatible avec le paracétamol.',
      },
      pregnancy: {
        chip: isDarija ? 'الحمالة' : isAr ? 'الحمل' : isEn ? 'Pregnancy' : 'Grossesse',
        title: isDarija ? 'استشارة الطبيب ضرورية' : isAr ? 'استشارة الطبيب إجبارية' : isEn ? 'Medical advice required' : 'Avis médical impératif',
        answer: isDarija ? 'خاص موافقة صريحة من الطبيب ف فترة الحمالة والرضاعة.' : isAr ? 'يجب استشارة الطبيب قبل التناول في فترات الحمل والرضاعة.' : isEn ? 'Always consult your physician during pregnancy.' : 'Demandez impérativement l’avis de votre médecin.',
      },
    },
    sectionExplanations: {
      hero: introSpeech,
      mechanism: isDarija
        ? `كيفاش كيخدم هاد الدوا ف ذاتك : فاش كتشرب الحبة، كتمتصها الأمعاء وتدخل ف الدورة الدموية. ف ظرف ساعة، كتوصل لأعلى تركيز باش توقف الألم وتهدن الالتهاب، ومفعولها كيبقى شاد نهار كلو بحماية مستمرة.`
        : isAr
        ? `آلية العمل الحيوية: يمتص الدواء في الأمعاء وينتشر في الدورة الدموية ليصل إلى الخلايا المستهدفة خلال ساعة واحدة، ويوفر تسكيناً فعالاً للأعراض يستمر طوال اليوم.`
        : isEn
        ? `How it works in the body: The tablet is absorbed via the gastrointestinal tract and reaches peak plasma concentration within one hour, providing continuous relief across 24 hours.`
        : `Mode d'action : Le comprimé est absorbé par le tractus digestif et atteint son pic thérapeutique en une heure, apportant un soulagement continu sur 24 heures.`,
      dosage: isDarija
        ? `أوقات الشريب : خدو ف الصباح مع كاس كبير د الما. الانضباط ف نفس الوقت كل نهار هو لي كيخلي الدوا يخدم مزيان ويبريك دغيا. وإلا نسيتي حبة، كمل عادي ف الموعد الجاي بلا ما تدوبل.`
        : isAr
        ? `قواعد تناول الجرعات: تناوله صباحاً مع كأس ماء كبير. الانتظام في نفس الموعد يومياً هو مفتاح الشفاء السريع. إذا نسيت جرعة، واصل كالمعتاد ولا تضاعف الجرعة القادمة.`
        : isEn
        ? `Daily intake rules: Take in the morning with a full glass of water. Daily consistency is key to full recovery. If you miss a dose, resume regular schedule without doubling up.`
        : `Règles de prise : Prenez votre dose le matin avec un grand verre d'eau. La régularité horaire quotidienne est la clé de votre guérison. En cas d'oubli, ne doublez jamais la prise suivante.`,
      safety: isDarija
        ? `احتياطات السلامة والموانع : هاد الدوا ممنوع قطعا إلا عندك حساسية من مكوناتو. وإلا حسيتي ب تنفاخ ف الشفايف واللسان، ولا صفورية ف العينين ولا طفح جلدي خطير، وقف الدوا وتصل ف الحين برقم الإسعاف.`
        : isAr
        ? `موانع الاستعمال والتحذيرات: ممنوع في حال وجود حساسية مسبقة. أوقف العلاج فوراً واتصل بالإسعاف عند ظهور أي تورم في الوجه أو الشفتين أو طفح جلدي حاد أو يرقان.`
        : isEn
        ? `Safety warnings: Strictly contraindicated in case of known allergy. Stop treatment immediately and call emergency services if you experience facial swelling, severe rash, or jaundice.`
        : `Sécurité et contre-indications : Strictement contre-indiqué en cas d'allergie connue. Arrêtez le traitement et contactez les secours d'urgence en cas de gonflement du visage ou de jaunisse.`,
      faq: isDarija
        ? `ف الحياة اليومية : تقدر تسوݣ الطوموبيل وتخدم عادي. شرب الدوا ديما مع الما الصافي، وبعد من المونادا والعصير الحامض. تقدر تاخد دوليبران إلا ضرك راسك بأمان تام.`
        : isAr
        ? `في الحياة اليومية: القيادة وممارسة العمل آمنة تماماً. تناول الدواء دائماً بالماء النقي وتجنب المشروبات الغازية. يمكنك تناول الباراسيتامول بأمان تام.`
        : isEn
        ? `Daily living guidance: Driving and daily work are completely safe. Always take with plain water, avoiding sodas. Paracetamol can be safely taken for pain relief.`
        : `Vie quotidienne : La conduite est autorisée. Prenez toujours votre comprimé avec de l'eau plate en évitant les sodas. Vous pouvez associer du paracétamol en toute sécurité.`,
      notice: isDarija
        ? `الورقة الرسمية للدوا مصادق عليها من وزارة الصحة، وفيها جميع التفاصيل الصيدلانية الدقيقة والجرعات المعتمدة قانونيا.`
        : isAr
        ? `النشرة الرسمية معتمدة من وزارة الصحة ومديرية الأدوية والصيدلة، وتتضمن كافة المعايير الصيدلانية والجرعات القانونية المصادق عليها.`
        : isEn
        ? `The official leaflet is certified by regulatory health authorities and contains full pharmacological monography and approved dosages.`
        : `La notice officielle est visée par le Ministère de la Santé (AMM/DMP) et regroupe l'ensemble des données pharmacologiques et posologiques validées.`,
    },
  };
}
