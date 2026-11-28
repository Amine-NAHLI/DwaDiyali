'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useApp } from '@/lib/app-state';
import { Medication, SupportedLanguage } from '@/types/medication';
import { audioManager } from '@/lib/audio';
import medicamentsData from '@/data/medicaments.json';
import Interactive3DPill from '@/components/Interactive3DPill';
import FreeRoamingMascot from '@/components/FreeRoamingMascot';
import {
  ArrowLeft,
  Clock,
  Shield,
  AlertTriangle,
  FileText,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sun,
  Moon,
  Ban,
  CheckCircle2,
  Activity,
  Sparkles,
  Pill,
  Headphones,
  HelpCircle,
  Car,
  Coffee,
  Baby,
  PhoneCall,
  X,
  Search,
  Printer,
  ChevronDown,
  ChevronUp,
  Info,
  ShieldAlert,
} from 'lucide-react';

type BentoFocus = 'welcome' | 'dosage' | 'shield' | 'action' | 'effects' | 'compatibility';

function NoticeDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { language, selectedMedication } = useApp();

  const medications: Medication[] = (medicamentsData as any).medicaments;
  const medId = params?.id as string;

  const [medication, setMedication] = useState<Medication>(() => {
    if (selectedMedication && selectedMedication.id === medId) {
      return selectedMedication;
    }
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('current_medication');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.id === medId || !medId) return parsed;
        } catch {}
      }
    }
    return medications.find(m => m.id === medId) || selectedMedication || medications[0];
  });

  useEffect(() => {
    if (selectedMedication && selectedMedication.id === medId) {
      setMedication(selectedMedication);
      return;
    }
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('current_medication');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.id === medId) {
            setMedication(parsed);
            return;
          }
        } catch {}
      }
    }
    if (medId && !medications.some(m => m.id === medId)) {
      fetch(`/api/analyze-medication?id=${medId}`)
        .then(res => res.json())
        .then(data => {
          if (data.medication) setMedication(data.medication);
        })
        .catch(() => {});
    }
  }, [medId, selectedMedication]);

  // UI Interactive States
  const [bentoFocus, setBentoFocus] = useState<BentoFocus>('welcome');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [isNoticeDrawerOpen, setIsNoticeDrawerOpen] = useState(false);
  const [noticeSearchQuery, setNoticeSearchQuery] = useState('');
  const [expandedSection, setExpandedSection] = useState<string | null>('composition');

  // Bento Interactive States
  const [timelineHour, setTimelineHour] = useState<number>(8); // 8h default
  const [timeActionProgress, setTimeActionProgress] = useState<number>(1); // 1h default
  const [activeShieldZone, setActiveShieldZone] = useState<'safe' | 'caution' | 'danger'>('danger');
  const [activeSituation, setActiveSituation] = useState<'car' | 'drink' | 'paracetamol' | 'pregnancy'>('drink');
  const [companionMode, setCompanionMode] = useState<'3d' | 'avatar'>('avatar');

  const activeLang: SupportedLanguage = language || 'fr';
  const isRTL = activeLang === 'ar' || activeLang === 'darija';
  const isDangerUniverse = bentoFocus === 'shield' && activeShieldZone === 'danger';

  // 3D Pill Configuration
  const getPillConfig = () => {
    if (medication.id.includes('raciper')) {
      return { colorA: 0x854d0e, colorB: 0x94a3b8, shape: 'capsule' as const };
    }
    if (medication.id.includes('effipred')) {
      return { colorA: 0xffffff, colorB: 0xf1f5f9, shape: 'effervescent' as const };
    }
    if (medication.id.includes('difal')) {
      return { colorA: 0xea580c, colorB: 0xf97316, shape: 'tablet' as const };
    }
    if (medication.id.includes('ixor')) {
      return { colorA: 0x38bdf8, colorB: 0xffffff, shape: 'effervescent' as const };
    }
    if (medication.id.includes('magfil')) {
      return { colorA: 0xeab308, colorB: 0xfef08a, shape: 'effervescent' as const };
    }
    return { colorA: 0x0284c7, colorB: 0xffffff, shape: 'capsule' as const };
  };

  const pillConfig = getPillConfig();

  // Dynamic Context-Aware Doctor Speech Generator
  const getContextualSpeech = (): string => {
    const medName = medication.nom_commercial;
    const isRaciper = medication.id.includes('raciper');
    const isEffipred = medication.id.includes('effipred');
    const isDifal = medication.id.includes('difal');
    const isIxor = medication.id.includes('ixor');
    const isMagfil = medication.id.includes('magfil');

    if (activeLang === 'fr') {
      switch (bentoFocus) {
        case 'welcome':
          if (isRaciper) {
            return "Bonjour ! Je suis Dr. Pilly. Bienvenue sur votre tableau de bord interactif pour RACIPER 20 milligrammes. Ce traitement protège votre estomac en diminuant l'acidité. Touchez les cartes pour découvrir vos horaires de prise, vos règles de sécurité et tester votre quotidien.";
          }
          if (isEffipred) {
            return "Bonjour ! Je suis Dr. Pilly. Voici le tableau de bord pour EFFIPRED 20 milligrammes, votre anti-inflammatoire stéroïdien. Règle d'or : prenez-le le matin au petit-déjeuner et ne stoppez jamais brutalement votre traitement.";
          }
          if (isDifal) {
            return "Bonjour ! Je suis Dr. Pilly. Voici le tableau de bord pour DIFAL 50 milligrammes, votre anti-inflammatoire et antalgique. Règle absolue : prenez-le toujours au cours d'un repas avec un grand verre d'eau.";
          }
          if (isIxor) {
            return "Bonjour ! Je suis Dr. Pilly. Voici votre tableau de bord pour IXOR 20 milligrammes en comprimés effervescents. Dissolvez le comprimé le matin dans un demi-verre d'eau pour stopper immédiatement les brûlures acides.";
          }
          if (isMagfil) {
            return "Bonjour ! Je suis Dr. Pilly. Voici votre tableau de bord pour MAGFIL Plus, votre complément en magnésium et vitamines B. Un comprimé effervescent chaque matin dans un grand verre d'eau vous redonne tonus et sérénité.";
          }
          return `Bonjour ! Je suis Dr. Pilly. Voici votre tableau de bord médical complet pour ${medName}. Explorez vos horaires, votre bouclier de sécurité et vos questions du quotidien.`;

        case 'dosage':
          if (timelineHour === 8) {
            return `Conseil du matin : Prenez votre ${medName} à huit heures au réveil avec un grand verre d'eau plate. Avalez le comprimé entier sans le croquer ni le mâcher.`;
          }
          if (timelineHour === 12) {
            return `Conseil du midi : Si votre posologie comporte une prise à midi, prenez votre dose au milieu du déjeuner pour protéger parfaitement votre muqueuse digestive.`;
          }
          return `Conseil du soir : Vous pouvez prendre votre dose à vingt heures. Elle assure une protection continue de votre estomac pendant votre nuit de repos.`;

        case 'shield':
          if (activeShieldZone === 'danger') {
            if (isRaciper || isIxor) {
              return `Alerte rouge absolue : Ne prenez jamais ${medName} avec le nelfinavir contre le VIH, ni en cas d'allergie connue aux inhibiteurs de la pompe à protons.`;
            }
            if (isEffipred) {
              return `Alerte rouge : EFFIPRED est strictement interdit en cas d'infection virale évolutive non traitée comme la varicelle ou le zona, et en cas de vaccin vivant récent.`;
            }
            if (isDifal) {
              return `Alerte rouge absolue : DIFAL est formellement interdit dès le cinquième mois de grossesse, en cas d'ulcère gastrique en évolution ou d'insuffisance cardiaque sévère.`;
            }
            return `Alerte rouge de sécurité : Respectez strictement les contre-indications absolues et prévenez immédiatement votre médecin en cas de doute.`;
          }
          if (activeShieldZone === 'caution') {
            return `Zone de vigilance : Signalez systématiquement à votre médecin ou pharmacien vos autres traitements en cours, notamment les anticoagulants ou médicaments pour le cœur.`;
          }
          return `Zone de sécurité : Ce médicament présente une très bonne tolérance générale. Vos activités quotidiennes et le travail sont autorisés en toute sérénité.`;

        case 'action':
          if (timeActionProgress === 0) {
            return `Phase 1 à quinze minutes : Le comprimé se dissout sans irriter l'œsophage et commence à cibler les cellules productrices d'acide.`;
          }
          if (timeActionProgress === 1) {
            return `Phase 2 à une heure : C'est le pic d'action. L'acidité gastrique chute de plus de quatre-vingts pour cent, vous apportant un soulagement immédiat des brûlures.`;
          }
          return `Phase 3 sur vingt-quatre heures : Une seule prise quotidienne garantit une protection continue de votre estomac pour favoriser sa cicatrisation.`;

        case 'effects':
          return `Triage des effets secondaires : Les troubles digestifs légers ou maux de tête sont bénins et s'estompent en quarante-huit heures. En revanche, si vous constatez une éruption cutanée sévère ou des yeux jaunes, stoppez le traitement et appelez sans attendre le 141.`;

        case 'compatibility':
          if (activeSituation === 'car') {
            return `Conduite de véhicule : Tout à fait autorisée. ${medName} ne provoque ni somnolence ni baisse de vos réflexes.`;
          }
          if (activeSituation === 'drink') {
            return `Boisson : Prenez toujours votre traitement avec de l'eau plate pure. Évitez les sodas très gazeux ou les jus d'agrumes acides au moment de la prise.`;
          }
          if (activeSituation === 'paracetamol') {
            return `Association Paracétamol : Totalement compatible sans danger. Vous pouvez prendre du Doliprane en cas de mal de tête ou de fièvre passagère.`;
          }
          return `Grossesse et maternité : Prudence absolue. Demandez impérativement le feu vert formel de votre médecin ou gynécologue avant toute prise.`;
      }
    } else if (activeLang === 'darija') {
      switch (bentoFocus) {
        case 'welcome':
          return `سلام عليكم ! أنا دكتور بيلي. ها هو الجدول التفاعلي ديال دوا ديالك ${medName}. كلشي مجموع هنا قدامك ف شاشة وحدة : وقتاش تاخدو، درع الأمان باش تحمي راسك، وأسئلة الحياة اليومية.`;
        case 'dosage':
          if (timelineHour === 8) {
            return `نصيحة الصباح : سرط الحبة ديال ${medName} كاملة مع كاس كبير د الما بلا ما تمضغها وبلا ما تفرتشها مع الصباح بكري.`;
          }
          if (timelineHour === 12) {
            return `نصيحة الغدا : يلا الطبيب قالك تاخدو ف الغدا، خدو ف وسط الماكلة باش يحمي المعدة مزيان.`;
          }
          return `نصيحة الليل : تقدر تاخدو ف الليل، كيحميك من طلوع الحموضة ف النعاس وما كيديرش الأرق.`;
        case 'shield':
          if (activeShieldZone === 'danger') {
            return `رد البال مزيان ! ممنوع تاخد هاد الدوا يلا عندك حساسية من أدوية المعدة، ولا كتاخد دوا نيلفينافير. يلا شاك ف شي حاجة سول الطبيب ف الحين.`;
          }
          if (activeShieldZone === 'caution') {
            return `احتياط مهم : علم ديما طبيبك ولا الصيدلي ب ݣاع الأدوية اللي كتاخد، خصوصا أدوية الدم والقلب.`;
          }
          return `أمان تام : هاد الدوا كيتستحمل مزيان، تقدر تسوݣ وتخدم عادي بلا ما يدير ليك الدوخة.`;
        case 'action':
          if (timeActionProgress === 0) {
            return `المرحلة اللولة ف ربع ساعة : الحبة كتوصل للمعدة وتبدا تخدم ف البلاصة.`;
          }
          if (timeActionProgress === 1) {
            return `المرحلة التانية ف ساعة : هنا كيوصل لأعلى مفعول، كينقص الحموضة بنسبة تمانين ف المية ويهنيك من الحريق.`;
          }
          return `المرحلة التالتة ف ربعة وعشرين ساعة : حبة وحدة كتحميك نهار كلو وكتعاون المعدة باش تبرا وتكمش القرحة.`;
        case 'effects':
          return `الأعراض الجانبية : شوية د الحريق الراس خفيف كيمشي ف يومين. ولكن يلا صفارو عينيك ولا حسيتي ب الحبوب مجهد، حبس الدوا وعيط ل 141 ف البلاصة.`;
        case 'compatibility':
          if (activeSituation === 'car') {
            return `السوݣان : مسموح تسوݣ عادي، هاد الدوا ما كيديرش النعاس وما كينقصش الشوفة والتركيز.`;
          }
          if (activeSituation === 'drink') {
            return `الشراب : شرب الدوا ديما مع كاس د الما العادي، وبعد من الموناضا والعصير الحامض وقت الشريب.`;
          }
          if (activeSituation === 'paracetamol') {
            return `الباراسيطامول : تقدر تاخد دوليبران يلا ضرك راسك، ما كاين حتى خطر ولا تعارض.`;
          }
          return `الحمل : ضروري تسولي الطبيب ديالك قبل ما تاخدي حتى حبة باش تحمي الجنين.`;
      }
    } else if (activeLang === 'ar') {
      switch (bentoFocus) {
        case 'welcome':
          return `مرحباً بك! أنا دكتور بيلي. هذا هو دليلك الطبي التفاعلي لدواء ${medName}. تجد هنا جدول الجرعات ودرع الأمان وتأثير الدواء خطوة بخطوة.`;
        case 'dosage':
          return `نصيحة الجرعة: ابتلع القرص كاملاً مع كأس ماء دون مضغه أو سحقه لضمان وصوله سليماً إلى المعدة.`;
        case 'shield':
          if (activeShieldZone === 'danger') {
            return `تحذير هام وموانع مطلقة: يُمنع تناول الدواء في حالة الحساسية المسبقة أو بالتزامن مع أدوية نيلفينافير.`;
          }
          return `احتياطات الأمان: أبلغ طبيبك عن كافة أدويتك الأخرى لضمان عدم حدوث أي تفاعل دوائي.`;
        case 'action':
          return `مفعول الدواء: يخفف إفراز الأحماض سريعاً ويمنحك راحة متواصلة على مدار أربع وعشرين ساعة.`;
        case 'effects':
          return `الأعراض الجانبية: الأعراض الخفيفة تزول سريعاً. في حال حدوث طفح جلدي أو اصفرار بالعينين، توقف عن الدواء واتصل بالطوارئ فوراً.`;
        case 'compatibility':
          return `الأسئلة اليومية: القيادة آمنة تماماً، ويجب تناول الدواء مع الماء النقي فقط. استشيري الطبيب دائماً في فترات الحمل.`;
      }
    } else {
      // English
      switch (bentoFocus) {
        case 'welcome':
          return `Hello! I am Dr. Pilly. Welcome to your unified interactive dashboard for ${medName}. Explore your 24-hour intake clock, multi-layer safety shield, and daily questions below.`;
        case 'dosage':
          return `Dosage tip: Swallow the tablet whole with a full glass of water without chewing or crushing to protect its gastro-resistant coat.`;
        case 'shield':
          if (activeShieldZone === 'danger') {
            return `Strict contraindications: Never take ${medName} with nelfinavir or if you have a known allergy to proton pump inhibitors.`;
          }
          return `Safety precautions: Always inform your doctor or pharmacist about other medications you take, especially blood thinners.`;
        case 'action':
          return `Living efficacy: Rapidly lowers gastric acid by over 80% within one hour and provides continuous 24-hour protection.`;
        case 'effects':
          return `Side effects triage: Mild symptoms resolve within 48 hours. If severe rash or jaundice occurs, stop treatment and call emergency 141.`;
        case 'compatibility':
          return `Daily compatibility: Driving is completely safe. Always take with plain water. Consult your physician during pregnancy.`;
      }
    }
  };

  const currentSpeech = getContextualSpeech();

  // Subscribe to audio manager state
  useEffect(() => {
    return audioManager.subscribeState((speaking) => {
      setIsSpeaking(speaking);
    });
  }, []);

  // When focus or parameters change, trigger voice if not muted
  useEffect(() => {
    if (!isMuted) {
      audioManager.speak(currentSpeech, activeLang, playbackSpeed);
    }
  }, [bentoFocus, timelineHour, activeShieldZone, timeActionProgress, activeSituation, activeLang, isMuted, playbackSpeed]);

  const handleToggleVoice = () => {
    if (isSpeaking) {
      audioManager.stop();
    } else {
      audioManager.speak(currentSpeech, activeLang, playbackSpeed);
    }
  };

  const handleReplayVoice = () => {
    audioManager.stop();
    audioManager.speak(currentSpeech, activeLang, playbackSpeed);
  };

  // Focus badge text helper
  const getFocusBadgeText = () => {
    switch (bentoFocus) {
      case 'welcome':
        return activeLang === 'darija' ? '🩺 نظرة عامة' : activeLang === 'ar' ? '🩺 دليل عام' : activeLang === 'en' ? '🩺 Overview' : '🩺 Synthèse Médicale';
      case 'dosage':
        return activeLang === 'darija' ? `⏰ وقتاش تاخدو (${timelineHour}h)` : activeLang === 'ar' ? `⏰ الجرعة (${timelineHour}h)` : activeLang === 'en' ? `⏰ Dosage (${timelineHour}h)` : `⏰ Horloge & Prise (${timelineHour}h)`;
      case 'shield':
        return activeShieldZone === 'danger'
          ? (activeLang === 'darija' ? '🔴 ممنوع ومخاطر' : '🔴 Danger Interdit')
          : activeShieldZone === 'caution'
          ? (activeLang === 'darija' ? '🟡 رد البال' : '🟡 Vigilance')
          : (activeLang === 'darija' ? '🟢 أمان تام' : '🟢 Tolérance Sûre');
      case 'action':
        return activeLang === 'darija' ? '⚡ مفعول الدوا' : activeLang === 'ar' ? '⚡ سرعة المفعول' : activeLang === 'en' ? '⚡ Efficacy Action' : '⚡ Efficacité & Temps';
      case 'effects':
        return activeLang === 'darija' ? '⚠️ فرز الأعراض' : activeLang === 'ar' ? '⚠️ الآثار الجانبية' : activeLang === 'en' ? '⚠️ Side Effects' : '⚠️ Triage Effets';
      case 'compatibility':
        return activeLang === 'darija' ? '💡 أسئلة يومية' : activeLang === 'ar' ? '💡 أسئلة شائعة' : activeLang === 'en' ? '💡 Daily Life' : '💡 Compatibilité Quotidienne';
    }
  };

  // Official notice filtered content
  const officialNoticeSections = useMemo(() => {
    const query = noticeSearchQuery.toLowerCase().trim();
    const sections = [
      {
        id: 'composition',
        title: '1. Composition & Excipients',
        content: (
          <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>
              <strong className="text-slate-900">Substance active :</strong> {medication.composition?.substance_active || 'Voir notice d\'origine.'}
            </p>
            {medication.composition?.excipient_effet_notoire && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                <strong>Excipient à effet notoire :</strong> {medication.composition.excipient_effet_notoire}
              </div>
            )}
            <div>
              <strong className="text-slate-900 block mb-1">Liste des excipients :</strong>
              <div className="flex flex-wrap gap-1.5">
                {medication.composition?.excipients?.map((exc, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]">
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
        title: '2. Indications Thérapeutiques Validées',
        content: (
          <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
            {medication.indications_therapeutiques?.adultes && (
              <div>
                <strong className="text-slate-900 block mb-1">Chez l'adulte :</strong>
                <ul className="list-disc list-inside space-y-1">
                  {medication.indications_therapeutiques.adultes.map((ind, idx) => (
                    <li key={idx}>{ind}</li>
                  ))}
                </ul>
              </div>
            )}
            {medication.indications_therapeutiques?.adolescents_des_12_ans && (
              <div className="pt-2 border-t border-slate-100">
                <strong className="text-slate-900 block mb-1">Chez les adolescents (dès 12 ans) :</strong>
                <ul className="list-disc list-inside space-y-1">
                  {medication.indications_therapeutiques.adolescents_des_12_ans.map((ind, idx) => (
                    <li key={idx}>{ind}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ),
      },
      {
        id: 'posologie',
        title: "3. Posologie & Mode d'administration",
        content: (
          <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
            <p>
              <strong className="text-slate-900">Mode d'administration :</strong>{' '}
              {medication.posologie_et_mode_administration?.mode_administration || 'Voie orale.'}
            </p>
            {medication.posologie_et_mode_administration?.posologies_detaillees && (
              <div className="space-y-1.5">
                <strong className="text-slate-900 block">Posologies par indication :</strong>
                {Object.entries(medication.posologie_et_mode_administration.posologies_detaillees).map(([key, val]) => (
                  <div key={key} className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-start justify-between gap-2">
                    <span className="font-semibold text-slate-800 capitalize">{key.replace(/_/g, ' ')} :</span>
                    <span className="text-slate-600 text-right">{val}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100">
                <strong className="text-blue-900 block mb-0.5">En cas d'oubli :</strong>
                <p className="text-[11px] text-blue-950">
                  {medication.posologie_et_mode_administration?.conduite_en_cas_doubli || 'Ne pas doubler la dose suivante.'}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-100">
                <strong className="text-rose-900 block mb-0.5">En cas de surdosage :</strong>
                <p className="text-[11px] text-rose-950">
                  {medication.posologie_et_mode_administration?.conduite_en_cas_de_surdosage || 'Consultez immédiatement votre médecin ou le 141.'}
                </p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'contre_indications',
        title: '4. Contre-indications & Précautions',
        content: (
          <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
              <strong className="text-rose-900 block mb-1">Ne prenez JAMAIS ce médicament en cas de :</strong>
              <ul className="list-disc list-inside space-y-1 text-rose-950">
                {medication.contre_indications_strictes?.map((ci, idx) => (
                  <li key={idx}>{ci}</li>
                ))}
              </ul>
            </div>
            {medication.mises_en_garde_et_precautions && (
              <div>
                <strong className="text-slate-900 block mb-1">Mises en garde & signes d'alerte :</strong>
                <ul className="list-disc list-inside space-y-1">
                  {medication.mises_en_garde_et_precautions.map((mg, idx) => (
                    <li key={idx}>{mg}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ),
      },
      {
        id: 'effets_indesirables',
        title: '5. Effets Indésirables Éventuels',
        content: (
          <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
            <p className="text-slate-600">
              Comme tous les médicaments, ce traitement peut provoquer des effets indésirables, bien que tout le monde n'y soit pas sujet.
            </p>
            {medication.effets_indesirables?.arret_immediat_et_consultation && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-950">
                <strong className="block text-rose-900 mb-1">Arrêt immédiat et consultation d'urgence :</strong>
                <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                  {medication.effets_indesirables.arret_immediat_et_consultation.map((eff, idx) => (
                    <li key={idx}>{eff}</li>
                  ))}
                </ul>
              </div>
            )}
            {medication.effets_indesirables?.frequents && (
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <strong className="block text-slate-900 mb-1">Effets fréquents (jusqu'à 1 personne sur 10) :</strong>
                <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                  {medication.effets_indesirables.frequents.map((eff, idx) => (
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
        title: '6. Conservation, AMM & Fabricant',
        content: (
          <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
            <p>
              <strong className="text-slate-900">Conservation :</strong>{' '}
              {medication.conservation || 'Conserver à une température ne dépassant pas 30°C, à l\'abri de l\'humidité.'}
            </p>
            <p>
              <strong className="text-slate-900">Statut de délivrance :</strong> {medication.statut_delivrance}
            </p>
            <p>
              <strong className="text-slate-900">Titulaire de l'AMM :</strong> {medication.titulaire_amm}
            </p>
            <p>
              <strong className="text-slate-900">Fabricant :</strong> {medication.fabricant}
            </p>
            <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              Dernière révision de la notice officielle : {medication.date_revision_notice || 'Mai 2024'}
            </p>
          </div>
        ),
      },
    ];

    if (!query) return sections;
    return sections.filter(
      sec =>
        sec.title.toLowerCase().includes(query) ||
        JSON.stringify(sec.content).toLowerCase().includes(query)
    );
  }, [medication, noticeSearchQuery]);

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-500 text-slate-800 antialiased overflow-x-hidden ${
        isDangerUniverse ? 'bg-[#180406] text-rose-100' : 'bg-[#f4f7fb]'
      } ${isRTL ? 'rtl' : 'ltr'}`}
    >
      {/* ========================================================================= */}
      {/* HEADER BAR : STREAMLINED, NO REDUNDANT NAVBAR, ZERO TABS DUPLICATION      */}
      {/* ========================================================================= */}
      <header
        className={`w-full transition-colors duration-500 border-b sticky top-0 z-30 ${
          isDangerUniverse
            ? 'bg-[#240b0e]/95 border-red-950/80 shadow-md shadow-red-950/40 text-rose-100'
            : 'bg-white border-slate-200/90 shadow-2xs text-slate-800'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3 space-y-2 sm:space-y-0">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            
            {/* Left: Back button & Stage indicator badge */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => router.push('/scan')}
                className={`p-2 sm:px-3.5 sm:py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer ${
                  isDangerUniverse
                    ? 'bg-[#351014] border-red-800/80 hover:bg-[#451419] text-rose-100'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
                title="Retour au scanner"
              >
                <ArrowLeft className="size-4 sm:size-3.5" />
                <span className="hidden sm:inline">
                  {activeLang === 'darija' ? 'رجوع' : activeLang === 'ar' ? 'رجوع' : activeLang === 'en' ? 'Back' : 'Retour'}
                </span>
              </button>

              <span
                className={`text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 rounded-full border truncate max-w-[170px] sm:max-w-none ${
                  isDangerUniverse
                    ? 'bg-red-600 text-white border-red-500 shadow-sm shadow-red-600/30'
                    : 'bg-slate-100 text-slate-700 border-slate-200/60'
                }`}
              >
                {isDangerUniverse ? '▲ Danger & Sécurité' : 'Tableau de Bord Bento'}
              </span>
            </div>

            {/* Center Desktop Title */}
            <div className="hidden sm:block text-center flex-1 max-w-xl mx-auto px-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center justify-center gap-2">
                <span className={isDangerUniverse ? 'text-white' : 'text-slate-900'}>{medication.nom_commercial}</span>
                <span
                  className={`text-sm sm:text-lg font-bold px-2 py-0.5 rounded-lg border ${
                    isDangerUniverse
                      ? 'text-rose-300 bg-red-950/70 border-red-800/80'
                      : 'text-blue-600 bg-blue-50 border-blue-100'
                  }`}
                >
                  {medication.dosage}
                </span>
              </h1>
              <p className={`text-xs font-semibold truncate ${isDangerUniverse ? 'text-rose-300' : 'text-slate-600'}`}>
                {medication.forme} • {medication.classe_pharmaco_therapeutique}
              </p>
            </div>

            {/* Right: Notice Officielle button + Audio control pill + speed & volume */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              
              {/* Button to open official leaflet drawer */}
              <button
                onClick={() => setIsNoticeDrawerOpen(true)}
                className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  isDangerUniverse
                    ? 'bg-[#351014] border-red-800/80 hover:bg-[#451419] text-rose-100'
                    : 'bg-slate-50 border-slate-200/90 hover:bg-slate-100 text-slate-700 shadow-2xs'
                }`}
                title="Consulter la notice officielle intégrale"
              >
                <FileText className="size-3.5 text-blue-600" />
                <span className="hidden md:inline">
                  {activeLang === 'darija' ? 'الورقة الرسمية' : activeLang === 'ar' ? 'النشرة الرسمية' : activeLang === 'en' ? 'Official Leaflet' : 'Notice Officielle'}
                </span>
                <span className="md:hidden">Notice</span>
              </button>

              {/* Doctor Pilly Audio Button */}
              <button
                onClick={handleToggleVoice}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 sm:gap-2 transition-all shadow-xs cursor-pointer ${
                  isDangerUniverse
                    ? isSpeaking
                      ? 'bg-red-600 text-white animate-pulse shadow-md shadow-red-600/40'
                      : 'bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/30'
                    : isSpeaking
                    ? 'bg-blue-600 text-white animate-pulse shadow-blue-500/20'
                    : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Pause className="size-3.5 fill-current" />
                    <span className="text-[11px] sm:text-xs">Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="size-3.5 fill-current" />
                    <span className="text-[11px] sm:text-xs">
                      {activeLang === 'darija' ? 'سمع دكتور' : activeLang === 'ar' ? 'استماع' : activeLang === 'en' ? 'Listen' : 'Écouter Dr. Pilly'}
                    </span>
                  </>
                )}
              </button>

              <button
                onClick={() => setPlaybackSpeed(prev => (prev === 1.0 ? 1.25 : 1.0))}
                className={`px-2 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer ${
                  isDangerUniverse
                    ? 'bg-[#351014] text-rose-200 hover:bg-[#451419]'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                title="Vitesse de lecture"
              >
                {playbackSpeed}x
              </button>

              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-1.5 sm:p-2 rounded-xl transition-colors cursor-pointer ${
                  isDangerUniverse
                    ? 'bg-[#351014] text-rose-200 hover:bg-[#451419]'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
                title={isMuted ? 'Activer le son' : 'Couper le son'}
              >
                {isMuted ? <VolumeX className="size-4 text-rose-500" /> : <Volume2 className={`size-4 ${isDangerUniverse ? 'text-rose-400' : 'text-blue-600'}`} />}
              </button>
            </div>
          </div>

          {/* Mobile Title Tier */}
          <div className="sm:hidden text-center pt-1 border-t border-slate-100/60">
            <div className="flex items-center justify-center gap-2">
              <span className={`text-base font-black ${isDangerUniverse ? 'text-white' : 'text-slate-900'}`}>
                {medication.nom_commercial}
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-md border ${
                  isDangerUniverse
                    ? 'text-rose-300 bg-red-950/70 border-red-800/80'
                    : 'text-blue-600 bg-blue-50 border-blue-100'
                }`}
              >
                {medication.dosage}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
              {medication.forme}
            </p>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MAIN BENTO GRID : UNIFIED CLINICAL DASHBOARD (NO REDUNDANT TABS)          */}
      {/* ========================================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-7 space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          
          {/* ========================================================================= */}
          {/* LEFT COMPANION PANEL : DOCTOR COMPANION + 3D TOGGLE (4 cols)              */}
          {/* ========================================================================= */}
          <div className="lg:col-span-4 flex flex-col items-center space-y-3.5">
            {/* Companion Viewport Card */}
            <div
              className={`w-full rounded-3xl border p-4 sm:p-5 shadow-xs relative overflow-hidden flex flex-col items-center transition-all ${
                isDangerUniverse
                  ? 'bg-[#240b0e] border-red-900/70 text-rose-100'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              {/* Header inside companion card */}
              <div className="w-full flex items-center justify-between mb-2 z-10">
                <div className="flex items-center gap-1.5">
                  <span className={`size-2 rounded-full ${isSpeaking ? 'bg-blue-600 animate-pulse' : 'bg-slate-400'}`} />
                  <span className="text-xs font-bold text-slate-900">Dr. Pilly</span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                    {activeLang}
                  </span>
                </div>

                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 text-[10px] font-bold">
                  <button
                    onClick={() => setCompanionMode('avatar')}
                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${companionMode === 'avatar' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500'}`}
                  >
                    2D
                  </button>
                  <button
                    onClick={() => setCompanionMode('3d')}
                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${companionMode === '3d' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                  >
                    3D
                  </button>
                </div>
              </div>

              {/* Avatar or 3D Mascot Canvas */}
              <div className="w-full h-[180px] sm:h-[220px] relative flex items-center justify-center">
                {companionMode === '3d' ? (
                  <FreeRoamingMascot
                    embedded={true}
                    visible={true}
                    mood={isDangerUniverse ? 'warning' : 'happy'}
                    autoSpeak={false}
                    language={activeLang}
                    speechText={currentSpeech}
                    showBubble={false}
                  />
                ) : (
                  <Image
                    src={isDangerUniverse ? '/images/doctor-serious.png' : '/images/doctor-transparent.png'}
                    alt="Dr. Pilly"
                    width={180}
                    height={220}
                    priority
                    className="object-contain drop-shadow-md"
                  />
                )}
              </div>

              {/* Attached Speech Bubble */}
              <div
                className={`w-full rounded-2xl p-3.5 sm:p-4 border shadow-2xs mt-1 relative space-y-2.5 transition-all ${
                  isDangerUniverse
                    ? 'bg-[#2c0e11] border-red-800/80 text-rose-100'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {/* Active Focus Pill */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-blue-100/70 text-blue-800 border border-blue-200/60">
                    {getFocusBadgeText()}
                  </span>
                  <button
                    onClick={() => setBentoFocus('welcome')}
                    className="text-[10px] text-slate-400 hover:text-blue-600 transition-colors font-medium cursor-pointer"
                  >
                    Vue d'ensemble
                  </button>
                </div>

                <p className="text-xs sm:text-sm font-medium leading-relaxed">
                  "{currentSpeech}"
                </p>

                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                  <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                    <Headphones className="size-3 text-blue-600" /> Assistant audio
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={handleReplayVoice}
                      className="p-1 rounded-md hover:bg-slate-200/60 transition-colors cursor-pointer"
                      title="Réécouter"
                    >
                      <RotateCcw className="size-3.5" />
                    </button>
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-1 rounded-md hover:bg-slate-200/60 transition-colors cursor-pointer"
                    >
                      {isMuted ? <VolumeX className="size-3.5 text-rose-600" /> : <Volume2 className="size-3.5 text-blue-600" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* WIDGET 3D : L'Inspecteur de Capsule 3D */}
            <div
              className={`w-full rounded-3xl border p-4 shadow-xs relative overflow-hidden transition-all ${
                isDangerUniverse
                  ? 'bg-[#240b0e] border-red-900/70 text-rose-100'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="size-3.5" /> Forme Galénique
                </span>
                <span className="text-[10px] font-bold text-slate-500">
                  Toucher & tourner 360°
                </span>
              </div>

              <div className="w-full h-[140px] relative">
                <Interactive3DPill
                  colorA={pillConfig.colorA}
                  colorB={pillConfig.colorB}
                  shape={pillConfig.shape}
                  label={medication.nom_commercial}
                  dosage={medication.dosage}
                  className="w-full h-full"
                />
              </div>

              <p className="text-[11px] text-center text-slate-500 font-medium mt-1">
                {medication.forme} • Ne pas croquer ni mâcher
              </p>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* RIGHT BENTO GRID : THE 5 INTERACTIVE MICRO-WIDGETS (8 cols)               */}
          {/* ========================================================================= */}
          <div className="lg:col-span-8 space-y-5">

            {/* BENTO ROW 1 : HORLOGE 24H (Posologie Vivante) & LE BOUCLIER 3 COUCHES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              
              {/* WIDGET 1 : Horloge 24h & Timeline de Prise */}
              <div
                className={`rounded-3xl border p-5 shadow-xs space-y-4 relative overflow-hidden transition-all ${
                  bentoFocus === 'dosage'
                    ? 'ring-2 ring-blue-500/80 shadow-md shadow-blue-500/10'
                    : ''
                } ${
                  isDangerUniverse
                    ? 'bg-[#240b0e] border-red-900/70 text-rose-100'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                      <Clock className="size-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 block">
                        Horloge 24h Active
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">
                        Moments de Prise Recommandés
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                    1 prise / 24h
                  </span>
                </div>

                {/* 3 Interactive Daytime Selector Pills */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 8, label: 'Matin', time: '08:00', icon: Sun, desc: 'Au petit-déjeuner', active: timelineHour === 8 },
                    { id: 12, label: 'Midi', time: '12:30', icon: Sun, desc: 'Pendant le repas', active: timelineHour === 12 },
                    { id: 20, label: 'Soir', time: '20:00', icon: Moon, desc: 'Moment libre', active: timelineHour === 20 },
                  ].map((slot) => {
                    const SlotIcon = slot.icon;
                    return (
                      <button
                        key={slot.id}
                        onClick={() => {
                          setTimelineHour(slot.id);
                          setBentoFocus('dosage');
                        }}
                        className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          slot.active
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold">{slot.label}</span>
                          <SlotIcon className={`size-3.5 ${slot.active ? 'text-amber-200' : 'text-amber-500'}`} />
                        </div>
                        <span className={`text-[10px] font-mono font-bold block ${slot.active ? 'text-blue-100' : 'text-slate-500'}`}>
                          {slot.time}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Advice based on selected hour */}
                <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs text-blue-950 font-medium flex items-start gap-2.5">
                  <CheckCircle2 className="size-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>
                    {timelineHour === 8
                      ? "Recommandé le matin au lever avec un grand verre d'eau plate sans croquer."
                      : timelineHour === 12
                      ? "À prendre au milieu de votre déjeuner pour protéger la muqueuse gastrique."
                      : "Peut être pris le soir sans altérer la qualité du sommeil."}
                  </span>
                </div>
              </div>

              {/* WIDGET 2 : Le Bouclier de Sécurité 3 Couches */}
              <div
                className={`rounded-3xl border p-5 shadow-xs space-y-4 relative overflow-hidden transition-all ${
                  isDangerUniverse
                    ? 'bg-[#240b0e] border-red-900/70 text-rose-100 ring-2 ring-red-500 shadow-md shadow-red-900/30'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`size-8 rounded-xl flex items-center justify-center ${isDangerUniverse ? 'bg-red-950 text-red-400' : 'bg-rose-50 text-rose-600'}`}>
                      <Shield className="size-4" />
                    </div>
                    <div>
                      <span className={`text-[10px] font-mono font-bold uppercase tracking-wider block ${isDangerUniverse ? 'text-red-400' : 'text-rose-600'}`}>
                        Bouclier Multi-Couches
                      </span>
                      <h3 className={`text-sm font-bold ${isDangerUniverse ? 'text-white' : 'text-slate-900'}`}>
                        Contre-indications & Alertes
                      </h3>
                    </div>
                  </div>
                </div>

                {/* 3 Security Layer Tabs (Safe / Caution / Danger) */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 text-xs font-bold">
                  <button
                    onClick={() => {
                      setActiveShieldZone('safe');
                      setBentoFocus('shield');
                    }}
                    className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${activeShieldZone === 'safe' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    🟢 Sûr
                  </button>
                  <button
                    onClick={() => {
                      setActiveShieldZone('caution');
                      setBentoFocus('shield');
                    }}
                    className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${activeShieldZone === 'caution' ? 'bg-amber-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    🟡 Vigilance
                  </button>
                  <button
                    onClick={() => {
                      setActiveShieldZone('danger');
                      setBentoFocus('shield');
                    }}
                    className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${activeShieldZone === 'danger' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'}`}
                  >
                    🔴 Interdit
                  </button>
                </div>

                {/* Layer Content */}
                <div className="space-y-2">
                  {activeShieldZone === 'danger' && (
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-950 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-rose-700">
                        <Ban className="size-3.5" />
                        <span>Contre-indications Strictes</span>
                      </div>
                      <p className="leading-relaxed">
                        Interdit en cas d'allergie aux protecteurs gastriques ou de traitement par nelfinavir (VIH).
                      </p>
                    </div>
                  )}

                  {activeShieldZone === 'caution' && (
                    <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-amber-700">
                        <AlertTriangle className="size-3.5" />
                        <span>Précautions d'Emploi</span>
                      </div>
                      <p className="leading-relaxed">
                        Signaler la prise d'anticoagulants ou de traitements pour le cœur à votre médecin.
                      </p>
                    </div>
                  )}

                  {activeShieldZone === 'safe' && (
                    <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-emerald-700">
                        <CheckCircle2 className="size-3.5" />
                        <span>Tolérance Générale</span>
                      </div>
                      <p className="leading-relaxed">
                        Ne provoque pas de somnolence. Conduite et travail habituels autorisés.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* BENTO ROW 2 : JAUGE D'ACTION (0h - 24h) & TRIAGE DES EFFETS SECONDAIRES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              
              {/* WIDGET 3 : Jauge d'Action & Métabolisme dans le temps */}
              <div
                className={`rounded-3xl border p-5 shadow-xs space-y-4 relative overflow-hidden transition-all ${
                  bentoFocus === 'action'
                    ? 'ring-2 ring-blue-500/80 shadow-md shadow-blue-500/10'
                    : ''
                } ${
                  isDangerUniverse
                    ? 'bg-[#240b0e] border-red-900/70 text-rose-100'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
                      <Activity className="size-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-600 block">
                        Jauge d'Action Vivante
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">
                        Efficacité dans le Temps
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">
                    T + {timeActionProgress === 0 ? '15 min' : timeActionProgress === 1 ? '1 heure' : '24 heures'}
                  </span>
                </div>

                {/* Interactive Slider Bar */}
                <div className="space-y-1.5">
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="1"
                    value={timeActionProgress}
                    onChange={(e) => {
                      setTimeActionProgress(parseInt(e.target.value));
                      setBentoFocus('action');
                    }}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono font-bold text-slate-400">
                    <span>15 min</span>
                    <span>1 heure (Pic)</span>
                    <span>24 heures</span>
                  </div>
                </div>

                {/* Dynamic Status Display */}
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <Sparkles className="size-3.5 text-blue-600" />
                    <span>
                      {timeActionProgress === 0
                        ? 'Phase 1 : Dissolution gastrique'
                        : timeActionProgress === 1
                        ? 'Phase 2 : Pic de soulagement'
                        : 'Phase 3 : Protection continue'}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    {timeActionProgress === 0
                      ? "Le comprimé se dissout sans irriter l'œsophage et commence à cibler les pompes à protons."
                      : timeActionProgress === 1
                      ? "L'acidité gastrique chute de plus de 80 %, soulageant immédiatement brûlures et remontées acides."
                      : "Une seule prise assure une neutralisation stable de l'acide pour permettre la cicatrisation de l'estomac."}
                  </p>
                </div>
              </div>

              {/* WIDGET 4 : Triage des Effets Secondaires (Bénins vs Alerte 141) */}
              <div
                className={`rounded-3xl border p-5 shadow-xs space-y-4 relative overflow-hidden transition-all ${
                  bentoFocus === 'effects'
                    ? 'ring-2 ring-amber-500/80 shadow-md shadow-amber-500/10'
                    : ''
                } ${
                  isDangerUniverse
                    ? 'bg-[#240b0e] border-red-900/70 text-rose-100'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="size-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                      <AlertTriangle className="size-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 block">
                        Triage de Vigilance
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">
                        Effets Secondaires
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Column 1: Bénins passagers */}
                  <div
                    onClick={() => setBentoFocus('effects')}
                    className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100 space-y-1 cursor-pointer hover:bg-amber-100/60 transition-colors"
                  >
                    <span className="text-[10px] font-bold text-amber-800 uppercase block">
                      🟢 Bénins (1 / 10)
                    </span>
                    <p className="text-[11px] text-slate-600 leading-snug">
                      Maux de tête légers ou ballonnements passagers. Disparaît en 48h.
                    </p>
                  </div>

                  {/* Column 2: Alerte 141 */}
                  <div
                    onClick={() => setBentoFocus('effects')}
                    className="p-3 rounded-2xl bg-rose-50 border border-rose-200 space-y-1 cursor-pointer hover:bg-rose-100/60 transition-colors"
                  >
                    <span className="text-[10px] font-bold text-rose-700 uppercase block flex items-center gap-1">
                      🚨 Alerte Urgence
                    </span>
                    <p className="text-[11px] text-rose-950 leading-snug">
                      Yeux jaunes, gonflement lèvres ou éruption cutanée sévère.
                    </p>
                  </div>
                </div>

                {/* Direct Emergency Button */}
                <a
                  href="tel:141"
                  className="w-full py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
                >
                  <PhoneCall className="size-3.5" />
                  <span>En cas d'urgence grave : Appeler le 141</span>
                </a>
              </div>
            </div>

            {/* BENTO ROW 3 : LE TESTEUR DE COMPATIBILITÉ QUOTIDIEN (« Puis-je... ? ») */}
            <div
              className={`rounded-3xl border p-5 shadow-xs space-y-3.5 relative overflow-hidden transition-all ${
                bentoFocus === 'compatibility'
                  ? 'ring-2 ring-blue-500/80 shadow-md shadow-blue-500/10'
                  : ''
              } ${
                isDangerUniverse
                  ? 'bg-[#240b0e] border-red-900/70 text-rose-100'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HelpCircle className="size-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Testeur de Compatibilité Quotidien • « Puis-je le prendre si... ? »
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-slate-400 font-bold">
                  Conseil instantané
                </span>
              </div>

              {/* 4 Interactive Situation Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'car', icon: Car, label: 'Conduire', active: activeSituation === 'car' },
                  { id: 'drink', icon: Coffee, label: 'Café / Jus', active: activeSituation === 'drink' },
                  { id: 'paracetamol', icon: Pill, label: 'Doliprane', active: activeSituation === 'paracetamol' },
                  { id: 'pregnancy', icon: Baby, label: 'Grossesse', active: activeSituation === 'pregnancy' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveSituation(item.id as any);
                        setBentoFocus('compatibility');
                      }}
                      className={`p-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        item.active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="size-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Answer Box */}
              <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-100 text-xs text-blue-950 font-medium flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="size-2 rounded-full bg-blue-600 animate-pulse shrink-0" />
                  <span>
                    {activeSituation === 'car' &&
                      "🟢 Conduite autorisée : ce traitement n'entraîne pas de baisse de vigilance ni de somnolence."}
                    {activeSituation === 'drink' &&
                      "💧 Eau plate uniquement : évitez les sodas gazeux ou jus d'agrumes qui peuvent altérer la gélule."}
                    {activeSituation === 'paracetamol' &&
                      "✔️ Compatible sans risque : vous pouvez associer du paracétamol en cas de douleur ou fièvre."}
                    {activeSituation === 'pregnancy' &&
                      "⛔ Prudence absolue : demandez impérativement l'accord de votre médecin avant toute prise."}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ========================================================================= */}
      {/* OFFICIAL NOTICE SLIDE-OVER DRAWER (OPENS VIA "Notice Officielle" BUTTON)   */}
      {/* ========================================================================= */}
      {isNoticeDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            onClick={() => setIsNoticeDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
          />

          {/* Drawer Content */}
          <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="size-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <FileText className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      Notice Médicale Officielle
                    </h2>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      Certifiée DMP
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {medication.nom_commercial} {medication.dosage} • {medication.forme}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsNoticeDrawerOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Official Certification Ribbon */}
            <div className="px-4 sm:px-5 py-2.5 bg-blue-50/60 border-b border-blue-100 flex items-center justify-between text-xs text-blue-900">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="size-4 text-blue-600" />
                Texte officiel conforme à l'AMM délivrée par les autorités de santé
              </span>
              <button
                onClick={() => window.print()}
                className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 cursor-pointer"
              >
                <Printer className="size-3.5" /> Imprimer
              </button>
            </div>

            {/* Search Bar inside notice */}
            <div className="p-3 sm:p-4 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={noticeSearchQuery}
                  onChange={(e) => setNoticeSearchQuery(e.target.value)}
                  placeholder="Rechercher dans la notice officielle (ex: ulcère, grossesse, repas...)"
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 focus:bg-white transition-all"
                />
                {noticeSearchQuery && (
                  <button
                    onClick={() => setNoticeSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Notice Sections */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
              {officialNoticeSections.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Aucun paragraphe ne correspond à « {noticeSearchQuery} ».
                </div>
              ) : (
                officialNoticeSections.map((sec) => {
                  const isExpanded = expandedSection === sec.id || noticeSearchQuery.length > 0;
                  return (
                    <div
                      key={sec.id}
                      className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs"
                    >
                      <button
                        onClick={() => setExpandedSection(isExpanded && !noticeSearchQuery ? null : sec.id)}
                        className="w-full p-3.5 sm:p-4 text-left flex items-center justify-between font-bold text-xs sm:text-sm text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <span>{sec.title}</span>
                        {isExpanded ? (
                          <ChevronUp className="size-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="size-4 text-slate-400" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="p-3.5 sm:p-4 pt-0 border-t border-slate-100 bg-slate-50/40">
                          {sec.content}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-medium">
                {medication.statut_delivrance}
              </span>
              <button
                onClick={() => setIsNoticeDrawerOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Fermer la notice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating mini audio bar on mobile */}
      <div className="sm:hidden fixed bottom-3 inset-x-3 z-40">
        <div
          className={`p-2.5 rounded-2xl border shadow-lg flex items-center justify-between gap-2 backdrop-blur-md ${
            isDangerUniverse
              ? 'bg-[#240b0e]/95 border-red-800 text-white'
              : 'bg-white/95 border-slate-200 text-slate-800'
          }`}
        >
          <div className="flex items-center gap-2 overflow-hidden flex-1">
            <span className={`size-2 rounded-full shrink-0 ${isSpeaking ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'}`} />
            <span className="text-xs font-bold truncate">Dr. Pilly</span>
            <span className="text-[11px] text-slate-400 truncate hidden xs:inline">• {getFocusBadgeText()}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setIsNoticeDrawerOpen(true)}
              className="p-2 rounded-xl text-xs bg-slate-100 text-slate-700"
              title="Notice officielle"
            >
              <FileText className="size-3.5" />
            </button>
            <button
              onClick={handleToggleVoice}
              className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all ${
                isDangerUniverse ? 'bg-red-600 text-white' : 'bg-blue-600 text-white'
              }`}
            >
              {isSpeaking ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current" />}
            </button>
            <button
              onClick={handleReplayVoice}
              className={`p-2 rounded-xl text-xs transition-colors ${
                isDangerUniverse ? 'bg-[#351014] text-rose-200' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NoticeDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center text-slate-500 font-medium text-sm">
          Chargement du Bento Médical...
        </div>
      }
    >
      <NoticeDetailContent />
    </React.Suspense>
  );
}
