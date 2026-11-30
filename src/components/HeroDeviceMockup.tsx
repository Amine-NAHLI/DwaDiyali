'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Volume2, Sparkles, Activity, ShieldCheck, ChevronRight, BarChart2 } from 'lucide-react';
import medicamentsData from '@/data/medicaments.json';

export default function HeroDeviceMockup() {
  const sampleMed = (medicamentsData as any)?.medicaments?.[0];
  const sampleLabel = sampleMed ? `${sampleMed.nom_commercial} ${sampleMed.dosage}` : 'Médicament Scanné';
  return (
    <div className="relative w-full max-w-[540px] h-[480px] sm:h-[520px] mx-auto flex items-center justify-center select-none pointer-events-none">
      {/* Background Soft Ambient Light */}
      <div className="absolute -top-10 -right-10 w-72 h-72 bg-sky-200/50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-blue-100/60 rounded-full blur-3xl pointer-events-none" />

      {/* Layer 1: Glassmorphic Tablet / Dashboard Card (Behind the phone) */}
      <motion.div
        initial={{ opacity: 0, x: 20, y: 10, rotate: 2 }}
        animate={{ opacity: 1, x: 0, y: 0, rotate: 3 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
        className="absolute right-0 sm:right-2 top-8 sm:top-12 w-[310px] sm:w-[350px] bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/90 shadow-2xl p-4 sm:p-5 z-10"
      >
        {/* Window controls */}
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-slate-300" />
            <span className="size-2.5 rounded-full bg-slate-300" />
            <span className="size-2.5 rounded-full bg-slate-300" />
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
            <Activity className="size-3 text-sky-600" />
            <span>DwaDiyali</span>
          </div>
          <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>

        {/* Medication sample card */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 mb-3 flex items-center gap-3">
          <div className="w-16 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-sky-600 p-1.5 flex flex-col justify-between text-white shrink-0 shadow-sm">
            <span className="text-[9px] font-black tracking-tight">Paracétamol</span>
            <span className="text-[7px] opacity-80">500 mg</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-slate-900 truncate">Paracétamol</div>
            <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
              <Volume2 className="size-3 text-sky-600" />
              <span>Explication vocale</span>
            </div>
            {/* Audio wave animation */}
            <div className="flex items-end gap-0.5 h-3 mt-1.5">
              {[40, 80, 60, 100, 70, 45, 90, 65, 30].map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h}%` }}
                  className="w-1 bg-sky-500 rounded-full"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom metrics & Language row */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <div className="text-[10px] text-slate-400 font-semibold mb-1">Posologie 24h</div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-bold text-slate-800">3x</span>
              <span className="text-[10px] text-slate-500">/ jour</span>
            </div>
            {/* Mini sparkline */}
            <div className="h-4 flex items-end gap-1 mt-1">
              <span className="w-2 h-2 bg-sky-300 rounded-xs" />
              <span className="w-2 h-4 bg-sky-600 rounded-xs" />
              <span className="w-2 h-3 bg-sky-400 rounded-xs" />
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 flex flex-col justify-between">
            <div className="text-[10px] text-slate-400 font-semibold">Choix de langue</div>
            <div className="text-[11px] font-bold text-slate-700 tracking-wide mt-1">
              <span className="text-sky-600">FR</span> • EN • AR • Darija
            </div>
            <div className="text-[9px] text-emerald-600 font-semibold mt-1">
              ✓ Voix HD active
            </div>
          </div>
        </div>
      </motion.div>

      {/* Layer 2: 3D Floating Smartphone (Foreground iPhone) */}
      <motion.div
        initial={{ opacity: 0, y: 25, rotate: -6 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
        whileHover={{ rotate: -2, y: -4, transition: { duration: 0.3 } }}
        className="relative z-20 w-[240px] sm:w-[260px] h-[460px] sm:h-[490px] bg-slate-900 rounded-[44px] p-2.5 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.35)] border-[3px] border-slate-700/80 -translate-x-12 sm:-translate-x-16"
      >
        {/* Inner Phone Screen */}
        <div className="w-full h-full bg-slate-50 rounded-[36px] overflow-hidden flex flex-col justify-between relative border border-slate-200/60">
          {/* Top Speaker / Dynamic Island */}
          <div className="pt-2 px-5 flex items-center justify-between text-[10px] font-bold text-slate-800 z-30">
            <span>9:41</span>
            <div className="w-18 h-4 bg-black rounded-full mx-auto" />
            <div className="flex items-center gap-1">
              <span className="text-[9px]">5G</span>
              <span className="w-3.5 h-2 rounded-xs border border-slate-700 block" />
            </div>
          </div>

          {/* App Header inside phone */}
          <div className="px-4 pt-2 pb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-sky-600" />
              <span className="text-xs font-black text-slate-900 tracking-tight">DwaDiyali</span>
            </div>
            <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">
              Scanner
            </span>
          </div>

          {/* Phone Body Content: Medication Scan Viewfinder */}
          <div className="px-3 flex-1 flex flex-col justify-center space-y-3">
            {/* Viewfinder frame */}
            <div className="relative rounded-2xl bg-white border border-slate-200 shadow-sm p-3 overflow-hidden">
              {/* Corner scan brackets */}
              <div className="absolute top-2 left-2 size-3 border-t-2 border-l-2 border-sky-600" />
              <div className="absolute top-2 right-2 size-3 border-t-2 border-r-2 border-sky-600" />
              <div className="absolute bottom-2 left-2 size-3 border-b-2 border-l-2 border-sky-600" />
              <div className="absolute bottom-2 right-2 size-3 border-b-2 border-r-2 border-sky-600" />

              {/* Medicine box mockup */}
              <div className="h-28 rounded-xl bg-gradient-to-tr from-slate-100 via-sky-50 to-slate-200 flex flex-col items-center justify-center p-2 relative">
                <div className="w-28 h-16 rounded-lg bg-white border border-slate-200 shadow-xs p-2 flex flex-col justify-between">
                  <div className="h-1.5 w-12 bg-sky-500 rounded-full" />
                  <div className="text-[8px] font-bold text-slate-700">{sampleLabel}</div>
                  <div className="h-1 w-8 bg-slate-300 rounded-full" />
                </div>
                {/* Laser scan line animation */}
                <div className="absolute inset-x-2 h-0.5 bg-sky-500 shadow-[0_0_8px_#0284c7] top-1/2 animate-pulse" />
              </div>
            </div>

            {/* Floating blister pill badge */}
            <div className="p-2.5 rounded-xl bg-white border border-slate-200/90 shadow-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-6 rounded-lg bg-sky-100 flex items-center justify-center text-sky-600">
                  <ShieldCheck className="size-3.5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-900">Notice vérifiée</div>
                  <div className="text-[8px] text-slate-400">100% officiel</div>
                </div>
              </div>
              <span className="text-[10px] font-bold text-sky-600">✓ Prêt</span>
            </div>
          </div>

          {/* Bottom Button inside phone */}
          <div className="p-3 pt-0">
            <div className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs text-center shadow-md shadow-blue-500/25 flex items-center justify-center gap-1.5">
              <Camera className="size-3.5" />
              <span>Scanner la boîte</span>
            </div>
            {/* iOS home bar */}
            <div className="w-20 h-1 bg-slate-300 rounded-full mx-auto mt-2" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
