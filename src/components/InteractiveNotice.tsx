'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ShieldAlert,
  Clock,
  HeartPulse,
  AlertTriangle,
  FileText,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  Droplet,
  Sun,
  Moon,
  Ban,
  CheckCircle2,
  Info,
  ExternalLink,
  ChevronRight,
  Pill,
  Activity,
  Layers,
} from 'lucide-react';
import { Medication, SupportedLanguage, NoticeChapter, MascotMood } from '@/types/medication';
import MascotScene from './MascotScene';
import { audioManager } from '@/lib/audio';

interface InteractiveNoticeProps {
  medication: Medication;
  language: SupportedLanguage;
  onBack: () => void;
}

export default function InteractiveNotice({
  medication,
  language,
  onBack,
}: InteractiveNoticeProps) {
  const [activeChapter, setActiveChapter] = useState<NoticeChapter>('benefits');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);

  // Mascot mood based on chapter
  const getMascotMood = (): MascotMood => {
    switch (activeChapter) {
      case 'benefits':
        return 'happy';
      case 'dosage':
        return 'explaining';
      case 'warnings':
        return 'warning';
      case 'side_effects':
        return 'warning';
      default:
        return 'neutral';
    }
  };

  // Get current chapter explanation from the verified mascot script
  const getChapterSpeech = (): string => {
    const exp = medication.explications_mascotte[language] || medication.explications_mascotte.fr;
    switch (activeChapter) {
      case 'benefits':
        return exp.resume_simple;
      case 'dosage':
        return exp.conseil_cle;
      case 'warnings':
        return exp.alerte_securite;
      case 'side_effects':
        return language === 'darija'
          ? "Ila 7assiti b shi a3rad kbir kima s-skhana l-mjehda wlla l-7boub f l-jeld, 7bes d-dwa w shouf t-tbib f l-blasa."
          : language === 'ar'
          ? "إذا شعرت بأي أعراض جانبية خطيرة مثل الحساسية الجلدية أو صعوبة التنفس، توقف عن تناول الدواء واستشر الطبيب فوراً."
          : "En cas d'apparition de réactions inhabituelles ou d'allergie cutanée, arrêtez immédiatement le traitement et contactez votre médecin.";
      default:
        return exp.resume_simple;
    }
  };

  const currentSpeech = getChapterSpeech();

  // Speak when chapter changes
  useEffect(() => {
    if (!isMuted) {
      setIsSpeaking(true);
      audioManager.speak(currentSpeech, language, playbackSpeed).then(() => {
        setIsSpeaking(false);
      });
    }

    return () => {
      audioManager.stop();
    };
  }, [activeChapter, language, isMuted, playbackSpeed]);

  const handlePlayVoice = () => {
    setIsSpeaking(true);
    audioManager.speak(currentSpeech, language, playbackSpeed).then(() => {
      setIsSpeaking(false);
    });
  };

  const handleStopVoice = () => {
    setIsSpeaking(false);
    audioManager.stop();
  };

  const chapters: Array<{ id: NoticeChapter; title: string; icon: any; badge: string }> = [
    { id: 'benefits', title: 'Mission & Bienfaits', icon: HeartPulse, badge: 'Étape 1' },
    { id: 'dosage', title: 'Posologie Vivante', icon: Clock, badge: 'Étape 2' },
    { id: 'warnings', title: 'Bouclier Dangers', icon: ShieldAlert, badge: 'Priorité' },
    { id: 'side_effects', title: 'Effets Secondaires', icon: AlertTriangle, badge: 'Vigilance' },
    { id: 'full_notice', title: 'Notice Intégrale', icon: FileText, badge: 'Officiel' },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-24">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 sm:p-6 rounded-3xl glass-panel-glow text-white">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors border border-slate-700"
            title="Retour au scanner"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white">
                {medication.nom_commercial}
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {medication.dosage}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700 hidden sm:inline-block">
                {medication.forme}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {medication.classe_pharmaco_therapeutique}
            </p>
          </div>
        </div>

        {/* Audio Narration Controller */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={isSpeaking ? handleStopVoice : handlePlayVoice}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              isSpeaking
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
            }`}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Écouter Dr. Pilly</span>
              </>
            )}
          </button>

          <button
            onClick={() => setPlaybackSpeed(prev => (prev === 1.0 ? 1.25 : 1.0))}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-bold border border-slate-700"
            title="Vitesse de lecture"
          >
            {playbackSpeed}x
          </button>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
            title={isMuted ? 'Activer le son' : 'Couper le son'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
          </button>
        </div>
      </div>

      {/* Chapters Navigation Bar (Stories Style) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800">
        {chapters.map((ch) => {
          const isActive = activeChapter === ch.id;
          const Icon = ch.icon;
          return (
            <button
              key={ch.id}
              onClick={() => setActiveChapter(ch.id)}
              className={`relative py-3 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-lg shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{ch.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Layout: 3D Mascot Stage + Interactive Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mascot Stage Column */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="glass-panel-glow rounded-3xl p-5 border border-cyan-500/30 overflow-hidden relative">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                Dr. Pilly en direct
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                {language.toUpperCase()}
              </span>
            </div>

            {/* 3D Scene Viewport */}
            <div className="h-[260px] sm:h-[300px] relative w-full flex items-center justify-center">
              <MascotScene mood={getMascotMood()} isSpeaking={isSpeaking} cameraDistance={3.8} />
            </div>

            {/* Mascot Live Speech Bubble */}
            <motion.div
              key={currentSpeech}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-4 rounded-2xl bg-gradient-to-r from-slate-900/90 to-slate-950/90 border border-cyan-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed shadow-lg relative"
            >
              <div className="text-[10px] font-mono uppercase font-bold text-cyan-400 mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                Explication Vocale
              </div>
              <p className="font-medium text-white italic">
                "{currentSpeech}"
              </p>
            </motion.div>
          </div>

          {/* Quick Medication Box Summary Card */}
          <div className="p-4 rounded-2xl glass-panel border border-slate-800 text-xs space-y-2 text-slate-300">
            <div className="flex justify-between items-center text-slate-400">
              <span>Fabricant</span>
              <span className="font-semibold text-white">{medication.fabricant}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Statut légal</span>
              <span className="font-semibold text-cyan-300">{medication.statut_delivrance}</span>
            </div>
            <div className="flex justify-between items-center text-slate-400">
              <span>Conservation</span>
              <span className="font-semibold text-white">{medication.conditions_conservation}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Chapter Detail Column */}
        <div className="lg:col-span-8 space-y-6">
          <AnimatePresence mode="wait">
            {/* Act 1 : Mission & Bienfaits */}
            {activeChapter === 'benefits' && (
              <motion.div
                key="benefits"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-emerald-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <HeartPulse className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
                        Acte 1 : Pourquoi prendre ce traitement ?
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-white">
                        Mission Thérapeutique
                      </h2>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 mb-6">
                    <p className="text-sm sm:text-base text-emerald-200 font-medium leading-relaxed">
                      {medication.explications_mascotte[language]?.resume_simple || medication.explications_mascotte.fr.resume_simple}
                    </p>
                  </div>

                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Indications Officielles Détaillées
                  </h3>

                  <div className="space-y-2.5">
                    {Array.isArray(medication.indications_therapeutiques) ? (
                      medication.indications_therapeutiques.map((ind, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs sm:text-sm text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{ind}</span>
                        </div>
                      ))
                    ) : (
                      Object.entries(medication.indications_therapeutiques).map(([group, items], i) => (
                        <div key={i} className="space-y-2">
                          <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                            {group.replace(/_/g, ' ')}
                          </span>
                          {(items as string[]).map((ind, j) => (
                            <div key={j} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs sm:text-sm text-slate-300">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{ind}</span>
                            </div>
                          ))}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Act 2 : Posologie & Horloge 24h */}
            {activeChapter === 'dosage' && (
              <motion.div
                key="dosage"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-cyan-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                        Acte 2 : Horloge & Mode d'Emploi
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-white">
                        Comment et quand le prendre ?
                      </h2>
                    </div>
                  </div>

                  {/* Visual 24h Schedule */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-cyan-400 font-bold uppercase">Matin</span>
                        <Sun className="w-5 h-5 text-amber-400" />
                      </div>
                      <p className="text-xs text-slate-300">
                        {medication.id === 'effipred-20mg' || medication.id === 'ixor-20mg'
                          ? 'Prise principale recommandée le matin au cours du petit-déjeuner.'
                          : 'Prise possible selon la prescription.'}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-cyan-400 font-bold uppercase">Midi</span>
                        <Sun className="w-5 h-5 text-amber-300" />
                      </div>
                      <p className="text-xs text-slate-300">
                        {medication.id === 'difal-50mg'
                          ? 'À prendre obligatoirement au milieu du repas avec un verre d eau.'
                          : 'Selon posologie journalière.'}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-mono text-cyan-400 font-bold uppercase">Soir</span>
                        <Moon className="w-5 h-5 text-indigo-400" />
                      </div>
                      <p className="text-xs text-slate-300">
                        {medication.id === 'raciper-20mg'
                          ? 'Peut être pris à tout moment, pendant ou hors des repas.'
                          : 'Respecter les intervalles entre les prises.'}
                      </p>
                    </div>
                  </div>

                  {/* Golden Intake Rules from notice */}
                  <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 space-y-3 mb-6">
                    <h4 className="text-xs font-bold font-mono text-cyan-300 uppercase tracking-wider">
                      Règles d'Administration Strictes
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {medication.posologie_et_mode_administration.mode_administration ||
                        medication.posologie_et_mode_administration.conseils_utilisation}
                    </p>
                  </div>

                  {/* Overdose & Missed Dose Protocols */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                      <h4 className="text-xs font-bold text-amber-400 uppercase mb-1">
                        En cas d'oubli de dose
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {medication.posologie_et_mode_administration.conduite_en_cas_doubli ||
                          medication.posologie_et_mode_administration.oubli_de_dose ||
                          "Ne prenez pas de dose double pour compenser la dose oubliée."}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
                      <h4 className="text-xs font-bold text-rose-400 uppercase mb-1">
                        Surdosage accidentel
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {medication.posologie_et_mode_administration.conduite_en_cas_de_surdosage ||
                          medication.posologie_et_mode_administration.surdosage ||
                          "Contactez immédiatement votre médecin ou les urgences médicales."}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Act 3 : Bouclier Dangers & Contre-indications */}
            {activeChapter === 'warnings' && (
              <motion.div
                key="warnings"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-rose-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                      <ShieldAlert className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider text-rose-400 font-semibold">
                        Acte 3 : Bouclier de Sécurité
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-white">
                        Contre-indications & Interdictions Absolues
                      </h2>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-500/30 mb-6">
                    <h3 className="text-xs font-bold font-mono text-rose-300 uppercase mb-2">
                      Alerte Critique (Mascotte Dr. Pilly)
                    </h3>
                    <p className="text-sm text-rose-100 leading-relaxed font-semibold">
                      {medication.explications_mascotte[language]?.alerte_securite || medication.explications_mascotte.fr.alerte_securite}
                    </p>
                  </div>

                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                    Ne prenez JAMAIS ce médicament en cas de :
                  </h3>

                  <div className="space-y-2.5 mb-6">
                    {medication.contre_indications_strictes.map((ci, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3.5 rounded-2xl bg-rose-950/15 border border-rose-500/25 text-xs sm:text-sm text-rose-200"
                      >
                        <Ban className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>{ci}</span>
                      </div>
                    ))}
                  </div>

                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
                    Mises en garde & Vigilance médicale :
                  </h3>

                  <div className="space-y-2">
                    {medication.mises_en_garde_et_precautions.map((mg, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{mg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Act 4 : Effets Secondaires & Vigilance */}
            {activeChapter === 'side_effects' && (
              <motion.div
                key="side_effects"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-amber-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                      <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
                        Acte 4 : Que faire en cas de réaction ?
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-white">
                        Galerie des Effets Indésirables
                      </h2>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/20 mb-6 text-xs text-amber-200">
                    Arrêtez immédiatement le traitement et prévenez votre médecin en cas de jaunisse, éruption cutanée sévère ou gonflement du visage.
                  </div>

                  {/* Categorized side effects from notice */}
                  <div className="space-y-4">
                    {typeof medication.effets_indesirables === 'object' && !Array.isArray(medication.effets_indesirables) ? (
                      Object.entries(medication.effets_indesirables).map(([key, val], i) => (
                        <div key={i} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
                          <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                            {key.replace(/_/g, ' ')}
                          </span>
                          {Array.isArray(val) ? (
                            <ul className="space-y-1.5 text-xs text-slate-300">
                              {val.map((item, j) => (
                                <li key={j} className="flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs text-slate-300">{String(val)}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
                        {Array.isArray(medication.effets_indesirables) ? (
                          <ul className="space-y-2">
                            {medication.effets_indesirables.map((item: any, i: number) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p>{JSON.stringify(medication.effets_indesirables)}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Act 5 : Notice Officielle Intégrale */}
            {activeChapter === 'full_notice' && (
              <motion.div
                key="full_notice"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                <div className="glass-panel-glow rounded-3xl p-6 sm:p-8 border border-slate-700">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
                        Document Réglementaire Intégral
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-white">
                        Notice Patient Officielle
                      </h2>
                    </div>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm text-slate-300 font-mono bg-slate-950/80 p-6 rounded-2xl border border-slate-800 overflow-x-auto max-h-[500px] overflow-y-auto">
                    <div>
                      <span className="text-cyan-400 font-bold block mb-1">DÉNOMINATION :</span>
                      {medication.nom_commercial} {medication.dosage}, {medication.forme} ({medication.conditionnement})
                    </div>

                    <div>
                      <span className="text-cyan-400 font-bold block mb-1">COMPOSITION :</span>
                      {medication.composition.substance_active && <p>{medication.composition.substance_active}</p>}
                      {medication.composition.excipients && (
                        <p className="text-slate-400 mt-1">Excipients : {medication.composition.excipients.join(', ')}</p>
                      )}
                    </div>

                    <div>
                      <span className="text-cyan-400 font-bold block mb-1">LABORATOIRE TITULAIRE ET FABRICANT :</span>
                      <p>{medication.titulaire_amm}</p>
                      <p className="text-slate-400">{medication.fabricant}</p>
                    </div>

                    <div>
                      <span className="text-cyan-400 font-bold block mb-1">CONDITIONS DE CONSERVATION :</span>
                      <p>{medication.conditions_conservation}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
