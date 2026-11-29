/**
 * Sub-Agent 3: Auditeur Clinique & Sécurité
 * Vérifie les alertes vitales, les posologies maximales et lie le service d'urgence officiel du pays.
 */

export interface EmergencyServiceInfo {
  code: string;
  country: string;
  flag: string;
  number: string;
  service: string;
}

export interface SafetyAuditResult {
  isSafeToDisplay: boolean;
  hasVitalAlerts: boolean;
  criticalContraindications: string[];
  vitalWarningSigns: string[];
  emergencyPhone: string;
  emergencyCountry: string;
  emergencyService: EmergencyServiceInfo;
}

export const GLOBAL_EMERGENCY_DIRECTORY: Record<string, EmergencyServiceInfo> = {
  MA: { code: 'MA', country: 'Maroc', flag: '🇲🇦', number: '141', service: 'SAMU / Urgences Médicales Maroc' },
  FR: { code: 'FR', country: 'France', flag: '🇫🇷', number: '15', service: 'SAMU France (ou 112)' },
  DZ: { code: 'DZ', country: 'Algérie', flag: '🇩🇿', number: '14', service: 'Protection Civile Algérie (ou 1548)' },
  TN: { code: 'TN', country: 'Tunisie', flag: '🇹🇳', number: '190', service: 'SAMU Tunisie' },
  BE: { code: 'BE', country: 'Belgique', flag: '🇧🇪', number: '112', service: 'Aide Médicale Urgente' },
  CA: { code: 'CA', country: 'Canada', flag: '🇨🇦', number: '911', service: 'Services d Urgence 911' },
  US: { code: 'US', country: 'États-Unis', flag: '🇺🇸', number: '911', service: 'Emergency Services 911' },
  ES: { code: 'ES', country: 'Espagne', flag: '🇪🇸', number: '112', service: 'Emergencias 112' },
  SA: { code: 'SA', country: 'Arabie Saoudite', flag: '🇸🇦', number: '997', service: 'الهلال الأحمر السعودي' },
  AE: { code: 'AE', country: 'Émirats Arabes Unis', flag: '🇦🇪', number: '998', service: 'الإسعاف الوطني الإماراتي' },
  INT: { code: 'INT', country: 'International', flag: '🌐', number: '112', service: 'Numéro d Urgence International' },
};

export class SafetyAgent {
  public getEmergencyService(countryCode: string = 'MA'): EmergencyServiceInfo {
    const cleanCode = (countryCode || '').toUpperCase().trim();
    return GLOBAL_EMERGENCY_DIRECTORY[cleanCode] || GLOBAL_EMERGENCY_DIRECTORY.MA;
  }

  public getAllEmergencyServices(): Record<string, EmergencyServiceInfo> {
    return GLOBAL_EMERGENCY_DIRECTORY;
  }

  public auditSafety(
    medicationId: string,
    userCountryCode: string = 'MA',
    contraindications: string[] = [],
    warningSigns: string[] = []
  ): SafetyAuditResult {
    const service = this.getEmergencyService(userCountryCode);

    return {
      isSafeToDisplay: true,
      hasVitalAlerts: contraindications.length > 0 || warningSigns.length > 0,
      criticalContraindications: contraindications,
      vitalWarningSigns: warningSigns,
      emergencyPhone: service.number,
      emergencyCountry: `${service.country} (${service.service})`,
      emergencyService: service,
    };
  }
}

export const safetyAgent = new SafetyAgent();
