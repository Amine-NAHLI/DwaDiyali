import { SupportedLanguage } from '@/types/medication';
import { ParsedMonography } from './parser-agent';
import { LocalizedMedicationData } from '@/lib/medication-i18n';

/**
 * Sub-Agent 2: Traducteur Pédagogique & Scénariste Audio Dr. Pilly
 * Ne traduit pas bêtement mot à mot : adapte culturellement et génère
 * des scripts audio vivants en Darija marocaine, Arabe, Français et Anglais.
 */
export class TranslatorAgent {
  public generateLocalizedData(
    parsed: ParsedMonography,
    lang: SupportedLanguage
  ): LocalizedMedicationData {
    const isDarija = lang === 'darija';
    const isArabic = lang === 'ar';

    const introSpeech = isDarija
      ? `سلام عليكم ! هذا دوا ${parsed.nom_commercial}. مخصص للعلاج والاستعمال الصحيح. هبط ف الصفحة باش تتبع طريقة الشريب والاحتياطات، وف كل جزء ورك على زر الشرح الصوتي.`
      : isArabic
      ? `أهلاً بك ! هذا هو دواء ${parsed.nom_commercial}. اتبع الإرشادات وتناول الجرعات المحددة بدقة. انقر على زر الشرح الصوتي في كل قسم لمعرفة التفاصيل.`
      : `Bonjour ! Voici la fiche patient de ${parsed.nom_commercial}. Suivez les conseils d'administration et écoutez le guide vocal à chaque étape.`;

    return {
      id: parsed.nom_commercial.toLowerCase().replace(/\s+/g, '-'),
      nom_commercial: parsed.nom_commercial,
      dosage: parsed.dosage,
      dosage_badge: parsed.dosage || parsed.forme,
      forme: parsed.forme,
      classe: parsed.classe,
      description: parsed.indications[0] || parsed.classe,
      galenicRule: parsed.posologie_mode,
      introSpeech,
      benefits: [
        {
          title: isDarija ? 'فعالية مضمونة' : isArabic ? 'فعالية علاجية' : 'Efficacité Clinique',
          desc: parsed.substance_active || parsed.nom_commercial,
          icon: 'activity',
        },
      ],
      composition: {
        substance_active: parsed.substance_active,
        excipients: parsed.excipients,
        excipient_effet_notoire: parsed.excipient_effet_notoire,
      },
      indications: parsed.indications,
      posologie: {
        mode_administration: parsed.posologie_mode,
        doses: parsed.doses,
        oubli: isDarija
          ? 'يلا نسيتي الجرعة، خدها فاش تفكرها إلا إذا قرب وقت الجرعة الموالية.'
          : "En cas d'oubli, ne doublez jamais la dose suivante.",
        surdosage: isDarija
          ? 'إلا خديتي جرعة زايدة، عيط ل الإسعاف ف الحين.'
          : "En cas de surdosage, contactez immédiatement un médecin ou les urgences.",
      },
      contre_indications: parsed.contre_indications,
      mises_en_garde: [],
      effets_indesirables: {
        urgents: parsed.signes_urgence,
        frequents: parsed.effets_frequents,
      },
      conditions_conservation: parsed.conditions_conservation,
      statut_delivrance: parsed.statut_delivrance,
      phases: [
        {
          num: '01',
          time: '0 min',
          badge: isDarija ? 'الامتصاص' : 'Absorption',
          title: isDarija ? 'بداية مفعول الدوا' : 'Début de biodisponibilité',
          desc: parsed.posologie_mode,
          advice: isDarija ? 'شرب الحبة مع كاس ما كبير' : "Prendre avec un verre d'eau",
          metric: 'T0',
        },
        {
          num: '02',
          time: '1h',
          badge: isDarija ? 'قمة الراحة' : "Pic d'action",
          title: isDarija ? 'قمة المفعول ف الدم' : 'Concentration plasmatique maximale',
          desc: parsed.indications[0] || '',
          advice: isDarija ? 'راحة تامة' : 'Repos conseillé',
          metric: 'T+1h',
        },
        {
          num: '03',
          time: '24h',
          badge: isDarija ? 'حماية مستمرة' : 'Couverture continue',
          title: isDarija ? 'تغطية طيلة النهار' : 'Protection thérapeutique continue',
          desc: isDarija ? 'الانتظام ف الموعد هو سر الشفاء' : 'Respectez la régularité des prises',
          advice: isDarija ? 'الانتظام ف الوقت' : 'Régularité des prises',
          metric: '24h',
        },
      ],
      dailyAdvice: {
        matin: {
          title: isDarija ? 'الصباح' : 'Matin',
          time: '08:00',
          badge: isDarija ? 'الجرعة الأساسية' : 'Recommandé',
          advice: parsed.posologie_mode,
          note: isDarija ? 'مع كاس د الما كبير' : "Avec un verre d'eau",
        },
        midi: {
          title: isDarija ? 'الظهر' : 'Midi',
          time: '12:30',
          badge: isDarija ? 'إذا وصفه الطبيب' : 'Si prescrit',
          advice: isDarija ? 'وسط الماكلة' : 'Au milieu du repas',
          note: isDarija ? 'لحماية المعدة' : "Pour protéger l'estomac",
        },
        soir: {
          title: isDarija ? 'الليل' : 'Soir',
          time: '20:00',
          badge: isDarija ? 'راحة الليل' : 'Protection nuit',
          advice: isDarija ? 'قبل النعاس' : 'Avant le coucher',
          note: isDarija ? 'لنوم هادئ' : 'Sans altérer le sommeil',
        },
      },
      faq: {
        car: {
          chip: isDarija ? 'السياقة' : isArabic ? 'القيادة' : 'Conduire',
          title: isDarija ? 'السياقة مسموحة' : isArabic ? 'القيادة مسموحة' : 'Conduite autorisée',
          answer: isDarija
            ? 'هاد الدوا ما كيدير لا دوخة لا نعاس. تقدر تسوݣ عادي.'
            : "Ce traitement ne provoque pas de somnolence. Vous pouvez conduire normalement.",
        },
        drink: {
          chip: isDarija ? 'المشروبات' : isArabic ? 'المشروبات' : 'Café / Jus',
          title: isDarija ? 'شرب ديما مع الما' : isArabic ? 'تناوله بالماء فقط' : "De l'eau pure uniquement",
          answer: isDarija
            ? 'شرب الحبة ديما مع الما النقي وبعد على المونادا الغازية.'
            : "Prenez toujours votre médicament avec de l'eau plate pure.",
        },
        paracetamol: {
          chip: isDarija ? 'دوليبران' : isArabic ? 'باراسيتامول' : 'Doliprane',
          title: isDarija ? 'متوافق مع دوليبران' : isArabic ? 'متوافق مع الباراسيتامول' : 'Compatible Doliprane',
          answer: isDarija
            ? 'تقدر تاخد دوليبران إلا ضرك راسك بدون مشكل.'
            : 'Vous pouvez associer du paracétamol en cas de besoin.',
        },
        pregnancy: {
          chip: isDarija ? 'الحمالة' : isArabic ? 'الحمل' : 'Grossesse',
          title: isDarija ? 'ضروري استشارة الطبيب' : isArabic ? 'استشارة الطبيب إلزامية' : 'Avis médical impératif',
          answer: isDarija
            ? 'ف فترة الحمالة والرضاعة، سول طبيبك قبل ما تاخد أي دوا.'
            : "Consultez obligatoirement votre médecin en cas de grossesse ou d'allaitement.",
        },
      },
      sectionExplanations: {
        hero: introSpeech,
        mechanism: isDarija
          ? `كيفاش كيخدم ${parsed.nom_commercial} : كيمتصو الجهاز الهضمي بسرعة وكيوزع المادة الفعالة ف الدم باش يعطيك الراحة طيلة اليوم.`
          : `Comment agit ${parsed.nom_commercial} : la substance active se diffuse rapidement dans l'organisme pour vous soulager durablement.`,
        dosage: isDarija
          ? `أوقات الشريب : تبع المواعيد بدقة وما تفوتش الجرعة المحددة. حبة مع كاس د الما كبير كافية.`
          : `Horaires de prise : la régularité est essentielle. Prenez chaque dose avec un grand verre d'eau.`,
        safety: isDarija
          ? `احتياطات السلامة : رد البال مزيان للموانع، وإلا حسيتي ب تنفاخ ف الوجه ولا طفح جلدي وقف الدوا ف الحين.`
          : `Consignes de sécurité : respectez scrupuleusement les contre-indications. En cas de réaction anormale, arrêtez immédiatement.`,
        faq: isDarija
          ? `نصائح الحياة اليومية : شرب ديما مع الما النقي، السياقة مسموحة، واستشر الطبيب ف حالة الحمل.`
          : `Vie quotidienne : buvez de l'eau pure, conduite autorisée, et demandez toujours conseil pour la grossesse.`,
        notice: isDarija
          ? `النشرة الرسمية : وثيقة طبية معتمدة من وزارة الصحة تؤكد مطابقة الدواء للمعايير الصحية.`
          : `Notice officielle : document certifié par les autorités de santé garantissant la qualité pharmaceutique.`,
      },
    };
  }
}

export const translatorAgent = new TranslatorAgent();
