'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, Activity } from 'lucide-react';
import { useApp } from '@/lib/app-state';
import { SupportedLanguage } from '@/types/medication';

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  darija: 'Darija',
  ar: 'العربية',
  fr: 'Français',
  en: 'English',
};

export default function Header() {
  const { language } = useApp();
  const pathname = usePathname();

  const getStepInfo = () => {
    if (pathname === '/') return { step: 1, label: 'Choix de la langue' };
    if (pathname === '/welcome') return { step: 2, label: 'Présentation' };
    if (pathname === '/scan') return { step: 3, label: 'Scanner' };
    if (pathname.startsWith('/notice')) return { step: 4, label: 'Notice interactive' };
    return { step: 1, label: 'Accueil' };
  };

  const stepInfo = getStepInfo();

  return (
    <header className="w-full bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-700 shadow-xs">
            <Activity className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-slate-900 tracking-tight">
                Med<span className="text-sky-600">-Tip</span>
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                Santé
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">
              Notices médicales simplifiées
            </p>
          </div>
        </Link>

        {/* Step indicator */}
        <div className="hidden md:flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-slate-100/80 border border-slate-200/80 text-xs font-medium text-slate-600">
          <span className="size-2 rounded-full bg-sky-600" />
          <span>Étape {stepInfo.step} sur 4 :</span>
          <span className="font-semibold text-slate-900">{stepInfo.label}</span>
        </div>

        {/* Language selector link */}
        <Link
          href="/"
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200/80 text-slate-800 border border-slate-200 transition-colors"
        >
          <Globe className="size-4 text-sky-600" />
          <span>{language ? LANGUAGE_LABELS[language] : 'Choisir la langue'}</span>
        </Link>
      </div>
    </header>
  );
}
