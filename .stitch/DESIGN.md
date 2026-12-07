# Design System: Learning Machine 2.0 (温润纸感知识工作台)

## 1. Visual Theme & Atmosphere
A calm, tactile, paper-inspired desktop study workspace built for deep reading, honest reflection, and steady plan iteration. The atmosphere feels like a sunlit personal study desk with fine cream stationery, crisp ink typography, and quiet structural clarity. Balanced daily-app density (5/10), restrained asymmetric hierarchy (4/10), and subtle hardware-accelerated CSS micro-transitions (4/10).

## 2. Color Palette & Roles
- **Warm Paper Canvas** (`#F6F4EE`) — Primary application background surface, reducing harsh glare during long study sessions
- **Pure Parchment** (`#FFFFFF`) — Elevated reading surfaces, Markdown editors, active cards, and modal dialogs
- **Soft Linen** (`#ECE9E0`) — Secondary panels, list sidebars, table headers, and inactive segmented controls
- **Deep Charcoal Ink** (`#1E2421`) — Primary headings and body copy (strictly never `#000000`)
- **Warm Slate Muted** (`#5C645E`) — Secondary metadata, timestamps, helper text, and subtle labels
- **Whisper Border** (`#DFDDD4`) — Crisp 1px structural dividers and card outlines
- **Pine Sage Accent** (`#1B6B5C`) — Single primary accent (saturation < 80%) for primary CTAs, active states, starter highlight borders, and focus rings
- **Pine Mist Tint** (`#E2EFEA`) — Soft highlight fill for starter guidance cards, active list items, and callout banners
- **Deep Forest Rail** (`#192320`) — Left navigation rail surface anchoring workspace orientation with `#DDE6E2` foreground text

## 3. Typography Rules
- **Display & UI Headings:** `Geist`, `Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`, sans-serif — Tight tracking (`-0.025em`), clear hierarchy driven by weight (600–700) and ink contrast rather than oversized text
- **Body & Reading Copy:** `Noto Sans SC`, `Geist`, sans-serif — Relaxed line-height (`1.75`), minimum `14px`, maximum `65ch` measure in reading previews
- **Monospace:** `JetBrains Mono`, `Cascadia Code`, monospace — Strictly for code, Markdown syntax, diff line numbers, and timestamps
- **Banned:** `Inter` font, generic serif fonts (`Times New Roman`, `Georgia`, `Garamond`), and decorative English uppercase eyebrow labels in Chinese UI

## 4. Component Stylings
- **Buttons:** Clean `8px` radius, flat surface, zero outer neon glow, subtle `-1px` active tactile feedback. Primary uses `#1B6B5C` fill with `#FFFFFF` text; secondary uses `#FFFFFF` with `#DFDDD4` border; danger uses muted terracotta `#9E3F33` on `#FDF2F0`.
- **Cards:** Moderately rounded (`12px`), `1px solid #DFDDD4` border, warm tinted shadow `0 8px 24px rgba(30, 36, 33, 0.06)`. Starter guidance cards use `#E2EFEA` fill with `2px solid #1B6B5C` border and a solid primary action pill.
- **Inputs & Editors:** Clear Chinese label above input, `8px` radius, `#FFFFFF` fill, `#1B6B5C` focus ring. Markdown surfaces maximize vertical reading/writing room.
- **Dialogs & Empty States:** Centered modal cards (`12px` radius) with clear primary/secondary/danger actions; empty states pair a clean line icon with concise next-step guidance.

## 5. Layout Principles
- Desktop-first `240px` fixed left navigation rail paired with a fluid main work area (`max-width: 1200px` centered inside content).
- Asymmetric 2-column or split-pane layouts (`340px` list + reading detail, `50/50` dual-pane feedback-to-plan adjustment) over repetitive 3-equal-card rows.
- Strict spatial separation — no overlapping text or stacked floating elements. Generous `24px–36px` page padding.

## 6. Motion & Interaction
- Crisp `150ms–200ms` transitions exclusively on `transform`, `opacity`, `background-color`, and `border-color`.
- No jarring layout shifts, no linear robotic progress bars, no decorative floating animations.

## 7. Anti-Patterns (Banned)
- No emojis anywhere in UI chrome
- No `Inter` font, no pure black (`#000000`), no purple/blue AI neon gradients or outer glows
- No decorative English eyebrow tags (`PROJECT OVERVIEW`, `REVIEW CHANGES`, etc.)
- No fabricated metrics or fake analytics numbers
- No 3-column equal-weight card grids where hierarchy is needed
