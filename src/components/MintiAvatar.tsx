import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Search,
  Compass,
  LifeBuoy,
  Lightbulb,
  Zap,
} from 'lucide-react';
import { PersonaMode } from '../types';

interface MintiAvatarProps {
  mode: PersonaMode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isThinking?: boolean;
  className?: string;
  showStatusPill?: boolean;
  interactive?: boolean;
}

type IdleState = 'idle' | 'blink' | 'nod' | 'tilt' | 'look';

export const MintiAvatar: React.FC<MintiAvatarProps> = ({
  mode,
  size = 'md',
  isThinking = false,
  className = '',
  showStatusPill = true,
  interactive = true,
}) => {
  const [isWinking, setIsWinking] = useState(false);
  const [clickSparkle, setClickSparkle] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [idleAction, setIdleAction] = useState<IdleState>('idle');

  // Randomized idle behavior loop
  useEffect(() => {
    if (isThinking) return;

    const idleActions: IdleState[] = ['blink', 'nod', 'tilt', 'look'];
    const interval = setInterval(() => {
      const nextAction = idleActions[Math.floor(Math.random() * idleActions.length)];
      setIdleAction(nextAction);

      const timeout = setTimeout(() => {
        setIdleAction('idle');
      }, 1000);

      return () => clearTimeout(timeout);
    }, 4000 + Math.random() * 3000);

    return () => clearInterval(interval);
  }, [isThinking]);

  const getModeInfo = () => {
    switch (mode) {
      case 'detective':
        return {
          title: 'Detective',
          icon: Search,
          accentColor: '#0F172A',
          borderColor: 'border-[#334155]',
          quips: [
            'What is the empirical premise backing this?',
            'Premise A and Conclusion B need a tighter bridge.',
            'I spot an implicit assumption right here.',
          ],
        };
      case 'hype':
        return {
          title: 'Hype Peer',
          icon: Sparkles,
          accentColor: '#1B382B',
          borderColor: 'border-[#1B382B]',
          quips: [
            'Your counter-argument handling is solid.',
            'Clear distinction between causality and correlation!',
            'This reasoning is disciplined and coherent.',
          ],
        };
      case 'rescue':
        return {
          title: 'Rescue',
          icon: LifeBuoy,
          accentColor: '#5B1324',
          borderColor: 'border-[#5B1324]',
          quips: [
            "Let's break this claim down step-by-step.",
            'No rush — start with a single clear premise.',
            'I am here to scaffold three distinct angles.',
          ],
        };
      case 'curious':
      default:
        return {
          title: 'Curious Peer',
          icon: Compass,
          accentColor: '#0F172A',
          borderColor: 'border-[#1E293B]',
          quips: [
            'What leads you to that conclusion?',
            'How would someone argue the opposite?',
            'Can you clarify that core definition?',
          ],
        };
    }
  };

  const modeInfo = getModeInfo();

  const sizeDimensions = {
    sm: { container: 'w-8 h-8', svg: 24, eyeR: 2.2 },
    md: { container: 'w-12 h-12', svg: 36, eyeR: 3.2 },
    lg: { container: 'w-16 h-16', svg: 48, eyeR: 4.2 },
    xl: { container: 'w-24 h-24', svg: 72, eyeR: 6.5 },
  };

  const handleClick = () => {
    if (!interactive) return;
    setIsWinking(true);
    setClickSparkle(true);
    const randomQuip = modeInfo.quips[Math.floor(Math.random() * modeInfo.quips.length)];
    setBubbleText(randomQuip);
    setTimeout(() => setIsWinking(false), 800);
    setTimeout(() => setClickSparkle(false), 1100);
    setTimeout(() => setBubbleText(null), 3000);
  };

  // Idle movement transform
  const getIdleAnimation = () => {
    if (isThinking) {
      return {
        y: [-1.5, 1.5, -1.5],
        rotate: [0, -1.5, 1.5, 0],
        scale: [1, 1.03, 1],
      };
    }
    if (isWinking) {
      return { scale: 1.06, rotate: -3 };
    }
    switch (idleAction) {
      case 'nod':
        return { y: [0, 2, 0], rotate: 0, scale: 1 };
      case 'tilt':
        return { rotate: [0, -4, 0], y: 0, scale: 1.01 };
      case 'look':
        return { x: [0, 2, -2, 0], y: 0, scale: 1 };
      case 'blink':
        return { scaleY: [1, 0.94, 1], y: 0 };
      case 'idle':
      default:
        return { y: [-1, 1, -1], rotate: 0, scale: 1 };
    }
  };

  const isBlinking = idleAction === 'blink';

  return (
    <div
      id="minti-avatar-container"
      className={`relative flex items-center justify-center select-none ${className}`}
      onClick={handleClick}
      title="Minti — Socratic Companion (Click to interact)"
    >
      {/* Refined Monochrome Minti Stage */}
      <motion.div
        animate={getIdleAnimation()}
        transition={{
          repeat: idleAction === 'idle' || isThinking ? Infinity : 1,
          duration: isThinking ? 1.8 : idleAction === 'idle' ? 3.5 : 0.8,
          ease: 'easeInOut',
        }}
        className={`relative ${sizeDimensions[size].container} rounded-xl bg-[#0F172A] border border-[#334155] shadow-vintage-xs flex items-center justify-center transition-all duration-200 cursor-pointer group hover:border-[#64748B] hover:shadow-vintage-sm overflow-hidden`}
      >
        {/* Custom Monochrome Socratic Minti Face Vector */}
        <svg
          viewBox="0 0 48 48"
          className="w-full h-full p-1 text-[#F8FAFC]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle Oxford/Slate Gradient Background */}
          <rect width="48" height="48" rx="10" fill="#0F172A" />

          {/* Academic Head Outline / Hood */}
          <path
            d="M12 20C12 13.3726 17.3726 8 24 8C30.6274 8 36 13.3726 36 20V34C36 37.3137 33.3137 40 30 40H18C14.6863 40 12 37.3137 12 34V20Z"
            fill="#1E293B"
            stroke="#475569"
            strokeWidth="1.5"
          />

          {/* Scholar Ear Tufts / Brow Wings */}
          <path
            d="M14 11L18 16M34 11L30 16"
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Socratic Round Spectacles */}
          {/* Left Lens */}
          <circle
            cx="19"
            cy="23"
            r="6"
            fill="#0F172A"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />
          {/* Right Lens */}
          <circle
            cx="29"
            cy="23"
            r="6"
            fill="#0F172A"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />
          {/* Spectacle Bridge */}
          <path
            d="M25 23H23"
            stroke="#E2E8F0"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Left Eye */}
          {isWinking ? (
            <path
              d="M16 23C17.5 25 20.5 25 22 23"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : isBlinking ? (
            <line
              x1="16"
              y1="23"
              x2="22"
              y2="23"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : (
            <>
              <circle cx="19" cy="23" r="2.8" fill="#FFFFFF" />
              <circle cx="20" cy="22" r="1" fill="#0F172A" />
            </>
          )}

          {/* Right Eye */}
          {isBlinking ? (
            <line
              x1="26"
              y1="23"
              x2="32"
              y2="23"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : (
            <>
              <circle cx="29" cy="23" r="2.8" fill="#FFFFFF" />
              <circle cx="30" cy="22" r="1" fill="#0F172A" />
            </>
          )}

          {/* Dialectic Beak / Quill Pen Tip */}
          <path
            d="M24 26L22 30H26L24 26Z"
            fill="#CBD5E1"
            stroke="#94A3B8"
            strokeWidth="0.8"
          />

          {/* Thoughtful Smile Arc */}
          <path
            d="M21 33C22.5 34.5 25.5 34.5 27 33"
            stroke="#64748B"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Subtle Oxford Green or Blue Academic Accent Crest */}
          <circle cx="24" cy="37.5" r="1.5" fill="#1B382B" stroke="#475569" strokeWidth="0.5" />
        </svg>

        {/* Subtle thinking/curious indicator */}
        <div
          id="minti-spark-indicator"
          className={`absolute top-0.5 right-0.5 p-0.5 rounded-full shadow-xs border ${
            isThinking
              ? 'bg-[#0284C7] text-[#FFFFFF] border-[#38BDF8] animate-pulse'
              : 'bg-[#1E293B] text-[#94A3B8] border-[#334155]'
          }`}
          title={isThinking ? 'Minti is analyzing...' : 'Minti Socratic Interlocutor'}
        >
          {isThinking ? (
            <Zap className="w-2 h-2 text-[#FFFFFF]" />
          ) : (
            <Lightbulb className="w-2 h-2" />
          )}
        </div>

        {/* Subtle click feedback */}
        {clickSparkle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-[#0284C7]/20 pointer-events-none"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FFFFFF] animate-spin" />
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
