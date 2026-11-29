import { Medication } from '@/types/medication';

/**
 * Sub-Agent 1: Parser & Structuration Monographique
 * Découpe une notice brute (texte AMM, objet JSON de médicament, OCR de boîte)
 * en sections structurées prêtes pour le TranslatorAgent et l'interface DwaDiyali.
 */

export interface ParsedMonography {
  nom_commercial: string;
  dosage: string;
  forme: string;
  classe: string;
  substance_active: string;
  excipients: string[];
  excipient_effet_notoire?: string;
  indications: string[];
  posologie_mode: string;
  doses: Array<{ pathologie: string; dose: string }>;
  contre_indications: string[];
  signes_urgence: string[];
  effets_frequents: string[];
  conditions_conservation: string;
  statut_delivrance: string;
  titulaire_amm: string;
}

export class ParserAgent {
  /**
   * Structure un objet médicament brut (issu de la base de données ou de l'analyse Vision IA)
   */
  public parseMedicationObject(raw: Partial<Medication>): ParsedMonography {
    const rawIndications = raw.indications_therapeutiques;
    let indicationsList: string[] = [];

    if (Array.isArray(rawIndications)) {
      indicationsList = rawIndications;
    } else if (rawIndications && typeof rawIndications === 'object') {
      indicationsList = Object.values(rawIndications).flatMap((val) =>
        Array.isArray(val) ? val : [String(val)]
      );
    }

    const posologyObj = raw.posologie_et_mode_administration;
    const dosesList: Array<{ pathologie: string; dose: string }> = [];

    if (posologyObj?.posologies_detaillees) {
      for (const [key, val] of Object.entries(posologyObj.posologies_detaillees)) {
        dosesList.push({
          pathologie: key,
          dose: String(val),
        });
      }
    }

    return {
      nom_commercial: raw.nom_commercial || 'Médicament',
      dosage: raw.dosage || '',
      forme: raw.forme || 'Comprimé',
      classe: raw.classe_pharmaco_therapeutique || 'Médicament certifié',
      substance_active: raw.composition?.substance_active || raw.nom_commercial || '',
      excipients: raw.composition?.excipients || [],
      excipient_effet_notoire: raw.composition?.excipient_effet_notoire,
      indications: indicationsList,
      posologie_mode:
        posologyObj?.mode_administration || "Prendre avec un grand verre d'eau",
      doses: dosesList,
      contre_indications: raw.contre_indications_strictes || [],
      signes_urgence: raw.mises_en_garde_et_precautions || [],
      effets_frequents: raw.effets_indesirables?.frequents || [],
      conditions_conservation:
        raw.conditions_conservation || 'Conserver à une température inférieure à 25°C',
      statut_delivrance: raw.statut_delivrance || 'En pharmacie',
      titulaire_amm: raw.titulaire_amm || 'Laboratoire Pharmaceutique Agréé',
    };
  }

  /**
   * Analyse et structure un texte brut de notice ou d'OCR
   */
  public parseRawNotice(rawText: string, fallbackName?: string): ParsedMonography {
    const lines = rawText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const detectedName = fallbackName || lines[0] || 'Médicament analysé';

    return {
      nom_commercial: detectedName,
      dosage: '',
      forme: 'Comprimé',
      classe: 'Médicament certifié',
      substance_active: detectedName,
      excipients: [],
      indications: lines.slice(1, 4),
      posologie_mode: "Prendre avec un verre d'eau selon avis médical",
      doses: [],
      contre_indications: [
        'Allergie connue à la substance active ou aux excipients',
      ],
      signes_urgence: [
        'En cas de réaction inhabituelle ou de gonflement, arrêtez la prise et appelez le 141',
      ],
      effets_frequents: [],
      conditions_conservation: 'Conserver à l abri de la chaleur et de l humidité',
      statut_delivrance: 'Sur conseil pharmaceutique ou prescription',
      titulaire_amm: 'Laboratoire Pharmaceutique Agréé',
    };
  }
}

export const parserAgent = new ParserAgent();
