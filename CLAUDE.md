# CLAUDE.md — Athena Prototype

## Project overview
- A coded, clickable prototype of **Athena (AthenaNotes)**, a study app I designed in Figma.
- Core feature: flashcards with multiple **study modes**: multiple choice, drawing, reveal, and typing.
- Purpose: a **UI/UX portfolio piece** for recruiters. It needs to look polished and feel smooth, not be production-ready.
- **Goal:** a functional prototype shipped and live by **Dec 22**.
- Figma file: https://www.figma.com/design/QS0FJ9fRk0l5AiTqwPddxN/athena1--Copy-?node-id=183-329 (Reveal frames: 2127:1970, 2127:2471, 2127:2731, 2127:2770)

## About me (how to work with me)
- I'm a UX/product designer, **new to coding with AI**. I know basic HTML/CSS/JS.
- Explain what you're doing in plain language, one step at a time.
- Before a big change, tell me the plan in 2–3 bullets and wait for my OK.
- Match my Figma designs closely. Ask me before you invent new UI.

## Tech stack
- **React + Vite** (JavaScript, not TypeScript)
- **Tailwind CSS** for styling
- **HTML Canvas** for the drawing mode
- **Mock data** in a local JSON file. No backend, database, login, or real AI calls.
- **Code hosting:** GitHub repo `athena-prototype`
  - Repo URL: https://github.com/Feitan45/athena-prototype.git
- **Deploy:** GitHub Pages via a GitHub Actions workflow, so I can link or embed it in my Framer portfolio
  - Live URL: `https://feitan45.github.io/athena-prototype/`
  - In `vite.config.js`, set `base: '/athena-prototype/'` so assets load correctly on Pages
  - Add `.github/workflows/deploy.yml` to build and deploy on every push to `main`

## Commands
- `npm install`: install dependencies (first time only)
- `npm run dev`: start the local preview at http://localhost:5173
- `npm run build`: make the production build
- `npm run preview`: check the production build locally
- `git add . && git commit -m "message" && git push`: save my work to GitHub, which auto-deploys the live site

## Project structure
- `/src/components`: reusable UI (Button, Card, ProgressBar, ModeSwitcher)
- `/src/modes`: one file per study mode (MultipleChoice, Drawing, Reveal, Typing)
- `/src/data/decks.json`: sample flashcard decks
- `/src/styles/tokens.css`: colors, fonts, spacing from my Figma design system

## Study modes (behavior)
- **Multiple choice:** pick 1 of 4 answers → instant right/wrong feedback
- **Drawing:** sketch on the card image (pencil, stroke eraser, undo/redo) → **submit** → auto-graded with simple geometry (`src/utils/gradeDrawing.js`; rules per card in `decks.json`) → model answer drawn on top. If marked wrong, the user can tap "I was actually right"
- **Reveal:** see the prompt with blanked-out words/phrases → tap a blank to reveal that word → keep revealing blanks one by one, or tap **Reveal all** → rate the question **Easy**, **Good**, or **Hard**
- **Typing:** type the answer → check it, ignoring case and extra spaces
- Every mode shows progress (e.g. 3/10) and a short summary screen at the end

## Design rules
- **Mobile-first** (390px wide), and it still looks good on desktop
- Use only the tokens in `tokens.css`; never hardcode hex values or font sizes
- Fonts: **Nunito** (headers) and **Inter** (everything else), loaded from Google Fonts

### Colors (put these in `tokens.css`)
| Token | Hex | Use |
|---|---|---|
| `--color-primary` | `#014733` | Dark green: main button backgrounds, icons, key UI, correct-answer text |
| `--color-bg-faded` | `#D9EFE9` | Faded green: button background when active or selected; correct-answer background fill |
| `--color-bg` | `#FFFFFF` | White: main page background |
| `--color-text-on-primary` | `#FFFFFF` | White: text on dark green (primary) buttons |
| `--color-error` | `#85362B` | Wrong answers, error states |
| `--color-text` | `#0D0D0D` | Main text |
| `--color-text-muted` | `#555555` | Gray text: hints, secondary info |

### Type styles (put these in `tokens.css`)
| Style | Font | Weight | Size |
|---|---|---|---|
| Header | Nunito | Bold (700) | 20px |
| Question | Inter | Medium (500) | 20px |
| Explanation | Inter | Semibold (600) | 16px |
| Button text | Inter | Regular (400) | 20px |
| Confirm button | Inter | Semibold (600) | 24px |
| Caption | Inter | Medium italic (500) | 12px |
- Smooth, subtle motion (150–250ms) for card flips and feedback
- Accessible basics: 4.5:1 contrast, visible focus states, keyboard support

## Do / Don't
- **Do** keep components small and readable, and reuse them across modes
  - Keep mobile tap targets at least **44px**
  - Leave roughly **8px or more** between adjacent interactive buttons
  - **Bottom-weighted CTAs:** put primary actions and bottom bars in the lower part of the screen, where thumbs naturally rest
  - **Button states:** include clear default, pressed, loading, and completed states so taps feel responsive
- **Do** handle empty, loading, and error states, even with mock data
- **Do** follow mobile accessibility guidelines (WCAG 2.2 AA)
- **Don't** add new libraries without asking me first
- **Don't** build features outside the study modes (no accounts, no settings, no real AI). I may add these later, so keep the code easy to extend.

## Current status
- [x] Project set up and running locally
- [x] Design tokens added
- [x] Deck list screen
- [x] Multiple choice mode
- [x] Reveal mode
- [x] Typing mode
- [x] Drawing mode
- [x] End-of-session summary (shown on finish and on back mid-session)
- [x] GitHub repo created
- [x] Code pushed to the repo
- [x] GitHub Pages turned on (repo Settings → Pages → Source: GitHub Actions)
- [ ] Live link works and is added to my Framer portfolio
