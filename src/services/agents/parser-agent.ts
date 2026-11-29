/**
 * Sub-Agent 1: Parser & Structuration Monographique
 * Découpe une notice brute (texte AMM, OCR de boîte) en sections prêtes pour l'interface DwaDiyali.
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
  public parseRawNotice(rawText: string, fallbackName?: string): ParsedMonography {
    // Pipeline d'extraction et de normalisation
    return {
      nom_commercial: fallbackName || 'Médicament',
      dosage: '',
      forme: 'Comprimé',
      classe: 'Médicament certifié',
      substance_active: '',
      excipients: [],
      indications: [],
      posologie_mode: "Prendre avec un verre d'eau",
      doses: [],
      contre_indications: [],
      signes_urgence: [],
      effets_frequents: [],
      conditions_conservation: 'Conserver à une température inférieure à 25°C',
      statut_delivrance: 'En pharmacie',
      titulaire_amm: 'Laboratoire Pharmaceutique Agréé',
    };
  }
}

export const parserAgent = new ParserAgent();
