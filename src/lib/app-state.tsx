'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { SupportedLanguage, Medication } from '@/types/medication';

interface AppContextType {
  language: SupportedLanguage | null;
  setLanguage: (lang: SupportedLanguage) => void;
  selectedMedication: Medication | null;
  setSelectedMedication: (med: Medication | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('medtip_language') as SupportedLanguage | null;
      if (saved && ['fr', 'darija', 'ar', 'en'].includes(saved)) {
        return saved;
      }
    }
    return 'fr';
  });
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('medtip_language') as SupportedLanguage | null;
      if (saved && ['fr', 'darija', 'ar', 'en'].includes(saved)) {
        setLanguageState(saved);
      }
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('medtip_language', lang);
    }
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        selectedMedication,
        setSelectedMedication,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
