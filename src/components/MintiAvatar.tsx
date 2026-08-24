import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Search,
  Compass,
  LifeBuoy,
  Lightbulb,
  Zap,
  Waves,
} from 'lucide-react';
import { PersonaMode } from '../types';

interface MintiAvatarProps {
  mode: PersonaMode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isThinking?: boolean;
  className?: string;
  showStatusPill?: boolean;
  interactive?: boolean;
  onDolphinJump?: () => void;
}

type IdleState = 'idle' | 'blink' | 'nod' | 'tilt' | 'swim';

export const MintiAvatar: React.FC<MintiAvatarProps> = ({
  mode,
  size = 'md',
  isThinking = false,
  className = '',
  interactive = true,
  onDolphinJump,
}) => {
  const [isWinking, setIsWinking] = useState(false);
  const [clickSparkle, setClickSparkle] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [idleAction, setIdleAction] = useState<IdleState>('idle');

  // Duolingo-style randomized lively idle behavior loop
  useEffect(() => {
    if (isThinking) return;

    const idleActions: IdleState[] = ['blink', 'nod', 'tilt', 'swim'];
    const interval = setInterval(() => {
      const nextAction = idleActions[Math.floor(Math.random() * idleActions.length)];
      setIdleAction(nextAction);

      const timeout = setTimeout(() => {
        setIdleAction('idle');
      }, 1200);

      return () => clearTimeout(timeout);
    }, 3500 + Math.random() * 2500);

    return () => clearInterval(interval);
  }, [isThinking]);

  const getModeInfo = () => {
    switch (mode) {
      case 'detective':
        return {
          title: 'Dialectic Detective Dolphin',
          icon: Search,
          accentColor: '#0F172A',
          quips: [
            '🐬 What is the empirical premise backing this?',
            '🐬 Premise A and Conclusion B need a tighter bridge.',
            '🐬 I spot an implicit assumption swimming beneath!',
          ],
        };
      case 'hype':
        return {
          title: 'Academic Ally Dolphin',
          icon: Sparkles,
          accentColor: '#1B382B',
          quips: [
            '🐬 Lucid distinction! Deep waters, clear reasoning!',
            '🐬 Solid counter-argument defense!',
            '🐬 This logic is streamlined and airtight!',
          ],
        };
      case 'rescue':
        return {
          title: 'Rescue Scaffolding Dolphin',
          icon: LifeBuoy,
          accentColor: '#5B1324',
          quips: [
            "🐬 Let's break this claim down step-by-step.",
            '🐬 Take a breath — start with a single clear premise.',
            '🐬 I am here to scaffold three distinct angles.',
          ],
        };
      case 'curious':
      default:
        return {
          title: 'Curious Scholar Dolphin',
          icon: Compass,
          accentColor: '#0284C7',
          quips: [
            '🐬 What leads you to that conclusion?',
            '🐬 How would someone argue the opposite?',
            '🐬 Can we clarify that core definition?',
          ],
        };
    }
  };

  const modeInfo = getModeInfo();

  const sizeDimensions = {
    sm: { container: 'w-8 h-8', svgSize: 'w-7 h-7' },
    md: { container: 'w-12 h-12', svgSize: 'w-11 h-11' },
    lg: { container: 'w-16 h-16', svgSize: 'w-14 h-14' },
    xl: { container: 'w-24 h-24', svgSize: 'w-20 h-20' },
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!interactive) return;
    e.stopPropagation();

    setIsWinking(true);
    setClickSparkle(true);
    const randomQuip = modeInfo.quips[Math.floor(Math.random() * modeInfo.quips.length)];
    setBubbleText(randomQuip);

    if (onDolphinJump && Math.random() > 0.6) {
      onDolphinJump();
    }

    setTimeout(() => setIsWinking(false), 900);
    setTimeout(() => setClickSparkle(false), 1200);
    setTimeout(() => setBubbleText(null), 3200);
  };

  // Duolingo-like animated movements
  const getIdleAnimation = () => {
    if (isThinking) {
      return {
        y: [-2, 2, -2],
        rotate: [0, -3, 3, 0],
        scale: [1, 1.05, 1],
      };
    }
    if (isWinking) {
      return {
        scale: [1, 1.12, 1],
        rotate: [-6, 6, 0],
        y: [-4, 0],
      };
    }
    switch (idleAction) {
      case 'nod':
        return { y: [0, -3, 0], rotate: [0, 2, 0], scale: 1 };
      case 'tilt':
        return { rotate: [0, -6, 4, 0], y: [-1, 1, 0], scale: 1.02 };
      case 'swim':
        return { x: [-2, 2, -2], y: [-2, 1, -2], rotate: [-2, 2, -2] };
      case 'blink':
        return { scaleY: [1, 0.92, 1], y: 0 };
      case 'idle':
      default:
        return {
          y: [-1.5, 1.5, -1.5],
          rotate: [0, 1.5, -1.5, 0],
          scale: 1,
        };
    }
  };

  const isBlinking = idleAction === 'blink';

  return (
    <div
      id="minti-dolphin-avatar-root"
      className={`relative flex items-center justify-center select-none ${className}`}
      onClick={handleClick}
      title="Minti the Scholarly Dolphin — Socratic Companion (Click to interact)"
    >
      {/* Animated Dolphin Avatar Stage */}
      <motion.div
        animate={getIdleAnimation()}
        transition={{
          repeat: idleAction === 'idle' || isThinking ? Infinity : 1,
          duration: isThinking ? 1.6 : idleAction === 'idle' ? 3.0 : 0.8,
          ease: 'easeInOut',
        }}
        className={`relative ${sizeDimensions[size].container} rounded-xl bg-gradient-to-b from-[#0F172A] to-[#1E293B] border border-[#334155] shadow-vintage-xs flex items-center justify-center transition-all duration-200 cursor-pointer group hover:border-[#38BDF8] hover:shadow-vintage-sm overflow-hidden`}
      >
        {/* Custom Vector Scholarly Dolphin with Graduation Cap & Monocle */}
        <svg
          viewBox="0 0 48 48"
          className={`${sizeDimensions[size].svgSize} text-[#FFFFFF]`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Oceanic Deep Background */}
          <rect width="48" height="48" rx="10" fill="#0F172A" />

          {/* Water wave ripple subtle glow */}
          <circle cx="24" cy="24" r="18" stroke="#0284C7" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.4" />

          {/* Dolphin Body (Curved Socratic Dolphin) */}
          <path
            d="M8 28C12 29 18 33 23 31C29 29 35 22 41 20C44 19 46 21 46 22C45 25 39 28 34 30C27 34 19 36 12 35C9 34 7 31 8 28Z"
            fill="url(#mintiDolphinGrad)"
            stroke="#38BDF8"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Pale Blue Underbelly */}
          <path
            d="M20 31C26 29 33 24 38 23C41 23 44 24 44 25C42 27 37 30 33 31C26 34 19 35 14 34C15 33 18 32 20 31Z"
            fill="#E0F2FE"
            opacity="0.85"
          />

          {/* Dorsal Fin */}
          <path
            d="M26 23C27 16 30 13 34 12C33 17 31 21 29 23Z"
            fill="#0369A1"
            stroke="#38BDF8"
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Pectoral Side Fin (Flapping) */}
          <motion.path
            animate={
              idleAction === 'swim' || isThinking
                ? { rotate: [0, 15, 0], originX: '30px', originY: '27px' }
                : { rotate: 0 }
            }
            transition={{ duration: 0.6, repeat: Infinity }}
            d="M30 27C33 31 37 34 40 35C38 33 35 30 33 27Z"
            fill="#0284C7"
            stroke="#38BDF8"
            strokeWidth="1"
          />

          {/* Tail Fluke (Animated Wag) */}
          <motion.path
            animate={
              idleAction === 'swim' || isThinking
                ? { rotate: [-8, 8, -8], originX: '10px', originY: '30px' }
                : { rotate: 0 }
            }
            transition={{ duration: 0.5, repeat: Infinity }}
            d="M9 28C6 24 3 23 2 25C4 27 6 28 7 29C6 31 3 32 2 34C4 34 6 32 9 29Z"
            fill="#0369A1"
            stroke="#38BDF8"
            strokeWidth="1"
          />

          {/* Dolphin Eye / Monocle */}
          {isWinking ? (
            <path
              d="M37 21C38.5 22.5 40.5 22.5 41.5 21"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          ) : isBlinking ? (
            <line
              x1="37"
              y1="21"
              x2="41"
              y2="21"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          ) : (
            <>
              {/* Eye Pupil */}
              <circle cx="39" cy="21" r="2.2" fill="#FFFFFF" />
              <circle cx="39.5" cy="20.5" r="1.1" fill="#0F172A" />
              <circle cx="40" cy="20.2" r="0.4" fill="#FFFFFF" />
            </>
          )}

          {/* Golden Socratic Monocle & Rim */}
          <circle cx="39" cy="21" r="3.6" stroke="#F59E0B" strokeWidth="1" fill="none" />
          <path d="M37 23.5L34 27" stroke="#F59E0B" strokeWidth="0.8" strokeDasharray="1 1" />

          {/* Oxford Graduation Mortarboard Cap */}
          <g transform="translate(30, 8) rotate(-6)">
            {/* Cap Skull Base */}
            <path d="M4 6C4 4.5 7 3.5 10 3.5C13 3.5 16 4.5 16 6V7.5C16 9 13 10 10 10C7 10 4 9 4 7.5V6Z" fill="#0F172A" />
            {/* Diamond Board */}
            <polygon points="10,1 19,4 10,7 1,4" fill="#1E293B" stroke="#F59E0B" strokeWidth="0.8" />
            {/* Golden Button & Tassel */}
            <circle cx="10" cy="4" r="1" fill="#F59E0B" />
            <path d="M10 4C12 5.5 14 7 15 9.5" stroke="#F59E0B" strokeWidth="0.9" strokeLinecap="round" />
            <rect x="14.5" y="9.5" width="1.5" height="2" rx="0.5" fill="#F59E0B" />
          </g>

          {/* Friendly Snout Smile */}
          <path
            d="M42 24C43.5 25 45 25 45.5 24"
            stroke="#0F172A"
            strokeWidth="0.9"
            strokeLinecap="round"
          />

          {/* Little Blowhole Water Sparkle */}
          <circle cx="35" cy="18" r="0.8" fill="#38BDF8" />

          <defs>
            <linearGradient id="mintiDolphinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="60%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
        </svg>

        {/* Dynamic Thinking / Dolphin status badge */}
        <div
          id="minti-spark-indicator"
          className={`absolute top-0.5 right-0.5 p-0.5 rounded-full shadow-xs border ${
            isThinking
              ? 'bg-[#0284C7] text-[#FFFFFF] border-[#38BDF8] animate-pulse'
              : 'bg-[#1E293B] text-[#38BDF8] border-[#334155]'
          }`}
          title={isThinking ? 'Minti is swimming through dialectic chains...' : 'Minti the Socratic Dolphin'}
        >
          {isThinking ? (
            <Zap className="w-2 h-2 text-[#FFFFFF]" />
          ) : (
            <Waves className="w-2 h-2 text-[#38BDF8]" />
          )}
        </div>

        {/* Click splash animation */}
        {clickSparkle && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1.2 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-[#0284C7]/25 pointer-events-none"
          >
            <Sparkles className="w-4 h-4 text-[#FDE047] animate-spin" />
          </motion.div>
        )}
      </motion.div>

      {/* Floating Quip Speech Bubble on Click */}
      <AnimatePresence>
        {bubbleText && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: -4, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-lg bg-[#0F172A] text-[#FFFFFF] text-scale-3xs font-medium whitespace-nowrap shadow-vintage-md border border-[#334155] flex items-center gap-1.5"
          >
            <Sparkles className="w-3 h-3 text-[#38BDF8] flex-shrink-0" />
            <span>{bubbleText}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
