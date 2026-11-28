export type SupportedLanguage = 'fr' | 'darija' | 'ar' | 'en';

export interface ExplicationsMascotte {
  resume_simple: string;
  conseil_cle: string;
  alerte_securite: string;
}

export interface Medication {
  id: string;
  nom_commercial: string;
  dosage: string;
  forme: string;
  conditionnement: string;
  image_box: string;
  classe_pharmaco_therapeutique: string;
  statut_delivrance: string;
  titulaire_amm: string;
  fabricant: string;
  date_revision_notice?: string;
  composition: {
    substance_active?: string;
    actifs?: Array<{ nom: string; dose: string; ajr?: string }>;
    excipients?: string[];
    excipient_qsp?: string;
    excipient_effet_notoire?: string;
    excipients_effet_notoire?: string[];
  };
  indications_therapeutiques: string[] | {
    adultes?: string[];
    adolescents_des_12_ans?: string[];
    enfants_et_adolescents?: string[];
  };
  posologie_et_mode_administration: {
    mode_administration?: string;
    mode_emploi?: string;
    conseils_utilisation?: string;
    en_cas_de_difficultes_pour_avaler?: string;
    utilisation_enfants?: string;
    utilisation_enfants_et_personnes_avec_difficultes?: string;
    regle_darret_fondamentale?: string;
    remarque_barre_de_cassure?: string;
    posologies_detaillees?: Record<string, string>;
    doses_adultes?: Record<string, string>;
    doses_recommandees?: Record<string, string>;
    population_pediatrique?: string;
    instructions_en_cas_doubli?: string;
    conduite_en_cas_doubli?: string;
    oubli_de_dose?: string;
    conduite_en_cas_de_surdosage?: string;
    symptomes_et_conduite_en_cas_de_surdosage?: string;
    surdosage?: string;
  };
  contre_indications_strictes: string[];
  mises_en_garde_et_precautions: string[];
  interactions_medicamenteuses?: string[];
  grossesse_allaitement_et_fertilite?: {
    grossesse?: string;
    allaitement?: string;
  };
  grossesse_et_allaitement?: {
    grossesse?: string;
    allaitement?: string;
  };
  conduite_de_vehicules?: string;
  effets_sur_aptitude_a_conduire?: string;
  effets_indesirables: any;
  conditions_conservation: string;
  mentions_legales?: string;
  explications_mascotte: {
    fr: ExplicationsMascotte;
    darija: ExplicationsMascotte;
    ar: ExplicationsMascotte;
    en: ExplicationsMascotte;
  };
}

export type MascotMood = 'neutral' | 'happy' | 'explaining' | 'warning' | 'celebrating';

export type NoticeChapter = 'benefits' | 'dosage' | 'warnings' | 'side_effects' | 'full_notice';
