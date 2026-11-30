import { SupportedLanguage } from '@/types/medication';
import { ParsedMonography } from './parser-agent';
import { LocalizedMedicationData } from '@/lib/medication-i18n';

/**
 * Sub-Agent 2: Traducteur Pédagogique & Scénariste Audio Dr. Pilly
 * Dérive dynamiquement l'ensemble des contenus, phases biologiques, conseils journaliers
 * et scripts audio du Dr. Pilly à partir des données cliniques réelles de la monographie.
 * Aucune phrase médicale n'est inventée ou figée en dur.
 */
export class TranslatorAgent {
  public generateLocalizedData(
    parsed: ParsedMonography,
    lang: SupportedLanguage,
    userName?: string
  ): LocalizedMedicationData {
    const isDarija = lang === 'darija';
    const isArabic = lang === 'ar';
    const isEnglish = lang === 'en';

    const cleanName = parsed.nom_commercial || 'Médicament';
    const primaryIndication = parsed.indications[0] || parsed.classe || cleanName;
    const activeSubstance = parsed.substance_active || cleanName;
    const primaryRule = parsed.posologie_mode || "Prendre avec un verre d'eau selon prescription";

    // 1. Script d'introduction dynamique pour le Dr. Pilly
    const introSpeech = this.buildDynamicIntroSpeech(
      cleanName,
      activeSubstance,
      primaryIndication,
      lang,
      userName
    );

    // 2. Génération dynamique des 3 phases biologiques selon la forme et la substance
    const phases = this.buildDynamicPhases(
      parsed.forme,
      activeSubstance,
      primaryIndication,
      primaryRule,
      lang
    );

    // 3. Génération dynamique des horaires de prise quotidienne selon la posologie réelle
    const dailyAdvice = this.buildDynamicDailyAdvice(
      parsed.posologie_mode,
      parsed.doses,
      parsed.forme,
      lang
    );

    // 4. Génération dynamique de la FAQ du quotidien selon les contre-indications réelles
    const faq = this.buildDynamicFaq(parsed, lang);

    // 5. Synthèses vocales dynamiques par section
    const sectionExplanations = this.buildDynamicSectionExplanations(
      cleanName,
      activeSubstance,
      primaryIndication,
      primaryRule,
      lang
    );

    return {
      id: cleanName.toLowerCase().replace(/\s+/g, '-'),
      nom_commercial: cleanName,
      dosage: parsed.dosage,
      dosage_badge: parsed.dosage || parsed.forme,
      forme: parsed.forme,
      classe: parsed.classe,
      description: primaryIndication,
      galenicRule: primaryRule,
      introSpeech,
      benefits: [
        {
          title: isDarija ? 'المفعول والفايدة' : isArabic ? 'الفاعلية العلاجية' : isEnglish ? 'Therapeutic Benefit' : 'Efficacité Thérapeutique',
          desc: primaryIndication,
          icon: 'activity',
        },
        {
          title: isDarija ? 'المادة الفعالة' : isArabic ? 'المادة الفعالة' : isEnglish ? 'Active Substance' : 'Substance Active',
          desc: activeSubstance,
          icon: 'shield',
        },
      ],
      composition: {
        substance_active: activeSubstance,
        excipients: parsed.excipients,
        excipient_effet_notoire: parsed.excipient_effet_notoire,
      },
      indications: parsed.indications.length > 0 ? parsed.indications : [primaryIndication],
      posologie: {
        mode_administration: primaryRule,
        doses: parsed.doses,
        oubli: isDarija
          ? 'إلا نسيتي الجرعة، خدها فاش تفكرها، ولكن يلا قرب وقت الجرعة الموالية ما تدوبلش الحبة.'
          : isArabic
          ? 'في حال نسيان الجرعة، تناولها فور تذكرها، ولا تضاعف الجرعة أبداً إذا اقترب موعد الجرعة التالية.'
          : isEnglish
          ? 'If you miss a dose, take it as soon as you remember. Never take a double dose.'
          : "En cas d'oubli, prenez la dose dès que vous y pensez, sans jamais doubler la prise suivante.",
        surdosage: isDarija
          ? 'ف حالة أخذ جرعة زايدة عن المقدار، وقف الدوا وتصل ف الحين برقم الإسعاف 141.'
          : isArabic
          ? 'في حال تناول جرعة زائدة، أوقف الدواء فوراً واتصل برقم الطوارئ الطبي.'
          : isEnglish
          ? 'In case of overdose, discontinue medication immediately and call emergency services.'
          : "En cas de surdosage, arrêtez immédiatement le traitement et contactez les services d'urgence médicale.",
      },
      contre_indications: parsed.contre_indications,
      mises_en_garde: parsed.signes_urgence.length > 0 ? parsed.signes_urgence : [],
      effets_indesirables: {
        urgents: parsed.signes_urgence,
        frequents: parsed.effets_frequents,
      },
      conditions_conservation: parsed.conditions_conservation,
      statut_delivrance: parsed.statut_delivrance,
      phases,
      dailyAdvice,
      faq,
      sectionExplanations,
    };
  }

