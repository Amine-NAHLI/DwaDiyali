import { SupportedLanguage, Medication } from '@/types/medication';
import { LocalizedMedicationData } from '@/lib/medication-i18n';
import { medicationRepository } from '../db/medication-repository';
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
  };
}

/**
 * Agent 0: Master Orchestrator Pipeline DwaDiyali
 * Coordonne la recherche, l'extraction, la localisation et la sécurité clinique.
 */
export class MedicationOrchestrator {
  public orchestrate(
    medId: string,
    lang: SupportedLanguage,
    userCountryCode: string = 'MA'
  ): OrchestrationResponse {
    const meta = {
      appName: 'DwaDiyali',
      appNameAr: 'دوا ديالي',
      language: lang,
      timestamp: Date.now(),
    };

    if (!medId) {
      return {
        found: false,
        medication: null,
        localizedData: null,
        safetyAudit: null,
        meta,
      };
    }

    // 1. Recherche dans la base / cache persistant
    const dbResult = medicationRepository.getFullEntry(medId, lang);

    if (!dbResult.found || !dbResult.localizedData) {
      return {
        found: false,
        medication: null,
        localizedData: null,
        safetyAudit: null,
        meta,
      };
    }

    // 2. Audit de sécurité clinique
    const safetyAudit = safetyAgent.auditSafety(medId, userCountryCode);

    return {
      found: true,
      medication: dbResult.medication,
      localizedData: dbResult.localizedData,
      safetyAudit,
      meta,
    };
  }
}

export const orchestrator = new MedicationOrchestrator();
