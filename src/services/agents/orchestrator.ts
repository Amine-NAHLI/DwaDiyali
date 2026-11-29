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
    injectedMedication?: Medication | null
  ): OrchestrationResponse {
    const metaBase = {
      appName: 'DwaDiyali',
      appNameAr: 'دوا ديالي',
      language: lang,
      timestamp: Date.now(),
    };

    if (!medId && !injectedMedication) {
      return {
        found: false,
        medication: null,
        localizedData: null,
        safetyAudit: null,
        meta: { ...metaBase, source: 'unrecognized' },
      };
    }

    // 0. Si un médicament injecté en direct est fourni (ex: analyse OCR/Vision récente)
    if (injectedMedication) {
      medicationRepository.registerDynamicMedication(injectedMedication);
      const parsed = parserAgent.parseMedicationObject(injectedMedication);
      const localized = translatorAgent.generateLocalizedData(parsed, lang);
      medicationRepository.registerDynamicMedication(injectedMedication, { [lang]: localized });

      const safetyAudit = safetyAgent.auditSafety(
        injectedMedication.id,
        userCountryCode,
        localized.contre_indications,
        localized.mises_en_garde
      );

      return {
        found: true,
        medication: injectedMedication,
        localizedData: localized,
        safetyAudit,
        meta: { ...metaBase, source: 'ai_synthesized_monography' },
      };
    }

    // 1. Recherche dans le Repository certifié
    const dbResult = medicationRepository.getFullEntry(medId, lang);

    if (dbResult.found && dbResult.localizedData) {
      const safetyAudit = safetyAgent.auditSafety(
        medId,
        userCountryCode,
        dbResult.localizedData.contre_indications,
        dbResult.localizedData.mises_en_garde
      );

      return {
        found: true,
        medication: dbResult.medication,
        localizedData: dbResult.localizedData,
        safetyAudit,
        meta: { ...metaBase, source: 'certified_database' },
      };
    }

    // 2. Si le médicament de base existe mais sans localisation complète pré-enregistrée
    const rawMed = medicationRepository.getMedicationById(medId);
    if (rawMed) {
      const parsed = parserAgent.parseMedicationObject(rawMed);
      const localized = translatorAgent.generateLocalizedData(parsed, lang);
      medicationRepository.registerDynamicMedication(rawMed, { [lang]: localized });

      const safetyAudit = safetyAgent.auditSafety(
        rawMed.id,
        userCountryCode,
        localized.contre_indications,
        localized.mises_en_garde
      );

      return {
        found: true,
        medication: rawMed,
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