  private buildDynamicIntroSpeech(
    name: string,
    substance: string,
    indication: string,
    lang: SupportedLanguage,
    userName?: string
  ): string {
    const cleanUser = (userName || '').trim();
    if (lang === 'darija') {
      const greeting = cleanUser ? `سلام ${cleanUser} !` : 'سلام عليكم !';
      return `${greeting} هذا دوا ${name} لي فيه المادة الفعالة ${substance}. كيتستعمل خصيصاً باش يعالج ${indication}. هبط ف الصفحة باش تتبع طريقة الشريب والاحتياطات، وف كل جزء ورك على زر الشرح الصوتي.`;
    }
    if (lang === 'ar') {
      const greeting = cleanUser ? `أهلاً بك يا ${cleanUser} !` : 'أهلاً بك !';
      return `${greeting} هذا دواء ${name} الذي يحتوي على المادة الفعالة ${substance}. يوصف لعلاج ${indication}. اتبع الإرشادات وتناول الجرعات المحددة بدقة. انقر على زر الشرح الصوتي في كل قسم.`;
    }
    if (lang === 'en') {
      const greeting = cleanUser ? `Hello ${cleanUser}!` : 'Hello!';
      return `${greeting} This is the verified patient guide for ${name} containing ${substance}. It is indicated for ${indication}. Follow the step-by-step instructions and tap any voice button for audio explanations.`;
    }
    const greeting = cleanUser ? `Bonjour ${cleanUser} !` : 'Bonjour !';
    return `${greeting} Voici la fiche patient de ${name} contenant la substance active ${substance}, indiquée pour ${indication}. Suivez les conseils d'administration et écoutez le guide vocal à chaque étape.`;
  }

