import { Medication, SupportedLanguage } from '@/types/medication';
import medicamentsData from '@/data/medicaments.json';
import {
  LOCALIZED_MEDICATIONS,
  LocalizedMedicationData,
  getLocalizedMedication,
} from '@/lib/medication-i18n';

export interface MedicationRepositoryResult {
  found: boolean;
  medication: Medication | null;
  localizedData: LocalizedMedicationData | null;
}

class MedicationRepository {
  private baseList: Medication[];

  constructor() {
    this.baseList = (medicamentsData as any).medicaments || [];
  }

  public getMedicationById(id: string): Medication | null {
    if (!id) return null;
    const cleanId = id.toLowerCase().trim();
    return this.baseList.find((m) => m.id.toLowerCase() === cleanId) || null;
  }

  public hasMedication(id: string): boolean {
    if (!id) return false;
    const cleanId = id.toLowerCase().trim();
    return (
      Boolean(LOCALIZED_MEDICATIONS[cleanId]) ||
      this.baseList.some((m) => m.id.toLowerCase() === cleanId)
    );
  }

  public getLocalizedData(
    id: string,
    lang: SupportedLanguage
  ): LocalizedMedicationData | null {
    if (!id) return null;
    const cleanId = id.toLowerCase().trim();

    // 1. Direct hit in pre-compiled localized store
    if (LOCALIZED_MEDICATIONS[cleanId] && LOCALIZED_MEDICATIONS[cleanId][lang]) {
      return LOCALIZED_MEDICATIONS[cleanId][lang];
    }

    // 2. Base medication hit -> derive via adapter
    const base = this.getMedicationById(cleanId);
    if (base) {
      return getLocalizedMedication(base, lang);
    }

    return null;
  }

  public getFullEntry(id: string, lang: SupportedLanguage): MedicationRepositoryResult {
    const cleanId = (id || '').toLowerCase().trim();
    const hasMed = this.hasMedication(cleanId);

    if (!hasMed) {
      return {
        found: false,
        medication: null,
        localizedData: null,
      };
    }

    const base = this.getMedicationById(cleanId);
    const loc = this.getLocalizedData(cleanId, lang);

    return {
      found: true,
      medication: base,
      localizedData: loc,
    };
  }

  public getAllMedications(): Medication[] {
    return this.baseList;
  }
}

export const medicationRepository = new MedicationRepository();
