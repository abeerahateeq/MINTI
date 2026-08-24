import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Waves, X, Compass, Volume2, VolumeX } from 'lucide-react';

interface OceanicEasterEggProps {
  isOpen: boolean;
  onClose: () => void;
}

const PHILOSOPHICAL_QUOTES = [
  {
    quote: "“The soul, like the dolphin, navigates the deep currents of dialectic truth.”",
    author: "MINTI Socratic Philosophy",
  },
  {
    quote: "“In the ocean of ideas, questioning is the current that moves us forward.”",
    author: "Dialectic Principle",
  },
  {
    quote: "“Deep waters test the strength of every anchor and every premise.”",
    author: "Scholarly Reflection",
  },
];

export const OceanicEasterEgg: React.FC<OceanicEasterEggProps> = ({ isOpen, onClose }) => {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Play synthesized ocean wave & dolphin sound via Web Audio API
  useEffect(() => {
    if (!isOpen) return;

    // Pick random quote
    setQuoteIndex(Math.floor(Math.random() * PHILOSOPHICAL_QUOTES.length));

    if (!soundEnabled) return;

    try {
      const AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      // Synthesize gentle ocean wave sound
      const bufferSize = ctx.sampleRate * 2.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.8));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 1.0);
      filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 2.5);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.5);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();

      // Synthesize playful dolphin chirp / frequency modulation
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, ctx.currentTime + 0.9);
      osc.frequency.exponentialRampToValueAtTime(2600, ctx.currentTime + 1.2);
      osc.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 1.5);
      osc.frequency.exponentialRampToValueAtTime(2900, ctx.currentTime + 1.7);

      oscGain.gain.setValueAtTime(0.001, ctx.currentTime + 0.9);
      oscGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 1.1);
      oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.9);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(ctx.currentTime + 0.9);
      osc.stop(ctx.currentTime + 2.0);

      // Auto-cleanup
      setTimeout(() => {
        try {
          ctx.close();
        } catch {
          // ignore
        }
      }, 3000);
    } catch {
      // Audio context might be restricted before user gesture
    }
  }, [isOpen, soundEnabled]);

  if (!isOpen) return null;

  const currentQuote = PHILOSOPHICAL_QUOTES[quoteIndex];

  return (
    <AnimatePresence>
      <motion.div
        id="oceanic-easter-egg-screen"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden cursor-pointer select-none"
        style={{
          background: 'linear-gradient(180deg, #0284C7 0%, #0369A1 25%, #075985 55%, #0C4A6E 80%, #082F49 100%)',
        }}
        onClick={onClose}
      >
        {/* Sunbeams / Caustics Effect */}
        <div className="absolute inset-0 pointer-events-none opacity-30 overflow-hidden">
          <div
            className="w-[200%] h-full absolute -top-20 -left-1/2 bg-gradient-to-b from-[#E0F2FE]/40 via-transparent to-transparent transform -rotate-12 animate-pulse"
            style={{ animationDuration: '4s' }}
          />
          <div
            className="w-[150%] h-full absolute -top-10 -left-1/4 bg-gradient-to-b from-[#BAE6FD]/30 via-transparent to-transparent transform rotate-6 animate-pulse"
            style={{ animationDuration: '6s' }}
          />
        </div>

        {/* Ambient Rising Bubbles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                y: '105vh',
                x: `${(i * 5) + Math.random() * 4}%`,
                opacity: 0.2 + Math.random() * 0.6,
                scale: 0.5 + Math.random() * 1.2,
              }}
              animate={{
                y: '-10vh',
                x: `${(i * 5) + Math.sin(i) * 20}%`,
              }}
              transition={{
                duration: 4 + Math.random() * 5,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: 'linear',
              }}
              className="absolute w-4 h-4 rounded-full bg-gradient-to-tr from-[#FFFFFF]/30 to-[#BAE6FD]/80 border border-[#FFFFFF]/40 shadow-xs"
            />
          ))}
        </div>

        {/* Ambient Swaying Sea Kelp at bottom */}
        <div className="absolute bottom-0 inset-x-0 h-36 pointer-events-none flex justify-around opacity-40">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={`kelp-${i}`}
              animate={{
                rotate: [ -8, 8, -8 ],
              }}
              transition={{
                duration: 3 + (i % 3),
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-4 h-40 bg-gradient-to-t from-[#064E3B] to-[#047857] rounded-t-full origin-bottom transform"
              style={{
                height: `${90 + (i % 5) * 15}px`,
                width: `${12 + (i % 3) * 6}px`,
              }}
            />
          ))}
        </div>

        {/* Top Controls Bar */}
        <div
          className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between z-20"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#0369A1]/60 backdrop-blur-md border border-[#38BDF8]/40 text-[#FFFFFF] shadow-vintage-md">
            <Waves className="w-4 h-4 text-[#7DD3FC] animate-pulse" />
            <span className="font-serif-display font-bold text-scale-xs tracking-wide">
              MINTI Oceanic Wisdom Dive
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2.5 rounded-full bg-[#0369A1]/60 hover:bg-[#0284C7]/80 text-[#FFFFFF] border border-[#38BDF8]/40 transition-colors cursor-pointer shadow-vintage-xs"
              title={soundEnabled ? 'Mute Sounds' : 'Enable Ocean Sounds'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-[#0C4A6E]/80 hover:bg-[#075985] text-[#FFFFFF] border border-[#38BDF8]/50 text-scale-xs font-serif-display font-semibold transition-all flex items-center gap-1.5 shadow-vintage-md cursor-pointer hover:scale-105"
            >
              <span>Ascend to Surface</span>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Stage: Leaping Dolphin Animation */}
        <div className="relative w-full max-w-4xl h-80 flex items-center justify-center pointer-events-none z-10">
          {/* Surface Water Line Waves */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-transparent via-[#7DD3FC]/70 to-transparent" />

          {/* Water Splash Particles */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.4, 0], opacity: [0, 0.9, 0] }}
            transition={{ duration: 1.2, delay: 0.9, times: [0, 0.5, 1] }}
            className="absolute top-1/2 left-1/4 -translate-y-1/2 w-24 h-24 rounded-full bg-[#E0F2FE]/40 blur-sm pointer-events-none"
          />
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.6, 0], opacity: [0, 0.9, 0] }}
            transition={{ duration: 1.2, delay: 1.6, times: [0, 0.5, 1] }}
            className="absolute top-1/2 right-1/4 -translate-y-1/2 w-28 h-28 rounded-full bg-[#E0F2FE]/40 blur-sm pointer-events-none"
          />

          {/* The Scholarly Dolphin In Flight (Parabolic Arc) */}
          <motion.div
            initial={{
              x: '-45vw',
              y: '22vh',
              rotate: -45,
              scale: 0.85,
            }}
            animate={{
              x: ['-45vw', '-10vw', '10vw', '45vw'],
              y: ['22vh', '-25vh', '-25vh', '22vh'],
              rotate: [-45, -15, 25, 60],
              scale: [0.85, 1.15, 1.15, 0.9],
            }}
            transition={{
              duration: 2.8,
              ease: 'easeInOut',
              repeat: Infinity,
              repeatDelay: 1.2,
            }}
            className="relative flex items-center justify-center filter drop-shadow-[0_12px_24px_rgba(2,132,199,0.5)]"
          >
            {/* Custom High-Res Scholarly Dolphin SVG */}
            <svg
              viewBox="0 0 160 120"
              className="w-48 h-36 sm:w-60 sm:h-44 text-[#FFFFFF]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Water Splash Ring around snout */}
              <circle cx="140" cy="55" r="8" stroke="#BAE6FD" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />

              {/* Dolphin Body */}
              <path
                d="M15 75C25 78 40 85 55 80C75 75 95 55 125 50C140 48 152 52 155 56C152 62 135 70 120 75C95 85 70 95 45 92C32 90 20 85 15 75Z"
                fill="url(#dolphinGradient)"
                stroke="#0284C7"
                strokeWidth="2"
              />

              {/* Dolphin Underbelly (Pale Silver / Light Blue) */}
              <path
                d="M55 80C75 75 95 62 120 60C135 59 148 62 150 64C145 68 130 74 115 78C90 86 68 92 48 90C45 88 50 82 55 80Z"
                fill="#F0F9FF"
                opacity="0.9"
              />

              {/* Dorsal Fin */}
              <path
                d="M80 58C85 40 92 32 102 30C100 42 96 52 92 56Z"
                fill="#0369A1"
                stroke="#0284C7"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Side Flipper / Pectoral Fin */}
              <path
                d="M95 72C105 82 115 90 125 92C118 88 110 80 105 73Z"
                fill="#0284C7"
                stroke="#0369A1"
                strokeWidth="1.5"
              />

              {/* Flukes / Tail Fin */}
              <path
                d="M18 76C10 66 2 64 0 68C6 74 12 76 14 78C12 82 4 86 2 92C8 90 14 84 20 78Z"
                fill="#0369A1"
                stroke="#0284C7"
                strokeWidth="1.5"
              />

              {/* Dolphin Eye with Academic Monocle */}
              <circle cx="132" cy="52" r="3.5" fill="#0F172A" />
              <circle cx="133.5" cy="51" r="1.2" fill="#FFFFFF" />

              {/* Golden Socratic Monocle & Cord */}
              <circle cx="132" cy="52" r="6" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
              <path d="M128 56C122 62 118 68 115 72" stroke="#F59E0B" strokeWidth="1" strokeDasharray="2 2" />

              {/* Scholarly Oxford Cap (Mortarboard) */}
              <g transform="translate(108, 22) rotate(-8)">
                {/* Cap Base */}
                <path d="M12 14C12 11 18 9 24 9C30 9 36 11 36 14V17C36 20 30 22 24 22C18 22 12 20 12 17V14Z" fill="#0F172A" />
                {/* Diamond Flat Top */}
                <polygon points="24,2 46,9 24,16 2,9" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.2" />
                {/* Golden Button & Tassel */}
                <circle cx="24" cy="9" r="2" fill="#F59E0B" />
                <path d="M24 9C28 12 32 16 34 22" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" />
                <rect x="33" y="22" width="3" height="5" rx="1" fill="#F59E0B" />
              </g>

              {/* Snout Smile */}
              <path d="M144 59C147 61 150 61 152 59" stroke="#0F172A" strokeWidth="1.2" strokeLinecap="round" />

              {/* Gradients */}
              <defs>
                <linearGradient id="dolphinGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0284C7" />
                  <stop offset="50%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
              </defs>
            </svg>

            {/* Sparkle Aura following dolphin */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              className="absolute -top-4 -right-4"
            >
              <Sparkles className="w-6 h-6 text-[#FDE047]" />
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom Banner with Socratic Quote */}
        <div
          className="w-full max-w-2xl mx-auto px-6 pb-8 z-20 text-center space-y-3"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="p-5 rounded-2xl bg-[#0F172A]/80 backdrop-blur-md border border-[#38BDF8]/40 shadow-vintage-lg text-[#FFFFFF] space-y-2"
          >
            <div className="flex items-center justify-center gap-2 text-scale-2xs font-mono uppercase tracking-widest text-[#7DD3FC]">
              <Compass className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Socratic Oceanic Dive</span>
            </div>
            <p className="text-scale-sm sm:text-scale-base font-serif-display italic text-[#F0F9FF] leading-relaxed">
              {currentQuote.quote}
            </p>
            <p className="text-scale-3xs font-mono text-[#94A3B8]">
              — {currentQuote.author}
            </p>
          </motion.div>

          <p className="text-scale-3xs font-mono text-[#BAE6FD]/80">
            Click anywhere or press &apos;Ascend to Surface&apos; to resume your manuscript
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
