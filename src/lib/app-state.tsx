'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { SupportedLanguage, Medication } from '@/types/medication';

interface AppContextType {
  language: SupportedLanguage | null;
  setLanguage: (lang: SupportedLanguage) => void;
  userName: string;
  setUserName: (name: string) => void;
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

  const [userName, setUserNameState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('dwadiyali_username') || '';
    }
    return '';
  });

  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('medtip_language') as SupportedLanguage | null;
      if (saved && ['fr', 'darija', 'ar', 'en'].includes(saved)) {
        setLanguageState(saved);
      }
      const savedName = localStorage.getItem('dwadiyali_username');
      if (savedName) {
        setUserNameState(savedName);
      }
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('medtip_language', lang);
    }
  };

  const setUserName = (name: string) => {
    setUserNameState(name);
    if (typeof window !== 'undefined') {
      localStorage.setItem('dwadiyali_username', name);
    }
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        userName,
        setUserName,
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
