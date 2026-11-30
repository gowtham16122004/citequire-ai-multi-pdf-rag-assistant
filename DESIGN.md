# CiteQuire AI — Design System & Brand Identity

## 1. Brand Identity & Vision

CiteQuire is a modern, premium AI Multi-PDF research assistant delivering source-backed answers with verifiable page citations.
Its aesthetic balances **Linear's layout precision**, **Claude's conversational clarity**, and **Vercel's visual refinement**.

### Approved Logo & Monogram
- **Asset**: `frontend/public/brand/citequire-logo.svg`
- **Favicon**: `frontend/public/brand/favicon.svg` (and referenced in `frontend/index.html`)
- **Symbolism**: Combines a solid charcoal `#18181B` 'C' monogram with a clean indigo `#6254D9` research node/tail forming a distinctive 'Q'.
- **Geometry**:
  ```svg
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
    <path d="M61 21H39Q21 21 21 40V60Q21 79 40 79H61" stroke="#18181B" stroke-width="10" stroke-linecap="round" />
    <circle cx="65" cy="41" r="19" stroke="#6254D9" stroke-width="8" />
    <path d="M77 55L91 70" stroke="#6254D9" stroke-width="8" stroke-linecap="round" />
  </svg>
  ```
- **Wordmark**: `CiteQuire` set in **Manrope**, weight **800**, 20–22px, with tight tracking (`-0.02em`).
- **No decorative badges** or gradients behind the brandmark.

---

## 2. Color Palette & Design Tokens

Scoped design tokens declared in `frontend/src/styles/tokens.css`:

```css
--color-canvas: #FAFAFC;        /* Crisp, calm off-white application canvas */
--color-surface: #FFFFFF;       /* Pure white elevated cards and composer */
--color-sidebar: #F5F5F8;       /* Refined cool-neutral sidebar background */
--color-text-primary: #18181B;  /* High-contrast charcoal for primary text */
--color-text-secondary: #71717A;/* Neutral gray for secondary metadata & subtitles */
--color-brand: #6254D9;         /* Signature indigo chromatic accent */
--color-brand-hover: #5144C4;   /* Deepened indigo interactive hover */
--color-brand-subtle: #EFEDFF;  /* Soft lavender tint for badges & icons */
--color-border: #E5E5EB;        /* Hairline border for crisp structural separation */
--color-success: #16A34A;       /* Green for indexing / active connection status */
```

### Strategic Use of Indigo (`#6254D9`)
- 'Q' node in CiteQuire logo monogram
- Accent word in homepage heading (`Beyond the pages.`)
- Active navigation tab text and 2px bottom indicator
- Active send button in chat composer
- Interactive keyboard focus rings (`0 0 0 2px var(--color-surface), 0 0 0 4px var(--color-brand)`)
- Suggested question icon badges (`background: #EFEDFF; color: #6254D9`)

---

## 3. Typography Scale & Families

### Font Families
- **Manrope**: Display headings and brand wordmark.
  - Homepage Heading: Weight **600**
  - CiteQuire Wordmark: Weight **800**
- **Geist Sans**: Primary interface typography, buttons, subtitles, navigation, composer, suggested questions.
  - Body / Subtitles: Weight **400**
  - Navigation / Buttons: Weight **500**
  - Section Labels: Weight **600**
- **Geist Mono**: Technical metadata, model name (`.hdr-model-name`), chunk counts, file sizes, keyboard hints (`Return ↵`).
  - Weights: **400**, **500**

### Local Hosting & Fallbacks
- Licensed WOFF2 font files hosted locally in `frontend/public/fonts/`:
  - `manrope-600.woff2`, `manrope-800.woff2`
  - `geist-300.woff2`, `geist-400.woff2`, `geist-500.woff2`, `geist-600.woff2`, `geist-700.woff2`
  - `geist-mono-400.woff2`, `geist-mono-500.woff2`, `geist-mono-600.woff2`
- All font declarations configure `font-display: swap`.

