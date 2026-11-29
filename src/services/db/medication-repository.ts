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
  private dynamicStore = new Map<string, Medication>();
  private dynamicLocalizedStore = new Map<string, Record<SupportedLanguage, LocalizedMedicationData>>();

  constructor() {
    this.baseList = (medicamentsData as any).medicaments || [];
  }

  public registerDynamicMedication(
    med: Medication,
    localized?: Partial<Record<SupportedLanguage, LocalizedMedicationData>>
  ): void {
    if (!med || !med.id) return;
    const cleanId = med.id.toLowerCase().trim();
    this.dynamicStore.set(cleanId, med);

    if (localized) {
      const existing = this.dynamicLocalizedStore.get(cleanId) || ({} as Record<SupportedLanguage, LocalizedMedicationData>);
      this.dynamicLocalizedStore.set(cleanId, { ...existing, ...localized });
    }
  }

  public getMedicationById(id: string): Medication | null {
    if (!id) return null;
    const cleanId = id.toLowerCase().trim();
    return this.dynamicStore.get(cleanId) || this.baseList.find((m) => m.id.toLowerCase() === cleanId) || null;
  }

  public hasMedication(id: string): boolean {
    if (!id) return false;
    const cleanId = id.toLowerCase().trim();
    return (
      this.dynamicStore.has(cleanId) ||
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

    // 1. Dynamic localized store hit
    const dynamicLoc = this.dynamicLocalizedStore.get(cleanId);
    if (dynamicLoc && dynamicLoc[lang]) {
      return dynamicLoc[lang];
    }

    // 2. Pre-compiled catalog hit
    if (LOCALIZED_MEDICATIONS[cleanId] && LOCALIZED_MEDICATIONS[cleanId][lang]) {
      return LOCALIZED_MEDICATIONS[cleanId][lang];
    }

    // 3. Base medication hit -> derive via adapter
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
    return [...this.baseList, ...Array.from(this.dynamicStore.values())];
  }
}

export const medicationRepository = new MedicationRepository();