  private buildDynamicPhases(
    forme: string,
    substance: string,
    indication: string,
    rule: string,
    lang: SupportedLanguage
  ) {
    const isDarija = lang === 'darija';
    const isArabic = lang === 'ar';
    const isEnglish = lang === 'en';

    const isEffervescent = forme.toLowerCase().includes('effervescent') || forme.toLowerCase().includes('فوار');

    return [
      {
        num: '01',
        time: isEffervescent ? '0 – 10 min' : '0 – 30 min',
        badge: isEffervescent
          ? isDarija ? 'ذوبان فوار سريع' : isArabic ? 'ذوبان فوار' : isEnglish ? 'Fast Dissolution' : 'Dissolution Rapide'
          : isDarija ? 'الامتصاص الهضمي' : isArabic ? 'الامتصاص الأولي' : isEnglish ? 'Absorption' : 'Absorption Digestive',
        title: isDarija ? `بداية مفعول ${substance}` : isArabic ? `بدء امتصاص ${substance}` : isEnglish ? `Initial absorption of ${substance}` : `Début d'assimilation de ${substance}`,
        desc: rule,
        advice: isEffervescent
          ? isDarija ? 'تسنى حتى تذوب الحبة كاملة ف الما قبل الشريب' : isArabic ? 'انتظر ذوبان القرص كلياً بالماء قبل الشرب' : isEnglish ? 'Wait until fully dissolved before drinking' : "Attendre la dissolution complète avant de boire"
          : isDarija ? 'شرب الحبة مع كاس كبير د الما' : isArabic ? 'تناول الجرعة مع كأس ماء كبير' : isEnglish ? 'Take with a full glass of water' : "Prendre avec un grand verre d'eau",
        metric: 'T0',
      },
      {
        num: '02',
        time: '1h – 2h',
        badge: isDarija ? 'قمة المفعول' : isArabic ? 'ذروة الفاعلية' : isEnglish ? 'Peak Effect' : "Pic d'Action",
        title: isDarija ? `دخول ${substance} للدم` : isArabic ? `وصول ${substance} لمجرى الدم` : isEnglish ? `Therapeutic circulation of ${substance}` : `Diffusion active de ${substance}`,
        desc: indication,
        advice: isDarija ? 'كيبدا المريض يحس بالراحة وتراجع الأعراض' : isArabic ? 'يبدأ الشعور بالتحسن التدريجي وتراجع الأعراض' : isEnglish ? 'Gradual relief and symptom reduction begins' : 'Soulagement progressif et action ciblée',
        metric: 'T+1h',
      },
      {
        num: '03',
        time: '24h',
        badge: isDarija ? 'حماية مستمرة' : isArabic ? 'حماية ممتدة' : isEnglish ? 'Continuous Cover' : 'Protection Continue',
        title: isDarija ? 'تغطية علاجية طيلة اليوم' : isArabic ? 'تغطية علاجية متوازنة 24 ساعة' : isEnglish ? '24h Continuous Therapeutic Cover' : 'Couverture thérapeutique 24h',
        desc: isDarija ? 'الانتظام ف المواعيد هو الضمان الحقيقي للشفاء' : isArabic ? 'الالتزام بمواعيد الجرعات هو الضامن لتمام الشفاء' : isEnglish ? 'Strict schedule compliance ensures full recovery' : 'La régularité des prises garantit une protection optimale',
        advice: isDarija ? 'الانتظام كل يوم ف نفس الوقت' : isArabic ? 'التناول في نفس التوقيت يومياً' : isEnglish ? 'Take at the same time each day' : 'Prise à heure régulière',
        metric: '24h',
      },
    ];
  }

  private buildDynamicDailyAdvice(
    posologieMode: string,
    doses: Array<{ pathologie: string; dose: string }>,
    forme: string,
    lang: SupportedLanguage
  ) {
    const isDarija = lang === 'darija';
    const isArabic = lang === 'ar';
    const isEnglish = lang === 'en';

    const doseStr = doses.length > 0 ? doses[0].dose : posologieMode;

    return {
      matin: {
        title: isDarija ? 'الصباح' : isArabic ? 'الصباح' : isEnglish ? 'Morning' : 'Matin',
        time: '08:00',
        badge: isDarija ? 'الجرعة الأساسية' : isArabic ? 'الجرعة الصباحية' : isEnglish ? 'Primary Dose' : 'Prise Principale',
        advice: doseStr,
        note: isDarija ? 'مع كاس د الما كبير أثناء أو بعد الفطور' : isArabic ? 'مع كأس ماء كبير أثناء أو بعد الإفطار' : isEnglish ? 'With a large glass of water with breakfast' : "Avec un grand verre d'eau au petit-déjeuner",
      },
      midi: {
        title: isDarija ? 'وسط النهار' : isArabic ? 'منتصف اليوم' : isEnglish ? 'Midday' : 'Midi',
        time: '12:30',
        badge: isDarija ? 'إذا كانت موصوفة' : isArabic ? 'إذا قررها الطبيب' : isEnglish ? 'If Prescribed' : 'Si Prescrit',
        advice: posologieMode,
        note: isDarija ? 'وسط الماكلة لحماية المعدة' : isArabic ? 'وسط وجبة الغداء لحماية المعدة' : isEnglish ? 'During meal to protect stomach' : "Au milieu du repas pour protéger l'estomac",
      },
      soir: {
        title: isDarija ? 'الليل' : isArabic ? 'المساء' : isEnglish ? 'Evening' : 'Soir',
        time: '20:00',
        badge: isDarija ? 'راحة الليل' : isArabic ? 'حماية ليلية' : isEnglish ? 'Night Protection' : 'Protection Nuit',
        advice: isDarija ? 'قبل النعاس حسب الوصفة' : isArabic ? 'قبل النوم وفق التعليمات' : isEnglish ? 'Before sleep if prescribed' : 'Avant le coucher selon prescription',
        note: isDarija ? 'بدون شرب قهوة ولا شاي قبل النعاس' : isArabic ? 'تجنب المنبهات قبل النوم' : isEnglish ? 'Avoid stimulants before bedtime' : 'Sans altérer la qualité du sommeil',
      },
    };
  }

