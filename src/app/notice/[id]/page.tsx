'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { useApp } from '@/lib/app-state';
import { Medication, SupportedLanguage } from '@/types/medication';
import { audioManager } from '@/lib/audio';
import medicamentsData from '@/data/medicaments.json';
import Interactive3DPill from '@/components/Interactive3DPill';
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
  Bot,
  ShieldCheck,
  Building2,
  Thermometer,
  FileCheck,
  Copy,
  Check,
  MapPin,
  Globe,
  Radio,
  SlidersHorizontal,
  Flame,
  AlertOctagon,
} from 'lucide-react';

interface CountryEmergency {
  code: string;
  country: string;
  flag: string;
  number: string;
  service: string;
}

const EMERGENCY_SERVICES: Record<string, CountryEmergency> = {
  MA: { code: 'MA', country: 'Maroc', flag: '🇲🇦', number: '141', service: 'SAMU / Urgences Médicales' },
  FR: { code: 'FR', country: 'France', flag: '🇫🇷', number: '15', service: 'SAMU France (ou 112)' },
  DZ: { code: 'DZ', country: 'Algérie', flag: '🇩🇿', number: '14', service: 'Protection Civile (ou 1548)' },
  TN: { code: 'TN', country: 'Tunisie', flag: '🇹🇳', number: '190', service: 'SAMU Tunisie' },
  BE: { code: 'BE', country: 'Belgique', flag: '🇧🇪', number: '112', service: 'Aide Médicale Urgente' },
  CA: { code: 'CA', country: 'Canada', flag: '🇨🇦', number: '911', service: 'Urgences Générales' },
  US: { code: 'US', country: 'États-Unis', flag: '🇺🇸', number: '911', service: 'Emergency' },
  ES: { code: 'ES', country: 'Espagne', flag: '🇪🇸', number: '112', service: 'Emergencias 112' },
  DEFAULT: { code: 'INT', country: 'International', flag: '🌐', number: '112', service: 'Numéro d\'Urgence Européen / International' },
};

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

  // Story Chapters & Voice
  const [activeStoryChapter, setActiveStoryChapter] = useState<'hero' | 'mechanism' | 'dosage' | 'safety' | 'faq'>('hero');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  // Dynamic Theme Interactive States
  const [timelineHour, setTimelineHour] = useState<number>(8); // 8h default
  const [timeActionProgress, setTimeActionProgress] = useState<number>(1); // 1h default
  const [activeSituation, setActiveSituation] = useState<'car' | 'drink' | 'paracetamol' | 'pregnancy'>('car');

  // Emergency Location State - Geolocation requested tracking
  const [hasRequestedLocation, setHasRequestedLocation] = useState<boolean>(false);
  const [userEmergency, setUserEmergency] = useState<CountryEmergency>(EMERGENCY_SERVICES.MA);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationStatusMessage, setLocationStatusMessage] = useState<string | null>(null);

  // Creative Official Notice Modal States
  const [isNoticeDrawerOpen, setIsNoticeDrawerOpen] = useState(false);
  const [noticeSearchQuery, setNoticeSearchQuery] = useState('');
  const [activeNoticeTab, setActiveNoticeTab] = useState<string>('posologie');
  const [copiedNotice, setCopiedNotice] = useState(false);

  const activeLang: SupportedLanguage = language || 'fr';
  const isRTL = activeLang === 'ar' || activeLang === 'darija';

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

  // Geolocation detector handler
  const handleDetectEmergencyCountry = () => {
    setHasRequestedLocation(true);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationStatusMessage('Géolocalisation non disponible. Vous pouvez sélectionner votre pays directement.');
      return;
    }

    setIsDetectingLocation(true);
    setLocationStatusMessage('Demande d\'autorisation et détection en cours...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;

        // Bounding box approximation for instant zero-latency country detection
        if (lat >= 21.0 && lat <= 36.0 && lon >= -17.0 && lon <= -1.0) {
          setUserEmergency(EMERGENCY_SERVICES.MA);
          setLocationStatusMessage('Position confirmée : Maroc 🇲🇦 (141 SAMU)');
        } else if (lat >= 41.0 && lat <= 51.5 && lon >= -5.0 && lon <= 9.5) {
          setUserEmergency(EMERGENCY_SERVICES.FR);
          setLocationStatusMessage('Position confirmée : France 🇫🇷 (15 SAMU)');
        } else if (lat >= 18.0 && lat <= 37.5 && lon >= -8.5 && lon <= 12.0) {
          setUserEmergency(EMERGENCY_SERVICES.DZ);
          setLocationStatusMessage('Position confirmée : Algérie 🇩🇿 (14 Protection Civile)');
        } else if (lat >= 30.0 && lat <= 37.5 && lon >= 7.5 && lon <= 11.5) {
          setUserEmergency(EMERGENCY_SERVICES.TN);
          setLocationStatusMessage('Position confirmée : Tunisie 🇹🇳 (190 SAMU)');
        } else if (lat >= 49.5 && lat <= 51.5 && lon >= 2.5 && lon <= 6.5) {
          setUserEmergency(EMERGENCY_SERVICES.BE);
          setLocationStatusMessage('Position confirmée : Belgique 🇧🇪 (112 Urgences)');
        } else if (lat >= 45.0 && lat <= 70.0 && lon >= -140.0 && lon <= -52.0) {
          setUserEmergency(EMERGENCY_SERVICES.CA);
          setLocationStatusMessage('Position confirmée : Canada 🇨🇦 (911)');
        } else if (lat >= 24.0 && lat <= 50.0 && lon >= -125.0 && lon <= -66.0) {
          setUserEmergency(EMERGENCY_SERVICES.US);
          setLocationStatusMessage('Position confirmée : États-Unis 🇺🇸 (911)');
        } else {
          setUserEmergency(EMERGENCY_SERVICES.DEFAULT);
          setLocationStatusMessage('Position internationale détectée 🌐 (112)');
        }

        setIsDetectingLocation(false);
      },
      () => {
        setIsDetectingLocation(false);
        // Fallback to timezone
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz.includes('Casablanca')) {
          setUserEmergency(EMERGENCY_SERVICES.MA);
          setLocationStatusMessage('Détecté selon votre fuseau horaire : Maroc 🇲🇦 (141)');
        } else if (tz.includes('Paris')) {
          setUserEmergency(EMERGENCY_SERVICES.FR);
          setLocationStatusMessage('Détecté selon votre fuseau horaire : France 🇫🇷 (15)');
        } else if (tz.includes('Algiers')) {
          setUserEmergency(EMERGENCY_SERVICES.DZ);
          setLocationStatusMessage('Détecté selon votre fuseau horaire : Algérie 🇩🇿 (14)');
        } else if (tz.includes('Tunis')) {
          setUserEmergency(EMERGENCY_SERVICES.TN);
          setLocationStatusMessage('Détecté selon votre fuseau horaire : Tunisie 🇹🇳 (190)');
        } else {
          setUserEmergency(EMERGENCY_SERVICES.DEFAULT);
          setLocationStatusMessage('Numéro d\'urgence universel activé 🌐 (112)');
        }
      },
      { timeout: 7000 }
    );
  };

  const handleSelectEmergencyCountry = (code: string) => {
    setHasRequestedLocation(true);
    if (EMERGENCY_SERVICES[code]) {
      setUserEmergency(EMERGENCY_SERVICES[code]);
      setLocationStatusMessage(`Sélection manuelle : ${EMERGENCY_SERVICES[code].country} ${EMERGENCY_SERVICES[code].flag} (${EMERGENCY_SERVICES[code].number})`);
    }
  };

  // Dynamic Context-Aware Doctor Speech Generator
  const getContextualSpeech = (): string => {
    const medName = medication.nom_commercial;
    const isRaciper = medication.id.includes('raciper');
    const isMagfil = medication.id.includes('magfil');
    const isDifal = medication.id.includes('difal');

    if (activeLang === 'fr') {
      switch (activeStoryChapter) {
        case 'hero':
          if (isRaciper) {
            return "Bienvenue dans le guide médical de RACIPER 20 milligrammes. Ce traitement est formulé pour réduire la sécrétion acide gastrique à la source, calmer les brûlures et cicatriser l'œsophage. Découvrez vos recommandations d'usage ci-dessous.";
          }
          if (isMagfil) {
            return "Bienvenue dans le guide de MAGFIL Plus en comprimés effervescents. Une association synergique de magnésium et vitamines B pour soulager la fatigue, réduire le stress et détendre les fibres musculaires.";
          }
          if (isDifal) {
            return "Bienvenue dans le guide de DIFAL 50 milligrammes, votre anti-inflammatoire ciblé pour apaiser efficacement les douleurs aiguës articulaires et dorsales.";
          }
          return `Bienvenue dans le guide médical officiel de ${medName}. Découvrez ses caractéristiques thérapeutiques et ses règles de prise ci-dessous.`;

        case 'mechanism':
          if (timeActionProgress === 0) {
            return "Étape 1 à quinze minutes : Le comprimé traverse l'œsophage. Sa pellicule gastro-résistante le protège intact face à l'acidité naturelle de votre estomac.";
          }
          if (timeActionProgress === 1) {
            return "Étape 2 à une heure : C'est le pic d'action. L'acidité gastrique chute de plus de quatre-vingts pour cent, vous apportant un soulagement immédiat du reflux.";
          }
          return "Étape 3 sur vingt-quatre heures : Une seule prise quotidienne assure une neutralisation continue pour permettre à la muqueuse digestive de cicatriser sereinement.";

        case 'dosage':
          if (timelineHour === 8) {
            return `Matin à huit heures : Recommandé au réveil avec un grand verre d'eau plate. Règle d'or absolue : avalez le comprimé entier sans jamais le croquer ni le mâcher.`;
          }
          if (timelineHour === 12) {
            return `Midi à douze heures trente : Si prescrit à midi, prenez votre dose au milieu de votre déjeuner pour protéger l'estomac.`;
          }
          return `Soir à vingt heures : Vous pouvez le prendre le soir en toute sérénité. Il protège votre estomac pendant votre nuit de sommeil.`;

        case 'safety':
          return `Alerte de sécurité majeure : Ne prenez jamais ce médicament en cas d'allergie aux inhibiteurs de pompe à protons ou en association avec le nelfinavir pour le VIH. En cas d'urgence, contactez votre service de secours local.`;

        case 'faq':
          if (activeSituation === 'car') {
            return `Conduite de véhicule : Tout à fait autorisée. ${medName} ne provoque ni somnolence ni baisse de vigilance.`;
          }
          if (activeSituation === 'drink') {
            return `Boisson : Prenez toujours votre comprimé avec de l'eau plate pure. Évitez les sodas gazeux ou les jus d'agrumes acides au moment de la prise.`;
          }
          if (activeSituation === 'paracetamol') {
            return `Association Paracétamol : Totalement compatible sans risque. Vous pouvez associer du Doliprane en cas de douleur ou fièvre.`;
          }
          return `Grossesse : Prudence absolue. Demandez impérativement le feu vert formel de votre médecin avant toute prise.`;
      }
    } else if (activeLang === 'darija') {
      switch (activeStoryChapter) {
        case 'hero':
          return `سلام عليكم. ها هو الدليل الطبي المعتمد والمبسط ديال دوا ديالك ${medName}. هبط ف الصفحة باش تشوف كيفاش كيخدم ف كرشك، وقتاش تاخدو، وݣاع الاحتياطات.`;
        case 'mechanism':
          return `كيفاش كيخدم ف الكرش : الحبة كتهبط محمية ف المعدة، وف ساعة كتهبط الحموضة ب تمانين ف المية ويهنيك من الحريق وطلوع الصهد.`;
        case 'dosage':
          return `وقتاش تاخدو : ف الصباح بكري مع كاس كبير د الما، وسرط الحبة كاملة بلا ما تمضغها وبلا ما تفرتشها.`;
        case 'safety':
          return `درع الأمان الأحمر : رد البال مزيان ! ممنوع تاخدو يلا عندك حساسية من أدوية المعدة ولا كتاخد دوا نيلفينافير.`;
        case 'faq':
          return `أسئلة يومية : تقدر تسوݣ عادي، وشرب الدوا ديما مع الما العادي، وتقدر تاخد دوليبران يلا ضرك راسك.`;
      }
    } else if (activeLang === 'ar') {
      switch (activeStoryChapter) {
        case 'hero':
          return `مرحباً بك. هذا هو دليلك الطبي المعتمد لدواء ${medName}. اكتشف طريقة عمله وإرشادات استخدامه خطوة بخطوة.`;
        case 'mechanism':
          return `مفعول الدواء: يعمل على خفض إفراز الأحماض سريعاً بنسبة ثمانين بالمائة ليمنحك راحة متواصلة.`;
        case 'dosage':
          return `مواعيد الجرعات: ابتلع القرص كاملاً في الصباح مع كأس ماء دون مضغه أو سحقه لحماية فاعليته.`;
        case 'safety':
          return `إرشادات الأمان: تجنب الدواء في حال وجود حساسية مسبقة، وتناول الماء النقي فقط عند الاستخدام.`;
        case 'faq':
          return `الأسئلة الشائعة: القيادة آمنة تماماً، وتناول الباراسيتامول متوافق بدون أي خطر.`;
      }
    } else {
      // English
      switch (activeStoryChapter) {
        case 'hero':
          return `Welcome to the official medical guide for ${medName}. Scroll down to explore its biological action, intake schedule, and safety guidelines.`;
        case 'mechanism':
          return `Biological mechanism: Enteric coating protects the tablet, reducing stomach acid by over 80% within one hour.`;
        case 'dosage':
          return `Living schedule: Take in the morning with a full glass of water. Never chew or crush the tablet.`;
        case 'safety':
          return `Safety shield: Strictly contraindicated with nelfinavir or known proton pump inhibitor allergy.`;
        case 'faq':
          return `Daily FAQ: Driving is safe, plain water is required, and Paracetamol is fully compatible.`;
      }
    }
  };

  const currentSpeech = getContextualSpeech();

  // Audio subscription
  useEffect(() => {
    return audioManager.subscribeState((speaking) => {
      setIsSpeaking(speaking);
    });
  }, []);

  useEffect(() => {
    if (!isMuted) {
      audioManager.speak(currentSpeech, activeLang, playbackSpeed);
    }
  }, [activeStoryChapter, timelineHour, timeActionProgress, activeSituation, activeLang, isMuted, playbackSpeed]);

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

  const handleCopyNoticeText = () => {
    if (typeof navigator !== 'undefined') {
      const summaryText = `NOTICE OFFICIELLE : ${medication.nom_commercial} ${medication.dosage}\nForme : ${medication.forme}\nComposition : ${medication.composition?.substance_active}\nMode d'administration : ${medication.posologie_et_mode_administration?.mode_administration}\nContre-indications : ${medication.contre_indications_strictes?.join(' - ')}\nStatut : ${medication.statut_delivrance} • Titulaire AMM : ${medication.titulaire_amm}`;
      navigator.clipboard.writeText(summaryText);
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    }
  };

  // Official notice filtered content with rich clinical styling
  const officialNoticeSections = useMemo(() => {
    const query = noticeSearchQuery.toLowerCase().trim();
    const sections = [
      {
        id: 'composition',
        category: 'composition',
        title: '1. Formule & Composition Moléculaire',
        badge: 'Principe Actif',
        icon: Pill,
        iconColor: 'text-blue-600 bg-blue-50 border-blue-200',
        summaryText: `${medication.composition?.substance_active || 'Substance active'} (${medication.dosage})`,
        content: (
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
            <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Pill className="size-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700 block">Substance Active Validée</span>
                  <strong className="text-slate-950 text-sm block mt-0.5">
                    {medication.composition?.substance_active || 'Voir emballage d\'origine.'}
                  </strong>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-700 shadow-2xs">
                {medication.dosage}
              </span>
            </div>

            {medication.composition?.excipient_effet_notoire && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 font-medium flex items-start gap-3">
                <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-amber-900 text-xs font-bold">Excipient à effet notoire :</strong>
                  <span className="text-[11px]">{medication.composition.excipient_effet_notoire} (Attention chez les patients diabétiques ou intolérants aux sucres).</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <strong className="text-slate-900 block font-bold text-xs uppercase tracking-wide">
                Excipients de fabrication pharmaceutique :
              </strong>
              <div className="flex flex-wrap gap-1.5">
                {medication.composition?.excipients?.map((exc, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-medium border border-slate-200/60 transition-colors">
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
        title: '2. Indications Thérapeutiques Validées (AMM)',
        badge: 'Certifié DMP',
        icon: CheckCircle2,
        iconColor: 'text-cyan-600 bg-cyan-50 border-cyan-200',
        summaryText: "Traitement de l'acidité, reflux gastro-œsophagien et prévention",
        content: (
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
            {Array.isArray(medication.indications_therapeutiques) ? (
              <ul className="space-y-2">
                {medication.indications_therapeutiques.map((ind: string, idx: number) => (
                  <li key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                    <CheckCircle2 className="size-4 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-slate-800 font-medium">{ind}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                {(medication.indications_therapeutiques as any)?.adultes && (
                  <div className="space-y-2">
                    <strong className="text-blue-800 text-xs uppercase tracking-wider font-bold block flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-blue-600" /> Chez l'adulte (dès 18 ans) :
                    </strong>
                    <ul className="space-y-2">
                      {((medication.indications_therapeutiques as any).adultes as string[]).map((ind: string, idx: number) => (
                        <li key={idx} className="p-3 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-start gap-2.5">
                          <span className="size-1.5 rounded-full bg-blue-600 mt-1.5 shrink-0" />
                          <span className="text-slate-900 font-medium">{ind}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {(medication.indications_therapeutiques as any)?.adolescents_des_12_ans && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <strong className="text-emerald-800 text-xs uppercase tracking-wider font-bold block flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-emerald-600" /> Chez les adolescents (dès 12 ans) :
                    </strong>
                    <ul className="space-y-2">
                      {((medication.indications_therapeutiques as any).adolescents_des_12_ans as string[]).map((ind: string, idx: number) => (
                        <li key={idx} className="p-3 rounded-2xl bg-emerald-50/40 border border-emerald-100 flex items-start gap-2.5">
                          <span className="size-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                          <span className="text-slate-900 font-medium">{ind}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        ),
      },
      {
        id: 'posologie',
        category: 'posologie',
        title: "3. Posologie & Règles d'Administration",
        badge: 'Règle Stricte',
        icon: Clock,
        iconColor: 'text-emerald-600 bg-emerald-50 border-emerald-200',
        summaryText: "1 prise quotidienne • Avaler entier avec de l'eau",
        content: (
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
            <div className="p-3.5 rounded-2xl bg-blue-600 text-white shadow-sm space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-blue-200 font-bold block">Mode d'administration fondamental</span>
              <strong className="text-sm font-bold block">
                {medication.posologie_et_mode_administration?.mode_administration || 'Voie orale avec un verre d\'eau sans croquer.'}
              </strong>
            </div>

            {medication.posologie_et_mode_administration?.posologies_detaillees && (
              <div className="space-y-2">
                <strong className="text-slate-900 block font-bold text-xs uppercase tracking-wide">Doses recommandées par pathologie :</strong>
                {Object.entries(medication.posologie_et_mode_administration.posologies_detaillees).map(([key, val]) => (
                  <div key={key} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                    <span className="font-semibold text-slate-900 capitalize text-xs">{key.replace(/_/g, ' ')} :</span>
                    <span className="text-blue-700 font-bold text-xs text-right shrink-0">{val}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
                <strong className="text-amber-900 block text-xs font-bold mb-0.5 flex items-center gap-1">
                  <Clock className="size-3.5 text-amber-700" /> En cas d'oubli de dose :
                </strong>
                <p className="text-[11px] text-amber-950">
                  {medication.posologie_et_mode_administration?.conduite_en_cas_doubli || 'Prenez dès que possible. Ne jamais doubler la dose suivante.'}
                </p>
              </div>

              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
                <strong className="text-rose-900 block text-xs font-bold mb-0.5 flex items-center gap-1">
                  <PhoneCall className="size-3.5 text-rose-700" /> En cas de surdosage :
                </strong>
                <p className="text-[11px] text-rose-950">
                  {medication.posologie_et_mode_administration?.conduite_en_cas_de_surdosage || 'Contactez immédiatement votre médecin ou le 141.'}
                </p>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'dangers',
        category: 'dangers',
        title: '4. Contre-indications & Dangers Majeurs',
        badge: 'Priorité Absolue',
        icon: Ban,
        iconColor: 'text-red-600 bg-red-50 border-red-200',
        summaryText: "Interdit en cas d'allergie IPP ou association Nelfinavir",
        content: (
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
            <div className="p-4 rounded-2xl bg-red-600 text-white shadow-md space-y-2">
              <strong className="text-sm font-black block flex items-center gap-2">
                <Ban className="size-5 text-white" /> STRICTEMENT INTERDIT DANS LES CAS SUIVANTS :
              </strong>
              <ul className="space-y-2 text-white font-medium text-xs">
                {medication.contre_indications_strictes?.map((ci, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 p-2 rounded-xl bg-white/10">
                    <span className="size-2 rounded-full bg-white mt-1.5 shrink-0" />
                    <span>{ci}</span>
                  </li>
                ))}
              </ul>
            </div>

            {medication.mises_en_garde_et_precautions && (
              <div className="space-y-2">
                <strong className="text-slate-900 block font-bold text-xs uppercase tracking-wide">Mises en garde & signes d'alerte :</strong>
                <ul className="space-y-1.5 text-slate-700">
                  {medication.mises_en_garde_et_precautions.map((mg, idx) => (
                    <li key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
                      <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{mg}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ),
      },
      {
        id: 'effets',
        category: 'effets',
        title: '5. Effets Indésirables & Triage de Vigilance',
        badge: 'Vigilance',
        icon: Flame,
        iconColor: 'text-amber-600 bg-amber-50 border-amber-200',
        summaryText: "Arrêt immédiat en cas d'œdème ou jaunisse • Maux de tête bénins",
        content: (
          <div className="space-y-3.5 text-xs text-slate-700 leading-relaxed">
            {(medication.effets_indesirables as any)?.arret_immediat_et_consultation && (
              <div className="p-3.5 rounded-2xl bg-red-50 border-2 border-red-300 text-red-950 space-y-2">
                <strong className="block text-red-900 font-black flex items-center gap-2 text-xs">
                  <Flame className="size-4 text-red-600" />
                  ARRÊT IMMÉDIAT DU TRAITEMENT & CONTACT MÉDECIN :
                </strong>
                <ul className="list-disc list-inside space-y-1 text-[11px] font-semibold">
                  {((medication.effets_indesirables as any).arret_immediat_et_consultation as string[]).map((eff: string, idx: number) => (
                    <li key={idx}>{eff}</li>
                  ))}
                </ul>
              </div>
            )}

            {(medication.effets_indesirables as any)?.frequents && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <strong className="block text-slate-900 font-bold text-xs">
                  Effets fréquents mais bénins (jusqu'à 1 personne sur 10) :
                </strong>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-600">
                  {((medication.effets_indesirables as any).frequents as string[]).map((eff: string, idx: number) => (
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
        title: '6. Conservation, AMM & Traçabilité Fabricant',
        badge: 'Légal & AMM',
        icon: Building2,
        iconColor: 'text-purple-600 bg-purple-50 border-purple-200',
        summaryText: `Conservation < 30°C • ${medication.statut_delivrance}`,
        content: (
          <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              <Thermometer className="size-5 text-blue-600 shrink-0" />
              <div>
                <strong className="text-slate-900 block font-bold">Conditions de Conservation :</strong>
                <span className="text-slate-600">
                  {medication.conditions_conservation || (medication as any).conservation || 'Conserver à une température ne dépassant pas 30°C, à l\'abri de l\'humidité.'}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              <FileCheck className="size-5 text-emerald-600 shrink-0" />
              <div>
                <strong className="text-slate-900 block font-bold">Statut de Délivrance :</strong>
                <span className="text-slate-600 font-semibold">{medication.statut_delivrance}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
              <Building2 className="size-5 text-purple-600 shrink-0" />
              <div>
                <strong className="text-slate-900 block font-bold">Titulaire AMM & Laboratoire :</strong>
                <p className="text-slate-700 font-medium">{medication.titulaire_amm}</p>
                <p className="text-slate-500 text-[11px] mt-0.5">Site de fabrication : {medication.fabricant}</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 font-medium pt-1">
              Dernière révision officielle validée par le Ministère de la Santé : {medication.date_revision_notice || 'Mai 2024'}
            </p>
          </div>
        ),
      },
    ];

    let result = sections;
    if (query) {
      result = result.filter(
        sec =>
          sec.title.toLowerCase().includes(query) ||
          sec.summaryText.toLowerCase().includes(query) ||
          JSON.stringify(sec.content).toLowerCase().includes(query)
      );
    }
    return result;
  }, [medication, noticeSearchQuery]);

  // Posologie section dynamic day/night theme colors
  const posologieTheme = useMemo(() => {
    if (timelineHour === 8) {
      return {
        bg: 'bg-gradient-to-br from-amber-400/25 via-amber-50/80 to-orange-100/40 border-amber-300/80',
        badge: 'bg-amber-100 text-amber-950 border-amber-300',
        title: 'text-amber-950',
        subtitle: 'text-amber-900/80',
        cardActive: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white border-transparent shadow-xl shadow-amber-500/30 ring-4 ring-amber-300/50',
        cardInactive: 'bg-white/90 text-slate-800 border-amber-200/80 hover:bg-white',
        iconColorActive: 'text-white',
        iconColorInactive: 'text-amber-500',
        timeTextActive: 'text-white',
        timeTextInactive: 'text-amber-950',
      };
    }
    if (timelineHour === 12) {
      return {
        bg: 'bg-gradient-to-br from-sky-400/25 via-blue-50/80 to-cyan-100/40 border-sky-300/80',
        badge: 'bg-sky-100 text-sky-950 border-sky-300',
        title: 'text-sky-950',
        subtitle: 'text-sky-900/80',
        cardActive: 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white border-transparent shadow-xl shadow-blue-500/30 ring-4 ring-sky-300/50',
        cardInactive: 'bg-white/90 text-slate-800 border-sky-200/80 hover:bg-white',
        iconColorActive: 'text-white',
        iconColorInactive: 'text-blue-500',
        timeTextActive: 'text-white',
        timeTextInactive: 'text-sky-950',
      };
    }
    // Soir (20h) - Deep Twilight Midnight Theme
    return {
      bg: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 border-indigo-800/80 text-white shadow-2xl',
      badge: 'bg-indigo-900/90 text-indigo-200 border-indigo-700',
      title: 'text-white drop-shadow-sm',
      subtitle: 'text-indigo-200/80',
      cardActive: 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white border-indigo-400 shadow-xl shadow-indigo-500/40 ring-4 ring-indigo-400/50',
      cardInactive: 'bg-slate-900/80 text-slate-300 border-indigo-900/70 hover:bg-slate-850 hover:text-white',
      iconColorActive: 'text-amber-300',
      iconColorInactive: 'text-indigo-400',
      timeTextActive: 'text-white',
      timeTextInactive: 'text-indigo-200',
    };
  }, [timelineHour]);

  // FAQ section dynamic scenario color theme
  const faqTheme = useMemo(() => {
    switch (activeSituation) {
      case 'car':
        return {
          wrapper: 'bg-gradient-to-br from-cyan-500/15 via-sky-50/80 to-blue-500/10 border-cyan-200/90',
          badge: 'bg-cyan-100 text-cyan-950 border-cyan-300',
          buttonActive: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/30 border-cyan-500 scale-105',
          answerBox: 'bg-cyan-50/90 border-2 border-cyan-300 text-cyan-950 shadow-md',
          accent: 'text-cyan-800',
        };
      case 'drink':
        return {
          wrapper: 'bg-gradient-to-br from-amber-500/15 via-orange-50/80 to-amber-500/10 border-amber-200/90',
          badge: 'bg-amber-100 text-amber-950 border-amber-300',
          buttonActive: 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-lg shadow-amber-500/30 border-amber-500 scale-105',
          answerBox: 'bg-amber-50/90 border-2 border-amber-300 text-amber-950 shadow-md',
          accent: 'text-amber-900',
        };
      case 'paracetamol':
        return {
          wrapper: 'bg-gradient-to-br from-emerald-500/15 via-teal-50/80 to-emerald-500/10 border-emerald-200/90',
          badge: 'bg-emerald-100 text-emerald-950 border-emerald-300',
          buttonActive: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/30 border-emerald-500 scale-105',
          answerBox: 'bg-emerald-50/90 border-2 border-emerald-300 text-emerald-950 shadow-md',
          accent: 'text-emerald-900',
        };
      case 'pregnancy':
        return {
          wrapper: 'bg-gradient-to-br from-rose-500/15 via-pink-50/80 to-rose-500/10 border-rose-200/90',
          badge: 'bg-rose-100 text-rose-950 border-rose-300',
          buttonActive: 'bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-500/30 border-rose-500 scale-105',
          answerBox: 'bg-rose-50/90 border-2 border-rose-300 text-rose-950 shadow-md',
          accent: 'text-rose-900',
        };
    }
  }, [activeSituation]);

  return (
    <div
      className={`min-h-screen flex flex-col bg-white text-slate-900 antialiased selection:bg-blue-600 selection:text-white ${
        isRTL ? 'rtl' : 'ltr'
      }`}
    >
      {/* ========================================================================= */}
      {/* 1. STICKY MINIMALIST APPLE HEADER                                         */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-xl border-b border-slate-100/80 transition-all">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          
          {/* Back button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/scan')}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Retour au scanner"
            >
              <ArrowLeft className="size-5" />
            </button>

            <div className="flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-black tracking-tight text-slate-950">
                {medication.nom_commercial}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {medication.dosage}
              </span>
            </div>
          </div>

          {/* Right actions: Audio bar & Notice Drawer */}
          <div className="flex items-center gap-2">
            
            {/* Audio pill */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/50">
              <button
                onClick={handleToggleVoice}
                className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSpeaking
                    ? 'bg-blue-600 text-white shadow-xs animate-pulse'
                    : 'bg-white hover:bg-slate-50 text-slate-900 shadow-2xs'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Pause className="size-3.5 fill-current" />
                    <span className="hidden sm:inline">Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="size-3.5 fill-current" />
                    <span>{activeLang === 'darija' ? 'سمع الإرشادات' : activeLang === 'ar' ? 'استمع' : 'Écouter'}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setPlaybackSpeed(prev => (prev === 1.0 ? 1.25 : 1.0))}
                className="px-2 py-1 text-[11px] font-mono font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {playbackSpeed}x
              </button>

              <button
                onClick={() => setIsMuted(!isMuted)}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {isMuted ? <VolumeX className="size-3.5 text-rose-500" /> : <Volume2 className="size-3.5 text-blue-600" />}
              </button>
            </div>

            {/* Official Leaflet Drawer Button */}
            <button
              onClick={() => setIsNoticeDrawerOpen(true)}
              className="px-3.5 py-2 rounded-full text-xs font-bold border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <FileText className="size-3.5 text-blue-600" />
              <span className="hidden sm:inline">Notice Officielle</span>
            </button>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. HERO MONUMENTAL SECTION : 3D PILL FRAMELESS 360° ONLY                  */}
      {/* ========================================================================= */}
      <section className="relative w-full pt-8 pb-16 sm:py-20 overflow-hidden bg-gradient-to-b from-white via-slate-50/30 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left : Inspiring Typography & Mission */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                  {medication.classe_pharmaco_therapeutique?.split(' - ')[0] || 'Pharmacologie Clinique'}
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  {medication.forme}
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-950 leading-[1.08]">
                  {medication.nom_commercial}{' '}
                  <span className="text-blue-600 inline-block">{medication.dosage}</span>
                </h1>

                <p className="text-lg sm:text-xl font-medium text-slate-600 leading-relaxed max-w-xl">
                  {medication.id.includes('raciper') &&
                    "Votre bouclier protecteur contre l'acidité stomacale. Réduit la sécrétion d'acide gastrique à la source, cicatrise la muqueuse et stoppe le reflux en douceur."}
                  {medication.id.includes('magfil') &&
                    "La synergie active de Magnésium et Vitamines B2-B6 pour effacer la fatigue physique, apaiser le système nerveux et libérer les tensions musculaires."}
                  {medication.id.includes('difal') &&
                    "L'anti-inflammatoire ciblé pour éteindre la douleur aiguë des articulations, des tendinites et du dos en protégeant votre mobilité."}
                  {medication.id.includes('effipred') &&
                    "L'action rapide contre l'inflammation sévère et les crises d'allergie pour vous redonner un souffle libre et immédiat."}
                  {medication.id.includes('ixor') &&
                    "Le comprimé effervescent à dispersion rapide pour neutraliser immédiatement les brûlures gastriques et guérir les ulcères."}
                </p>
              </div>

              {/* Live Voice Companion Strip */}
              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80 flex items-center gap-3 max-w-lg shadow-2xs">
                  <div className="size-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Headphones className="size-4" />
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-700">
                        Guide Vocal Patient • {activeLang.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-700 leading-snug">
                      "{currentSpeech}"
                    </p>
                  </div>
                </div>
              </div>

              {/* Key Galenic Rule Badge */}
              <div className="pt-1 flex items-center gap-2 text-xs font-semibold text-slate-600">
                <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                <span>
                  {medication.id.includes('raciper')
                    ? "Avaler entier avec un verre d'eau. Ne jamais croquer ni mâcher."
                    : medication.id.includes('magfil') || medication.id.includes('ixor') || medication.id.includes('effipred')
                    ? "Dissoudre complètement dans un verre d'eau avant d'avaler."
                    : "Prendre au milieu du repas avec un grand verre d'eau sans croquer."}
                </span>
              </div>
            </div>

            {/* Right : The Hero 3D Pill Canvas */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <Interactive3DPill
                colorA={pillConfig.colorA}
                colorB={pillConfig.colorB}
                shape={pillConfig.shape}
                label={medication.nom_commercial}
                dosage={medication.dosage}
                medicationId={medication.id}
                frameless={true}
                className="h-[360px] sm:h-[420px]"
              />
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. SECTION : LE VOYAGE DANS LE CORPS (Action Biologique & Progression)   */}
      {/* ========================================================================= */}
      <section className="relative w-full py-20 sm:py-28 bg-gradient-to-b from-white via-slate-50/60 to-white overflow-hidden">
        {/* Soft Ambient Light Glows */}
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-blue-500/5 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-500/5 blur-[120px] pointer-events-none rounded-full" />

        <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-100 shadow-2xs">
              Pharmacocinétique & Mécanisme d'Action
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              Comment votre traitement agit dans le corps
            </h2>
            <p className="text-sm sm:text-base text-slate-500 font-medium leading-relaxed">
              De l'ingestion jusqu'à l'action continue sur 24 heures, suivez le parcours biologique dans votre organisme.
            </p>
          </div>

          {/* 3 Step Process Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            
            {/* Step 1 */}
            <div
              onClick={() => {
                setTimeActionProgress(0);
                setActiveStoryChapter('mechanism');
              }}
              className={`p-6 sm:p-7 rounded-3xl transition-all duration-300 cursor-pointer border ${
                timeActionProgress === 0
                  ? 'bg-gradient-to-b from-blue-50/90 to-white border-blue-300 shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/20 scale-102'
                  : 'bg-white/80 border-slate-200/70 hover:bg-white hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              <div className="size-11 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center font-black text-sm mb-4 shadow-xs">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center justify-between">
                <span>Ingestion & Protection</span>
                <span className="text-[11px] font-mono text-slate-400 font-semibold">0 - 15 min</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                Le comprimé franchit l'œsophage sans irriter. Sa pellicule gastro-résistante le protège intact face à l'acidité naturelle de l'estomac.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-blue-900">
                🇲🇦 سرط الحبة كاملة مع الما بلا ما تمضغها.
              </div>
            </div>

            {/* Step 2 */}
            <div
              onClick={() => {
                setTimeActionProgress(1);
                setActiveStoryChapter('mechanism');
              }}
              className={`p-6 sm:p-7 rounded-3xl transition-all duration-300 cursor-pointer border ${
                timeActionProgress === 1
                  ? 'bg-gradient-to-b from-blue-50/90 to-white border-blue-300 shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/20 scale-102'
                  : 'bg-white/80 border-slate-200/70 hover:bg-white hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              <div className="size-11 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center font-black text-sm mb-4 shadow-xs">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center justify-between">
                <span>Pic d'Efficacité</span>
                <span className="text-[11px] font-mono text-blue-600 font-bold">T + 1 heure</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                Neutralisation ciblée : l'acidité gastrique chute de plus de 80 %, soulageant immédiatement la sensation de brûlure et le reflux.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-blue-900">
                🇲🇦 ف ظرف ساعة كيهبط الحريق والطلوع ديال الصهد.
              </div>
            </div>

            {/* Step 3 */}
            <div
              onClick={() => {
                setTimeActionProgress(2);
                setActiveStoryChapter('mechanism');
              }}
              className={`p-6 sm:p-7 rounded-3xl transition-all duration-300 cursor-pointer border ${
                timeActionProgress === 2
                  ? 'bg-gradient-to-b from-emerald-50/90 to-white border-emerald-300 shadow-lg shadow-emerald-500/10 ring-2 ring-emerald-500/20 scale-102'
                  : 'bg-white/80 border-slate-200/70 hover:bg-white hover:border-slate-300 hover:shadow-sm'
              }`}
            >
              <div className="size-11 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center font-black text-sm mb-4 shadow-xs">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2 flex items-center justify-between">
                <span>Cicatrisation Continue</span>
                <span className="text-[11px] font-mono text-emerald-600 font-bold">24 Heures</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                Une seule prise quotidienne maintient un environnement protecteur jour et nuit pour permettre à la muqueuse digestive de cicatriser.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-emerald-900">
                🇲🇦 حبة وحدة كتحميك نهار كلو ف الماكلة وف النعاس.
              </div>
            </div>

          </div>

          {/* Interactive Timeline Scrub */}
          <div className="p-6 rounded-3xl bg-slate-50/90 border border-slate-200/80 max-w-3xl mx-auto space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Activity className="size-4 text-blue-600" />
                Progression de l'action biologique dans le temps
              </span>
              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-blue-600 text-white shadow-2xs">
                T + {timeActionProgress === 0 ? '15 minutes' : timeActionProgress === 1 ? '1 heure' : '24 heures'}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="2"
              step="1"
              value={timeActionProgress}
              onChange={(e) => {
                setTimeActionProgress(parseInt(e.target.value));
                setActiveStoryChapter('mechanism');
              }}
              className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />

            <div className="flex justify-between text-[11px] font-mono font-bold text-slate-500">
              <span>0h (Absorption)</span>
              <span>1h (Pic de soulagement)</span>
              <span>24h (Protection complète)</span>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. SECTION : VOTRE RYTHME JOURNALIER (DYNAMIQUE HORAIRE JOUR / NUIT)      */}
      {/* ========================================================================= */}
      <section className={`relative w-full py-20 sm:py-28 transition-all duration-700 ${posologieTheme.bg} overflow-hidden`}>
        {/* Fluid Downward Blend towards the Danger Zone */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-b from-transparent via-black/10 to-black/25 pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className={`text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border transition-all ${posologieTheme.badge}`}>
              Posologie Vivante • {timelineHour === 8 ? 'Matin 08:00' : timelineHour === 12 ? 'Midi 12:30' : 'Soir 20:00 (Nuit)'}
            </span>
            <h2 className={`text-3xl sm:text-4xl font-black tracking-tight transition-colors ${posologieTheme.title}`}>
              Le bon geste au bon moment
            </h2>
            <p className={`text-sm sm:text-base font-medium leading-relaxed transition-colors ${posologieTheme.subtitle}`}>
              La régularité est la clé de votre guérison. Touchez une heure pour adapter l'ambiance et vos conseils.
            </p>
          </div>

          {/* 3 Day Slots with Dynamic Atmosphere */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
            {[
              {
                id: 8,
                label: 'Matin',
                time: '08:00',
                icon: Sun,
                badge: 'Recommandé',
                advice: "Au réveil avec un grand verre d'eau plate sans croquer.",
                darija: "مع الصباح بكري مع كاس د الما كبير.",
              },
              {
                id: 12,
                label: 'Midi',
                time: '12:30',
                icon: Sun,
                badge: 'Si prescrit',
                advice: "Au milieu de votre déjeuner pour protéger l'estomac.",
                darija: "ف الغدا وسط الماكلة باش يحمي المعدة.",
              },
              {
                id: 20,
                label: 'Soir',
                time: '20:00',
                icon: Moon,
                badge: 'Protection nuit',
                advice: "Peut être pris le soir sans altérer le sommeil.",
                darija: "ف الليل كيحميك ف النعاس وما كيديرش الأرق.",
              },
            ].map((slot) => {
              const SlotIcon = slot.icon;
              const isSelected = timelineHour === slot.id;
              return (
                <div
                  key={slot.id}
                  onClick={() => {
                    setTimelineHour(slot.id);
                    setActiveStoryChapter('dosage');
                  }}
                  className={`p-6 sm:p-7 rounded-3xl border transition-all duration-500 cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? `${posologieTheme.cardActive} scale-105`
                      : `${posologieTheme.cardInactive}`
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isSelected ? 'bg-white/20 text-white backdrop-blur-xs' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {slot.badge}
                      </span>
                      <SlotIcon className={`size-5 ${isSelected ? posologieTheme.iconColorActive : posologieTheme.iconColorInactive}`} />
                    </div>

                    <div>
                      <span className={`text-xs font-bold uppercase tracking-wider block opacity-75`}>
                        {slot.label}
                      </span>
                      <span className={`text-3xl font-black tracking-tight ${isSelected ? posologieTheme.timeTextActive : posologieTheme.timeTextInactive}`}>
                        {slot.time}
                      </span>
                    </div>

                    <p className={`text-xs leading-snug font-medium opacity-90`}>
                      {slot.advice}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-current/15 text-[11px] font-medium opacity-80">
                    🇲🇦 {slot.darija}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Golden Rule Callout Bar */}
          <div className={`max-w-4xl mx-auto p-5 sm:p-6 rounded-3xl border transition-all duration-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
            timelineHour === 20
              ? 'bg-slate-900/90 border-indigo-700 text-white shadow-xl'
              : 'bg-white/90 border-amber-300/80 text-amber-950 shadow-xs'
          }`}>
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <AlertTriangle className="size-5" />
              </div>
              <div>
                <strong className="text-sm font-bold block">
                  Règle d'Administration Stricte
                </strong>
                <p className="text-xs leading-snug opacity-90 font-medium">
                  Ne jamais croquer, mâcher ni écraser les comprimés pour ne pas rompre la barrière gastro-résistante.
                </p>
              </div>
            </div>

            <div className="text-xs font-bold px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400 text-amber-950 shrink-0">
              1 prise par 24 heures
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. SECTION : LE BOUCLIER ROUGE DES RISQUES & APPEL GÉOLOCALISÉ             */}
      {/* ========================================================================= */}
      <section className="relative w-full py-20 sm:py-28 bg-gradient-to-b from-[#180505] via-[#2c0909] to-[#140303] text-white overflow-hidden">
        
        {/* Seamless Fluid Color Transition Ramps */}
        <div className="absolute top-0 inset-x-0 h-36 bg-gradient-to-b from-black/50 via-red-950/30 to-transparent pointer-events-none" />

        {/* Radiant Ambient Color Effects & Glowing Orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[450px] bg-red-600/20 blur-[160px] pointer-events-none rounded-full animate-pulse" />
        <div className="absolute top-10 left-10 w-96 h-96 bg-red-500/15 blur-[140px] pointer-events-none rounded-full" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-rose-600/20 blur-[150px] pointer-events-none rounded-full" />

        <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12 relative z-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-mono font-black uppercase tracking-wider text-red-950 bg-gradient-to-r from-red-100 to-white px-4 py-1.5 rounded-full shadow-lg">
              <AlertOctagon className="size-4 text-red-600" />
              Zone de Vigilance Vitale • Contre-indications Absolues
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-md">
              Contre-indications & Risques Majeurs
            </h2>
            <p className="text-sm sm:text-base text-red-200/90 font-medium leading-relaxed">
              Pour votre sécurité thérapeutique, ces règles d'interdiction sont absolues et doivent être scrupuleusement respectées.
            </p>
          </div>

          {/* 2 High-Contrast ALL RED Risk Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            
            {/* Column 1 : Strictly Forbidden (Intense Deep Red Alert Card) */}
            <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-red-950/85 to-black/90 border border-red-500/40 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-5 text-white backdrop-blur-xl relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-red-400/60 to-transparent" />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="size-11 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold shadow-md">
                    <Ban className="size-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-300 block">
                      Alerte Maximale
                    </span>
                    <h3 className="text-lg font-black text-white">
                      Strictement Interdit
                    </h3>
                  </div>
                </div>

                <span className="text-xs font-black uppercase px-3 py-1 rounded-md bg-white text-red-700 shadow-sm">
                  Danger Absolu
                </span>
              </div>

              <ul className="space-y-3 text-sm text-red-50 font-medium">
                <li className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-900/40 border border-red-700/50">
                  <span className="size-2 rounded-full bg-white mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-white font-bold">Allergie connue :</strong> Ne prenez JAMAIS ce médicament en cas d'hypersensibilité aux principes actifs ou excipients.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-900/40 border border-red-700/50">
                  <span className="size-2 rounded-full bg-white mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-white font-bold">Interactions Toxiques :</strong> Ne jamais associer sans avis formel avec le nelfinavir (VIH) ou dérivés incompatibles.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-900/40 border border-red-700/50">
                  <span className="size-2 rounded-full bg-white mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-white font-bold">Grossesse & Maternité :</strong> Avis formel du médecin ou gynécologue obligatoire avant toute prise.
                  </span>
                </li>
              </ul>

              <div className="p-3.5 rounded-2xl bg-black/50 border border-red-500/40 text-xs font-bold text-red-200">
                🇲🇦 رد البال مزيان : ممنوع تاخدو يلا عندك حساسية من أدوية المعدة ولا كتاخد دوا نيلفينافير.
              </div>
            </div>

            {/* Column 2 : Urgent Symptoms / Stop Treatment (Intense Deep Red Alert Card) */}
            <div className="p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-red-950/85 to-black/90 border border-red-500/40 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-5 text-white backdrop-blur-xl relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-red-400/60 to-transparent" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="size-11 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold shadow-md">
                    <Flame className="size-6 text-white" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-300 block">
                      Arrêt Immédiat
                    </span>
                    <h3 className="text-lg font-black text-white">
                      Signes d'Alerte Majeure
                    </h3>
                  </div>
                </div>

                <span className="text-xs font-black uppercase px-3 py-1 rounded-md bg-white text-red-700 shadow-sm">
                  Urgence Vitale
                </span>
              </div>

              <ul className="space-y-3 text-sm text-red-50 font-medium">
                <li className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-900/40 border border-red-700/50">
                  <span className="size-2 rounded-full bg-white mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-white font-bold">Gonflement aigu (Quincke) :</strong> Gonflement subit du visage, des lèvres, de la langue ou gorge gênant la respiration.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-900/40 border border-red-700/50">
                  <span className="size-2 rounded-full bg-white mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-white font-bold">Éruption cutanée sévère :</strong> Rougeurs étendues, cloques sur la peau ou desquamation immédiate.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 p-3 rounded-2xl bg-red-900/40 border border-red-700/50">
                  <span className="size-2 rounded-full bg-white mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-white font-bold">Atteinte hépatique :</strong> Coloration jaune de la peau ou des yeux (jaunisse) avec urines inhabituellement sombres.
                  </span>
                </li>
              </ul>

              <div className="p-3.5 rounded-2xl bg-black/50 border border-red-500/40 text-xs font-bold text-red-200">
                🇲🇦 يلا حسيتي ب تنفاخ ف الشفايف ولا صفورية ف العينين، وقف الدوا ف الحين وعيط ل الإسعاف.
              </div>
            </div>

          </div>

          {/* DYNAMIC EMERGENCY CALLOUT WITH GEOLOCATION DETECTOR */}
          <div className="max-w-4xl mx-auto p-6 sm:p-7 rounded-3xl bg-black/60 backdrop-blur-xl border border-white/20 shadow-2xl space-y-5">
            {!hasRequestedLocation ? (
              /* State 1: Ask user to detect location or select country */
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <strong className="text-base font-black text-white flex items-center justify-center sm:justify-start gap-2">
                      <AlertOctagon className="size-5 text-amber-400" />
                      Numéro d'Urgence Immédiate : Qui appeler dans votre pays ?
                    </strong>
                    <p className="text-xs text-red-200">
                      Cliquez pour détecter votre position et afficher le bouton d'appel direct avec le numéro officiel de secours de votre pays.
                    </p>
                  </div>

                  <button
                    onClick={handleDetectEmergencyCountry}
                    disabled={isDetectingLocation}
                    className="px-6 py-3 rounded-2xl bg-white hover:bg-red-50 text-red-700 font-black text-sm flex items-center gap-2 shadow-xl transition-transform hover:scale-105 cursor-pointer shrink-0"
                  >
                    <MapPin className={`size-4 text-red-600 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                    <span>{isDetectingLocation ? 'Localisation en cours...' : 'Détecter mon numéro d\'urgence'}</span>
                  </button>
                </div>

                {/* Instant Country Picker Pills */}
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-[11px] font-mono uppercase text-red-200 mr-1">Ou choix rapide :</span>
                  {Object.values(EMERGENCY_SERVICES).map((srv) => (
                    <button
                      key={srv.code}
                      onClick={() => handleSelectEmergencyCountry(srv.code)}
                      className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{srv.flag}</span>
                      <span>{srv.country} ({srv.number})</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* State 2: Location Accepted / Country Selected -> Prominent Call Button */
              <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="space-y-1.5 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-2xl">{userEmergency.flag}</span>
                    <div>
                      <strong className="text-base font-black text-white block">
                        Service Médical d'Urgence • {userEmergency.country}
                      </strong>
                      <span className="text-xs text-red-200">
                        {userEmergency.service} (Secours médical, intoxication ou détresse vitale)
                      </span>
                    </div>
                  </div>
                  {locationStatusMessage && (
                    <p className="text-xs text-emerald-300 font-mono font-bold flex items-center justify-center sm:justify-start gap-1">
                      <Check className="size-3.5" /> {locationStatusMessage}
                    </p>
                  )}
                </div>

                {/* Direct Emergency Call Button */}
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${userEmergency.number}`}
                    className="px-8 py-3.5 rounded-2xl bg-white hover:bg-red-50 text-red-700 font-black text-base flex items-center gap-2.5 shadow-2xl transition-transform hover:scale-105 cursor-pointer ring-4 ring-white/30"
                  >
                    <PhoneCall className="size-5 text-red-600 animate-bounce" />
                    <span>Appeler le {userEmergency.number} ({userEmergency.country})</span>
                  </a>

                  <button
                    onClick={() => setHasRequestedLocation(false)}
                    className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all border border-white/20 cursor-pointer"
                    title="Changer de pays"
                  >
                    <Globe className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Fluid Bottom Blend towards FAQ */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-b from-transparent via-black/40 to-black/60 pointer-events-none" />
      </section>

      {/* ========================================================================= */}
      {/* 6. SECTION : QUESTIONS DU QUOTIDIEN (AVEC CHANGEMENT DYNAMIQUE DE THÈME) */}
      {/* ========================================================================= */}
      <section className={`relative w-full py-20 sm:py-28 transition-all duration-700 ${faqTheme.wrapper} overflow-hidden`}>
        {/* Soft Ambient Light Gradient on Top */}
        <div className="absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-black/20 to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-10">
          
          <div className="text-center space-y-3">
            <span className={`text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-1 rounded-full border transition-all ${faqTheme.badge}`}>
              Au Quotidien • Thème Interactif
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              Questions que vous vous posez souvent
            </h2>
            <p className="text-sm text-slate-600 font-medium">
              Touchez une situation pour adapter l'éclairage de la section et obtenir le conseil précis.
            </p>
          </div>

          {/* 4 Interactive Daily Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'car', icon: Car, label: 'Conduire' },
              { id: 'drink', icon: Coffee, label: 'Café / Jus' },
              { id: 'paracetamol', icon: Pill, label: 'Doliprane' },
              { id: 'pregnancy', icon: Baby, label: 'Grossesse' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeSituation === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSituation(item.id as any);
                    setActiveStoryChapter('faq');
                  }}
                  className={`p-4 rounded-2xl border text-xs font-bold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    isActive
                      ? faqTheme.buttonActive
                      : 'bg-white/80 border-slate-200/80 text-slate-700 hover:bg-white shadow-2xs'
                  }`}
                >
                  <Icon className="size-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Expanded Dynamic Answer Box */}
          <div className={`p-6 rounded-3xl border transition-all duration-500 text-sm font-medium space-y-2 shadow-sm ${faqTheme.answerBox}`}>
            <div className={`flex items-center gap-2 font-bold ${faqTheme.accent}`}>
              <CheckCircle2 className="size-5" />
              <span>
                {activeSituation === 'car' && 'Conduite de véhicule autorisée'}
                {activeSituation === 'drink' && "Boissons : De l'eau plate pure uniquement"}
                {activeSituation === 'paracetamol' && 'Association Paracétamol totalement compatible'}
                {activeSituation === 'pregnancy' && "Grossesse & Maternité : Avis médical impératif"}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
              {activeSituation === 'car' &&
                "Ce traitement n'entraîne pas de baisse de vigilance ni de somnolence. Vous pouvez conduire et effectuer vos activités professionnelles normalement."}
              {activeSituation === 'drink' &&
                "Prenez toujours votre comprimé avec de l'eau plate pure. Évitez les sodas très gazeux ou les jus d'agrumes acides au moment de la prise pour ne pas altérer la gélule."}
              {activeSituation === 'paracetamol' &&
                "Vous pouvez associer du paracétamol (Doliprane) en cas de maux de tête passagers ou de fièvre sans risque d'interaction médicamenteuse."}
              {activeSituation === 'pregnancy' &&
                "Par précaution formelle, prévenez toujours votre médecin ou votre pharmacien avant de débuter ce traitement en cas de grossesse ou d'allaitement."}
            </p>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. FOOTER & NOTICE OFFICIELLE TRIGGER                                     */}
      {/* ========================================================================= */}
      <footer className="w-full py-16 bg-gradient-to-b from-transparent via-slate-50/70 to-slate-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <button
            onClick={() => setIsNoticeDrawerOpen(true)}
            className="px-7 py-3.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-lg hover:shadow-xl cursor-pointer inline-flex items-center gap-2.5"
          >
            <FileText className="size-4 text-blue-400" />
            <span>Consulter la notice officielle complète (DMP / ANSM)</span>
          </button>

          <p className="text-xs text-slate-500 font-medium">
            {medication.statut_delivrance} • {medication.titulaire_amm}
          </p>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* 8. FENÊTRE NOTICE MÉDICALE OFFICIELLE - MASTER-DETAIL CLINIQUE HAUT DE GAMME */}
      {/* ========================================================================= */}
      {isNoticeDrawerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-8">
          {/* Backdrop blur */}
          <div
            onClick={() => setIsNoticeDrawerOpen(false)}
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-md transition-opacity"
          />

          {/* Centered Modal Dialog */}
          <div className="relative w-full max-w-5xl h-[88vh] max-h-[860px] bg-white rounded-3xl shadow-2xl flex flex-col z-10 overflow-hidden border border-slate-200/90 animate-in fade-in-50 zoom-in-95 duration-200">
            
            {/* Header: Certification Stamp, Title & Quick Actions */}
            <div className="p-4 sm:p-5 border-b border-slate-200/90 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="size-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-xs shrink-0">
                  <FileText className="size-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-black text-slate-950">
                      Notice Thérapeutique Officielle
                    </h2>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="size-3" /> Validé DMP
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hidden sm:inline">
                      Code ATC : {medication.classe_pharmaco_therapeutique?.split('Code ATC : ')[1] || 'A02BC05'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {medication.nom_commercial} {medication.dosage} • {medication.forme} • {medication.statut_delivrance}
                  </p>
                </div>
              </div>

              {/* Search Bar & Action Buttons */}
              <div className="flex items-center gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={noticeSearchQuery}
                    onChange={(e) => setNoticeSearchQuery(e.target.value)}
                    placeholder="Rechercher (ex: dose, rein...)"
                    className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all"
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
                  onClick={handleCopyNoticeText}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Copier le résumé"
                >
                  {copiedNotice ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
                </button>

                <button
                  onClick={() => window.print()}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Imprimer la notice"
                >
                  <Printer className="size-4" />
                </button>

                <button
                  onClick={() => setIsNoticeDrawerOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer ml-1"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Two-Column Master-Detail Layout */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              
              {/* Left Column: Menu Items */}
              <div className="w-full md:w-72 shrink-0 border-b md:border-b-0 md:border-r border-slate-200/80 bg-slate-50/70 p-3 sm:p-4 space-y-1 overflow-y-auto">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block px-2 mb-2">
                  Sommaire Monographique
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
                      className={`w-full p-3 rounded-2xl text-left flex items-start gap-3 transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-white shadow-xs border border-blue-200 text-blue-700 font-bold ring-2 ring-blue-500/15'
                          : 'hover:bg-slate-100/90 text-slate-700 border border-transparent'
                      }`}
                    >
                      <div className={`size-8 rounded-xl flex items-center justify-center shrink-0 border mt-0.5 ${sec.iconColor}`}>
                        <SecIcon className="size-4" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-xs font-bold block truncate">
                          {sec.title.replace(/^\d+\.\s*/, '')}
                        </span>
                        <span className="text-[11px] text-slate-400 truncate block font-normal">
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
                        : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-100'
                    }`}
                  >
                    <FileText className="size-3.5" />
                    <span>Vue Monographie Complète</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Reading Content Area */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 bg-white">
                {officialNoticeSections.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    Aucun résultat ne correspond à "{noticeSearchQuery}".
                  </div>
                ) : (
                  officialNoticeSections
                    .filter((sec) => activeNoticeTab === 'all' || noticeSearchQuery.length > 0 || sec.id === activeNoticeTab)
                    .map((sec) => {
                      const SecIcon = sec.icon;
                      return (
                        <div key={sec.id} className="p-6 rounded-3xl border border-slate-200/90 bg-slate-50/40 shadow-xs space-y-4">
                          <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                            <div className="flex items-center gap-3">
                              <div className={`size-9 rounded-xl flex items-center justify-center shrink-0 border ${sec.iconColor}`}>
                                <SecIcon className="size-4" />
                              </div>
                              <div>
                                <h3 className="text-sm sm:text-base font-black text-slate-950">
                                  {sec.title}
                                </h3>
                                <p className="text-[11px] text-slate-500 font-medium">
                                  {sec.summaryText}
                                </p>
                              </div>
                            </div>

                            <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 shadow-2xs">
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

            {/* Bottom Clinical Footer */}
            <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-slate-50/90 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-slate-500 font-medium text-center sm:text-left text-[11px]">
                Validé selon l'Autorisation de Mise sur le Marché (AMM) délivrée par le Ministère de la Santé • {medication.titulaire_amm}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="size-3.5" />
                  <span>Imprimer</span>
                </button>
                <button
                  onClick={() => setIsNoticeDrawerOpen(false)}
                  className="px-5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
                >
                  Fermer
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default function NoticeDetailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-slate-500 font-medium text-sm">
          Chargement du guide interactif...
        </div>
      }
    >
      <NoticeDetailContent />
    </React.Suspense>
  );
}