### Heading & Subtitle Specifications
- **Homepage Heading**:
  - Text: `Beyond the pages.` (with `pages.` colored in `#6254D9`)
  - Desktop size: `44px` (scale: 42–48px)
  - Tablet size: `38px` (scale: 36–40px)
  - Mobile size: `30px` (scale: 28–32px)
  - Letter spacing: `-0.04em`
  - Line height: `1.15`
  - Alignment: Center
- **Homepage Subtitle**:
  - Text: `Source-backed answers. Clear citations. Deeper understanding.`
  - Font size: `15px`
  - Weight: `400`
  - Color: `#71717A`
  - Margin top: `10px` (compact gap)
  - Line height: `1.5`
  - Alignment: Center

---

## 4. Top Navigation Bar

- **Height**: `56px`
- **Surface**: `#FFFFFF`, bottom border `1px solid #E5E5EB`
- **Modes**:
  1. `Chat` (Icon: `MessageSquare`)
  2. `Summary` (Icon: `FileText`)
  3. `Study Mode` (Icon: `GraduationCap`)
  4. `Compare` (Icon: `GitCompare`)
- **Active Tab**:
  - Color: `#6254D9`
  - Indicator: 2px solid indigo bottom underline (`.hdr-tab-indicator`)
  - No bloated segmented enclosing pill background
- **Model Info**: Displayed in `Geist Mono` with `Cpu` icon (e.g. `gpt-oss-120b`).
- **Connection Status**: Pulse green dot (`#16A34A`) with `Connected` label.
- **Action**: Primary `New Chat` button with charcoal background (`#18181B`).

---

## 5. Homepage Chat Composer

- **Surface**: `#FFFFFF`
- **Border**: `1px solid #E5E5EB`, border-radius `16px`
- **Shadow**: `0 2px 8px rgba(0, 0, 0, 0.03), 0 1px 2px rgba(0, 0, 0, 0.02)`
- **Focus Ring**: `border-color: #6254D9; box-shadow: 0 0 0 1px #6254D9, 0 4px 14px rgba(98, 84, 217, 0.08);`
- **Placeholder**: `Ask anything about your documents…`
- **Controls**:
  - Attachment paperclip button
  - Knowledge base status badge with live document count
  - Monospace keyboard shortcut indicator (`Return ↵`)
  - Circular send button: turns indigo `#6254D9` when query input is present

---

## 6. Suggested Questions Grid

- **Section Eyebrow**: `EXPLORE YOUR KNOWLEDGE` (Geist Sans, 11px, weight 600, letter-spacing `0.08em`, color `#71717A`)
- **Layout**: 2 columns on desktop, 1 column on mobile.
- **Odd Item Handling**: The 5th item spans full width (`grid-column: 1 / -1`).
- **Visual Style**:
  - Border: `1px solid #E5E5EB`, border-radius `12px`
  - Icon Badge: 28×28px lavender badge (`#EFEDFF`) with indigo Lucide icon (`#6254D9`)
  - Hover: subtle card lift, border `#D4D4DC`, indigo right arrow slide
- **Icon Pairing**:
  - Concepts: `Sparkles`
  - Summary: `FileText`
  - Topics: `HelpCircle`
  - Study Notes: `GraduationCap`
  - Conclusions: `Layers`
  - Compare: `GitCompare`

---

## 7. Working Document Animation (`document-scan.lottie`)

- **Component**: `DocumentScanAnimation` in `CitedAnswerChatInput.jsx`
- **Runtime**: `@lottiefiles/dotlottie-react` with `renderConfig: { freezeOnOffscreen: false }`
- **Behavior**:
  - Autoplays and continuously loops at 1x speed
  - Positioned centered above the heading with a compact footprint (~175px visible illustration width)
  - Defensive unfreezing on `load`, `ready`, and `freeze` events
  - Pauses cleanly when `prefers-reduced-motion: reduce` is enabled
  - Unmounts when active conversation begins (`hasMessages === true`)

---

## 8. Preserved Components

- **Document Upload (`FileUpload.jsx`)**:
  - The layered document icon cluster, dashed border, drag-and-drop behavior, and file selection interactions are 100% preserved.
- **Application Logic**:
  - All RAG pipelines, FastAPI endpoints, FAISS vector search, Groq LLM streaming, citation parsing, Summary View, Study Mode View, and Compare View remain intact.