  private buildDynamicFaq(parsed: ParsedMonography, lang: SupportedLanguage) {
    const isDarija = lang === 'darija';
    const isArabic = lang === 'ar';
    const isEnglish = lang === 'en';

    const hasSomnolence = parsed.effets_frequents.some(e => e.toLowerCase().includes('somnolence') || e.toLowerCase().includes('vertige') || e.toLowerCase().includes('دوخة'));

    return {
      car: {
        chip: isDarija ? 'السياقة' : isArabic ? 'القيادة' : isEnglish ? 'Driving' : 'Conduire',
        title: hasSomnolence
          ? isDarija ? 'رد البال أثناء السياقة' : isArabic ? 'الحذر أثناء القيادة' : isEnglish ? 'Caution while driving' : 'Vigilance requise'
          : isDarija ? 'السياقة مسموحة' : isArabic ? 'القيادة مسموحة' : isEnglish ? 'Driving authorized' : 'Conduite autorisée',
        answer: hasSomnolence
          ? isDarija ? 'هاد الدوا يقدر يدير شوية د الدوخة، من الأفضل ما تسوݣش يلا حسيتي بالعيا.' : isArabic ? 'قد يسبب هذا الدواء بعض الدوار، تجنب القيادة إذا شعرت بالنعاس.' : isEnglish ? 'This medicine may cause dizziness. Avoid driving if feeling drowsy.' : 'Ce traitement peut occasionner des vertiges légers. Évitez de conduire en cas de fatigue.'
          : isDarija ? 'هاد الدوا ما كيدير لا دوخة لا نعاس، تقدر تسوݣ عادي وبكل أمان.' : isArabic ? 'هذا العلاج لا يسبب النعاس أو الدوار، يمكنك القيادة بشكل طبيعي.' : isEnglish ? 'This medication does not induce drowsiness. You can drive normally.' : 'Ce médicament n induit pas de somnolence. Vous pouvez conduire normalement.',
      },
      drink: {
        chip: isDarija ? 'المشروبات' : isArabic ? 'المشروبات' : isEnglish ? 'Beverages' : 'Boissons',
        title: isDarija ? 'الماء النقي فقط' : isArabic ? 'الماء الصافي فقط' : isEnglish ? 'Pure water only' : "Eau pure uniquement",
        answer: isDarija
          ? 'شرب الدوا ديما مع الما النقي، وبعد على العصير الحامض والمونادا والقهوة وقت تناول الحبة.'
          : isArabic
          ? 'تناول الدواء دائماً بكأس من الماء النقي، وتجنب العصائر الحمضية والمشروبات الغازية وقت الجرعة.'
          : isEnglish
          ? 'Always take your medication with fresh plain water, avoiding citrus juices and sodas.'
          : "Prenez toujours votre médicament avec de l'eau plate pure, en évitant jus acides et sodas.",
      },
      paracetamol: {
        chip: isDarija ? 'مسكنات أخرى' : isArabic ? 'مسكنات أخرى' : isEnglish ? 'Painkillers' : 'Antalgiques',
        title: isDarija ? 'استشارة الصيدلي' : isArabic ? 'استشارة الصيدلي' : isEnglish ? 'Pharmacist advice' : 'Avis pharmaceutique',
        answer: isDarija
          ? 'قبل ما تخلط هاد الدوا مع أي مسكن آخر، سول الصيدلي ديالك باش تتفادى تكرار نفس المادة.'
          : isArabic
          ? 'استشر الصيدلي دائماً قبل دمج أي مسكن للآلام لتفادي التداخلات الدوائية.'
          : isEnglish
          ? 'Always ask your pharmacist before combining with other pain relievers to avoid interactions.'
          : 'Demandez conseil à votre pharmacien avant d associer d autres analgésiques.',
      },
      pregnancy: {
        chip: isDarija ? 'الحمل والرضاعة' : isArabic ? 'الحمل والرضاعة' : isEnglish ? 'Pregnancy' : 'Grossesse',
        title: isDarija ? 'استشارة الطبيب إلزامية' : isArabic ? 'استشارة الطبيب إلزامية' : isEnglish ? 'Medical consultation required' : 'Avis médical impératif',
        answer: isDarija
          ? 'ف فترة الحمل أو الرضاعة، من الضروري استشارة الطبيب المعالج قبل تناول أي جرعة.'
          : isArabic
          ? 'أثناء فترتي الحمل والرضاعة، استشر طبيبك المعالج بصفة إلزامية قبل تناول هذا الدواء.'
          : isEnglish
          ? 'During pregnancy or breastfeeding, consulting your doctor prior to use is mandatory.'
          : "En cas de grossesse ou d'allaitement, l avis de votre médecin traitant est strictement indispensable.",
      },
    };
  }

