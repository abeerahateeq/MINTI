# Thinking Copilot (with Mascot Minti)

> **Think first. Write better.**
> An AI writing copilot designed for university students, non-native English speakers, and researchers that cultivates critical thinking, dialectic defense, and language refinement without AI ghostwriting.

---

## 💡 Core Philosophy
Traditional AI writing tools optimize for generating polished text at the cost of intellectual ownership. **Thinking Copilot** reverses this:
- The student remains the intellectual author.
- The AI is a Socratic thinking and writing assistant, never a ghostwriter.
- Issues in reasoning (ambiguity, contradictions, unsupported claims, missing connections) trigger a strict 3-question Socratic budget (Clarify → Connect → Challenge).
- Language problems (grammar, spelling, vocabulary, tone) are addressed constructively with `Original → Suggested change → Why` explanations.

---

## 🎨 Meet Minti
**Minti** is a custom floating mascot character combining the silhouette of a speech bubble and stylized gentle brain folds, holding a tiny pencil and wearing a glowing question-mark lightbulb.
Minti operates across four expressive states:
- 🧭 **Curious**: Unpacking ambiguities and exploratory questions ("Wait, what exactly do you mean by...?")
- 🔎 **Detective**: Investigating contradictions and unsupported claims ("Something doesn't quite connect here...")
- ✨ **Hype**: Celebrating reinforced arguments and defended premises ("Yep — that's much stronger!")
- 🛟 **Rescue**: De-escalating student frustration with supportive scaffolding ("Let's make this easier. I'll walk through it with you.")

---

## 🏗 Architecture & Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide Icons, Canvas Confetti
- **Backend**: Node.js & Express API Gateway (with fallback provider routing)
- **AI Intelligence**: Google Gemini 3.7 Flash via `@google/genai`
- **Persistence**: Local storage & in-memory session sync
- **Thinking XP**: Gamified incentive rewarding dialectic rigor (Clarified claims, Defended arguments, Overcame contradictions) while strictly refusing to reward text shortcuts.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Gemini API Key (set via `GEMINI_API_KEY`)

### Environment Variables
Copy `.env.example` to `.env`:
```env
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="gemini-3.7-flash"
```

### Running Locally
```bash
npm install
npm run dev
```

### Building for Production
```bash
npm run build
npm start
```

---

## 🧪 Socratic Canonical Test Scenario
1. Input:
   > *"AI is bad for students because when students use AI they lose critical thinking. This proves AI should not be used in education."*
2. Minti identifies that:
   - "AI is bad" is an imprecise, colloquial generalization.
   - The causal link between use and loss of thinking is asserted rather than demonstrated.
   - "This proves" is an unsupported absolute warrant.
   - Banning AI does not automatically follow.
3. Socratic Flow:
   - **Question 1 (Clarify)**: Distinction between AI usage vs. uncritical overdependence.
   - **Question 2 (Connect)**: Connecting usage patterns to educational policy.
   - **Question 3 (Challenge)**: Addressing the counterargument of non-enforceability.
4. **Author Defense Check**: Synthesizes verified thesis and confirms ownership before export.
