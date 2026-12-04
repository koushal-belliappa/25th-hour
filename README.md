# THE 25TH HOUR

Interactive single-page web experience for the **COGNEX UI/UX Design Battle** at **KVG College of Engineering**.

> Every night after `23:59:59`, the workshop clock discovers one extra hour (`24:00 → 25:00`). Miss Minutes welcomes you into the Bureau, leads you through twelve interactive chapters, and helps you claim your sixty extra minutes.

---

## Windows Terminal Commands (VS Code PowerShell / Command Prompt)

Open the project folder in VS Code, open a new terminal (`Ctrl + \``), and run:

1. **Install dependencies**
   ```powershell
   npm install
   ```

2. **Start the development server**
   ```powershell
   npm run dev
   ```
   Open the local URL printed by Vite (typically `http://localhost:5173`).

3. **Run the automated verification suite**
   ```powershell
   npm test
   ```
   Runs all Vitest + React Testing Library integration specs in JSDOM.

4. **Create a production build**
   ```powershell
   npm run build
   ```
   Runs `tsc && vite build` to type-check with TypeScript and output static assets into `dist/`.

5. **Preview the production build locally**
   ```powershell
   npm run preview
   ```

---

## Static Deployment Instructions

`npm run build` generates a self-contained static bundle inside the `dist/` folder with relative asset paths (`base: './'`). You can deploy `dist/` to any static host:

- **Netlify / Vercel / Cloudflare Pages**: Connect the repository or drag-and-drop `dist/`, set Build Command to `npm run build`, and Output Directory to `dist`.
- **GitHub Pages / Apache / Nginx / S3**: Upload the contents of `dist/` directly to the web root or subfolder.

---

## Architecture & Key Files

- **State & Local Persistence**: `src/context/ExperienceContext.tsx`
- **3D Character & Lightweight Fallback**: `src/scenes/MissMinutes/MissMinutes3D.tsx`, `src/components/character/MissMinutesFallback.tsx`, `src/components/character/MissMinutesEdgeCameo.tsx`, `src/components/character/AskMissMinutesWidget.tsx`
- **3D Opening Anomaly & Full-Page Scroll Stage**: `src/scenes/Clock/IntroClockScene.tsx`, `src/scenes/Environment/FullPageStage3D.tsx`, `src/hooks/usePageScroll3D.ts`, `src/components/sections/Intro/OpeningSequence.tsx`
- **Audio & Web Speech Engine**: `src/components/audio/soundEngine.ts`, `src/data/dialogue.ts`
- **Navigation, Progress & Living Cursor**: `src/components/navigation/TopNavAndProgress.tsx`, `src/components/collectibles/CollectiblesHud.tsx`, `src/components/LivingCursor.tsx`
- **Interactive Chapter Sections (`src/components/sections/`)**:
  - `Hero/HeroSection.tsx`, `TimePortal/TimePortalSection.tsx`, `LostAndFound/LostAndFoundSection.tsx`, `FrozenWorld/FrozenWorldSection.tsx`
  - `TimeMirror/TimeMirrorSection.tsx`, `DreamMuseum/DreamMuseumSection.tsx`, `PersonalityQuiz/PersonalityQuizSection.tsx`
  - `TimeArchitect/TimeArchitectSection.tsx`, `FutureSimulator/FutureSimulatorSection.tsx`, `TimeCapsule/TimeCapsuleSection.tsx`
  - `ClaimHour/ClaimHourSection.tsx`, `SecretEnding/DepartmentModal.tsx`, `Footer/FooterGoodbyeSection.tsx`
- **PNG Export & Content Data**: `src/components/ticket/TicketRenderer.ts`, `src/data/` (`museumObjects.ts`, `quizData.ts`, `mirrorScenarios.ts`, `architectData.ts`, `collectibles.ts`)
- **Design System Tokens & Styling**: `src/styles/tokens.css`, `src/styles/global.css`
- **Team & Event Configuration**: `src/config/team.ts`
