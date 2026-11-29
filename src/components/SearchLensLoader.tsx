'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Search } from 'lucide-react';

interface SearchLensLoaderProps {
  title: string;
  status?: string;
  className?: string;
}

export default function SearchLensLoader({
  title,
  status,
  className = '',
}: SearchLensLoaderProps) {
  return (
    <div
      className={`w-full bg-white/95 backdrop-blur-md rounded-3xl border border-blue-200/90 p-8 sm:p-10 shadow-lg text-center flex flex-col items-center justify-center space-y-5 relative overflow-hidden ${className}`}
    >
      {/* Background Soft Ambient Light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-blue-100/60 blur-3xl rounded-full pointer-events-none" />

      {/* Optical Search Lens Animation Stage */}
      <div className="relative size-24 sm:size-28 flex items-center justify-center">
        
        {/* Animated Expanding Radar Pulse Wave */}
        <motion.div
          animate={{ scale: [1, 1.7, 2], opacity: [0.6, 0.25, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          className="absolute inset-0 rounded-full border-2 border-blue-400 pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.4, 1.8], opacity: [0.5, 0.2, 0] }}
          transition={{ duration: 2.2, delay: 0.6, repeat: Infinity, ease: 'easeOut' }}
          className="absolute inset-0 rounded-full border border-sky-300 pointer-events-none"
        />

        {/* Reticle Focus Corner Brackets [ ] */}
        <div className="absolute inset-1 pointer-events-none">
          {/* Top-Left */}
          <motion.span
            animate={{ x: [-2, 0, -2], y: [-2, 0, -2] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 left-0 size-3.5 border-t-2 border-l-2 border-blue-600 rounded-tl-sm block"
          />
          {/* Top-Right */}
          <motion.span
            animate={{ x: [2, 0, 2], y: [-2, 0, -2] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 right-0 size-3.5 border-t-2 border-r-2 border-blue-600 rounded-tr-sm block"
          />
          {/* Bottom-Left */}
          <motion.span
            animate={{ x: [-2, 0, -2], y: [2, 0, 2] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-0 left-0 size-3.5 border-b-2 border-l-2 border-blue-600 rounded-bl-sm block"
          />
          {/* Bottom-Right */}
          <motion.span
            animate={{ x: [2, 0, 2], y: [2, 0, 2] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-0 right-0 size-3.5 border-b-2 border-r-2 border-blue-600 rounded-br-sm block"
          />
        </div>

        {/* Outer Rotating Search Lens Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2.5 rounded-full border-2 border-dashed border-blue-300"
        />

        {/* Glass Lens Core with Gradient & Reflection */}
        <div className="relative size-16 sm:size-18 rounded-full bg-gradient-to-br from-blue-500 via-sky-500 to-blue-600 p-0.5 shadow-md flex items-center justify-center overflow-hidden">
          {/* Inner Glass Orb */}
          <div className="w-full h-full rounded-full bg-gradient-to-br from-sky-400/90 to-blue-700/95 flex items-center justify-center relative overflow-hidden">
            {/* Top Glass Highlight Reflection */}
            <div className="absolute top-1 left-2 right-2 h-4 bg-white/35 rounded-full blur-[1px]" />

            {/* Moving Laser Scan Sweep Line */}
            <motion.div
              animate={{ y: [-30, 30, -30] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_8px_#ffffff]"
            />

            {/* Center Search / Aperture Icon */}
            <motion.div
              animate={{ scale: [0.95, 1.08, 0.95], rotate: [0, 8, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 text-white"
            >
              <Search className="size-6 sm:size-7 drop-shadow-md stroke-[2.4]" />
            </motion.div>
          </div>
        </div>

        {/* Orbiting Sparkle Satellite */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 pointer-events-none"
        >
          <div className="size-4 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1">
            <Sparkles className="size-2.5 fill-current" />
          </div>
        </motion.div>
      </div>

      {/* Title & Status Message */}
      <div className="space-y-1.5 px-2 relative z-10">
        <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
          {title}
        </h2>
        {status && (
          <p className="text-xs text-blue-600 font-semibold animate-pulse">
            {status}
          </p>
        )}
      </div>

      {/* Sleek Progress Indicator */}
      <div className="w-44 h-1.5 bg-slate-100 rounded-full overflow-hidden relative shadow-inner">
        <motion.div
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-1/2 h-full bg-gradient-to-r from-blue-500 via-sky-400 to-blue-600 rounded-full"
        />
      </div>
    </div>
  );
}