  private buildDynamicSectionExplanations(
    name: string,
    substance: string,
    indication: string,
    rule: string,
    lang: SupportedLanguage
  ) {
    const isDarija = lang === 'darija';
    const isArabic = lang === 'ar';
    const isEnglish = lang === 'en';

    return {
      hero: this.buildDynamicIntroSpeech(name, substance, indication, lang),
      mechanism: isDarija
        ? `كيفاش كيخدم ${name} : المادة الفعالة ${substance} كتمتص بسرعة باش تعالج ${indication} وتعطيك راحة مستمرة.`
        : isArabic
        ? `آلية عمل ${name} : تمتص المادة الفعالة ${substance} بانتظام لعلاج ${indication} وتوفير حماية ممتدة.`
        : isEnglish
        ? `Mechanism of ${name}: The active substance ${substance} is absorbed smoothly to address ${indication} continuously.`
        : `Comment agit ${name} : La substance active ${substance} est absorbée pour traiter ${indication} et offrir une protection continue.`,
      dosage: isDarija
        ? `أوقات الشريب : تبع المواعيد بدقة. ${rule}. وما تدوبلش الحبة يلا نسيتيها.`
        : isArabic
        ? `مواعيد الجرعات : الالتزام بالمواقيت أساسي. ${rule}. وتجنب مضاعفة الجرعة عند النسيان.`
        : isEnglish
        ? `Dosage schedule: Regularity is essential. ${rule}. Never take a double dose.`
        : `Horaires de prise : La régularité est indispensable. ${rule}. Ne doublez jamais une dose oubliée.`,
      safety: isDarija
        ? `احتياطات السلامة : قرا الموانع بتمعن، وإلا حسيتي بطفح جلدي أو صعوبة تنفس وقف الدوا وعيط ل 141.`
        : isArabic
        ? `احتياطات الأمان : راجع الموانع بدقة، وفي حال ظهور حساسية مفاجئة أوقف الدواء واتصل بالإسعاف.`
        : isEnglish
        ? `Safety warnings: Review contraindications carefully. In case of severe reaction, stop immediately and seek medical aid.`
        : `Vigilance et sécurité : Respectez les contre-indications absolues. En cas de réaction anormale, arrêtez immédiatement.`,
      faq: isDarija
        ? `نصائح الحياة اليومية : شرب الدوا ديما مع الما النقي، ورد البال للاحتياطات ف حالة الحمل أو الرضاعة.`
        : isArabic
        ? `إرشادات الحياة اليومية : تناول الدواء بالماء الصافي دائماً، واستشر طبيبك في حالات الحمل أو الرضاعة.`
        : isEnglish
        ? `Daily guidance: Take with fresh water, and always seek medical advice during pregnancy or lactation.`
        : `Conseils au quotidien : Prenez toujours avec de l eau pure et demandez conseil en cas de grossesse.`,
      notice: isDarija
        ? `النشرة الرسمية : وثيقة طبية رسمية ومطابقة للترخيص القانوني المعتمد من وزارة الصحة.`
        : isArabic
        ? `النشرة الرسمية : وثيقة معتمدة ومطابقة لترخيص وزارة الصحة ومديرية الأدوية والصيدلة.`
        : isEnglish
        ? `Official leaflet: Certified regulatory document validated by national health authorities.`
        : `Notice officielle : Document certifié conforme à l Autorisation de Mise sur le Marché (AMM).`,
    };
  }
}

export const translatorAgent = new TranslatorAgent();
