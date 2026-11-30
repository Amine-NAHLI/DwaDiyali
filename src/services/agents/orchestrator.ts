import { SupportedLanguage, Medication } from '@/types/medication';
import { LocalizedMedicationData } from '@/lib/medication-i18n';
import { medicationRepository } from '../db/medication-repository';
import { parserAgent } from './parser-agent';
import { translatorAgent } from './translator-agent';
import { safetyAgent, SafetyAuditResult } from './safety-agent';

export interface OrchestrationResponse {
  found: boolean;
  medication: Medication | null;
  localizedData: LocalizedMedicationData | null;
  safetyAudit: SafetyAuditResult | null;
  meta: {
    appName: string;
    appNameAr: string;
    language: SupportedLanguage;
    timestamp: number;
    source: 'certified_database' | 'ai_synthesized_monography' | 'unrecognized';
  };
}

/**
 * Agent 0: Master Orchestrator Pipeline DwaDiyali
 * Coordonne la recherche, l'extraction monographique (ParserAgent),
 * la localisation dynamique sans hardcode (TranslatorAgent) et la sécurité clinique (SafetyAgent).
 */
export class MedicationOrchestrator {
  public orchestrate(
    medId: string,
    lang: SupportedLanguage,
    userCountryCode: string = 'MA',
    injectedMedication?: Medication | null,
    userName?: string
  ): OrchestrationResponse {
    const metaBase = {
      appName: 'DwaDiyali',
      appNameAr: 'دوا ديالي',
      language: lang,
      timestamp: Date.now(),
    };

    const cleanId = (medId || injectedMedication?.id || '').toLowerCase().trim();

    if (!cleanId && !injectedMedication) {
      return {
        found: false,
        medication: null,
        localizedData: null,
        safetyAudit: null,
        meta: { ...metaBase, source: 'unrecognized' },
      };
    }

    // 1. RECHERCHE PRIORITAIRE dans le Référentiel Certifié Multilingue (LOCALIZED_MEDICATIONS)
    // Garantit que l'Anglais, l'Arabe, la Darija et le Français sont purs et 100% conformes
    const dbResult = medicationRepository.getFullEntry(cleanId, lang);

    if (dbResult.found && dbResult.localizedData) {
      // Si un prénom d'utilisateur est disponible, personnaliser le message du Dr. Pilly
      let locData = dbResult.localizedData;
      if (userName && userName.trim()) {
        const u = userName.trim();
        let personalizedIntro = locData.introSpeech;
        if (lang === 'fr') {
          if (/^Bonjour\s*!/i.test(locData.introSpeech)) {
            personalizedIntro = locData.introSpeech.replace(/^Bonjour\s*!/i, `Bonjour ${u} !`);
          } else {
            personalizedIntro = `Bonjour ${u} ! ${locData.introSpeech}`;
          }
        } else if (lang === 'en') {
          if (/^Hello\s*!/i.test(locData.introSpeech)) {
            personalizedIntro = locData.introSpeech.replace(/^Hello\s*!/i, `Hello ${u}!`);
          } else if (/^Welcome\s*(to)?/i.test(locData.introSpeech)) {
            personalizedIntro = locData.introSpeech.replace(/^Welcome\s*(to)?/i, `Hello ${u}! Welcome to`);
          } else {
            personalizedIntro = `Hello ${u}! ${locData.introSpeech}`;
          }
        } else if (lang === 'darija') {
          if (/^(سلام\s* عليكم\s*!|سلام\s*!)/i.test(locData.introSpeech)) {
            personalizedIntro = locData.introSpeech.replace(/^(سلام\s* عليكم\s*!|سلام\s*!)/i, `سلام ${u} !`);
          } else {
            personalizedIntro = `سلام ${u} ! ${locData.introSpeech}`;
          }
        } else if (lang === 'ar') {
          if (/^(مرحباً\s*بك\s*!|أهلاً\s*بك\s*!|أهلاً\s*وسهلاً\s*بك\s*!)/i.test(locData.introSpeech)) {
            personalizedIntro = locData.introSpeech.replace(/^(مرحباً\s*بك\s*!|أهلاً\s*بك\s*!|أهلاً\s*وسهلاً\s*بك\s*!)/i, `أهلاً وسهلاً بك يا ${u} !`);
          } else {
            personalizedIntro = `أهلاً وسهلاً بك يا ${u} ! ${locData.introSpeech}`;
          }
        }

        locData = {
          ...locData,
          introSpeech: personalizedIntro,
          sectionExplanations: {
            ...locData.sectionExplanations,
            hero: personalizedIntro,
          },
        };
      }

      const safetyAudit = safetyAgent.auditSafety(
        cleanId,
        userCountryCode,
        locData.contre_indications,
        locData.mises_en_garde
      );

      return {
        found: true,
        medication: dbResult.medication,
        localizedData: locData,
        safetyAudit,
        meta: { ...metaBase, source: 'certified_database' },
      };
    }

    // 2. Si le médicament a été scanné en direct (OCR/Vision) et n'est pas encore dans le référentiel certifié
    const targetMed = injectedMedication || medicationRepository.getMedicationById(cleanId);
    if (targetMed) {
      medicationRepository.registerDynamicMedication(targetMed);
      const parsed = parserAgent.parseMedicationObject(targetMed);
      let localized = translatorAgent.generateLocalizedData(parsed, lang, userName);
      medicationRepository.registerDynamicMedication(targetMed, { [lang]: localized });

      const safetyAudit = safetyAgent.auditSafety(
        targetMed.id,
        userCountryCode,
        localized.contre_indications,
        localized.mises_en_garde
      );

      return {
        found: true,
        medication: targetMed,
        localizedData: localized,
        safetyAudit,
        meta: { ...metaBase, source: 'ai_synthesized_monography' },
      };
    }

    // 3. Médicament non trouvé dans la base ni dans le cache
    return {
      found: false,
      medication: null,
      localizedData: null,
      safetyAudit: null,
      meta: { ...metaBase, source: 'unrecognized' },
    };
  }
}

export const orchestrator = new MedicationOrchestrator();
