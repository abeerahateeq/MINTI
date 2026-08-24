# Thinking Copilot — Technical Architecture

## Overview
Thinking Copilot is an AI writing copilot designed for university students, researchers, and writers to cultivate critical thinking, defend ideas, and hone language without AI ghostwriting.

```
┌────────────────────────────────────────────────────────┐
│                   React + TypeScript UI                │
│ (Writing Workspace | Minti Mascot | Socratic Copilot)   │
└───────────────────────────┬────────────────────────────┘
                            │ HTTPS / JSON
┌───────────────────────────▼────────────────────────────┐
│                    Express Backend                     │
│  - Task Classifier & Socratic Engine                   │
│  - Question Budget Controller (Max 3)                  │
│  - 4-Stage Help Ladder & Frustration Detection         │
│  - Gemini 3.7 Flash Reasoning Adapter                  │
└───────────────────────────┬────────────────────────────┘
                            │ Structured Prompting
┌───────────────────────────▼────────────────────────────┐
│                  Google Gemini 3.7 Flash               │
│  (Thinking Intelligence & Socratic Scaffolding)        │
└────────────────────────────────────────────────────────┘
```

## Core Modules
1. **Writing Workspace**: Large distraction-free canvas with dynamic word counts and integrated audit markers.
2. **Socratic State Machine**: 
   - Clarify (Question 1)
   - Connect (Question 2)
   - Challenge (Question 3)
   - Constructive Support (Transition after 3 questions)
3. **Help Ladder**: 4-level progressive assistance (Hint → Guided Options → Explain → Collaborate).
4. **Frustration Engine**: Activates Rescue Mode when interaction friction is detected.
5. **Thinking XP System**: Real-time gamification rewarding dialectic rigor while strictly refusing to reward passive text generation.
6. **Author Defense Check**: Pre-export verification summarizing the student's argument and requesting intellectual confirmation.
