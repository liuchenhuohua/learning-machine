# Design System: Learning Machine 2.0 (阳光杂志风书桌 · 方案 2)

## 1. Visual Theme & Atmosphere
A sunlit, editorial, paper-inspired desktop study workspace. Replacing heavy dark sidebars with a light floating pill navigation bar over warm ivory paper (`#FAF7F2`), generous whitespace, crisp ink typography, and warm terracotta (`#C85A32`) accents. Balanced daily-app density (5/10), expressive editorial hierarchy (6/10), and subtle CSS transitions (4/10).

## 2. Color Palette & Roles
- **Ivory Paper** (`#FAF7F2`) — Primary application background canvas
- **Warm Parchment** (`#FFFFFF`) — Elevated cards, Markdown surfaces, floating pill bar, and modal dialogs
- **Soft Sand** (`#F3EFE8`) — Secondary panels, list sidebars, and hover states
- **Deep Charcoal Ink** (`#1E2421`) — Primary headings and body copy (strictly never `#000000`)
- **Warm Slate Muted** (`#5C645E`) — Secondary metadata, timestamps, and helper labels
- **Whisper Border** (`#E6E1D8`) — Crisp 1px structural dividers and card outlines
- **Terracotta Accent** (`#C85A32` / hover `#B04B26`) — Single primary accent for primary CTAs, active nav pills, and starter guidance highlights
- **Terracotta Tint** (`#FBF0EC`) — Soft highlight fill for starter guidance cards and active navigation pills

## 3. Typography Rules
- **Display & UI Headings:** `Geist`, `Noto Sans SC`, `PingFang SC`, `Microsoft YaHei`, sans-serif
- **Body & Reading Copy:** `Noto Sans SC`, `Geist`, sans-serif — Line-height `1.75`, min `14px`
- **Monospace:** `JetBrains Mono`, `Cascadia Code`, monospace — For Markdown syntax, diff line numbers, and timestamps
- **Banned:** `Inter`, generic serif fonts, `#000000`, and decorative English uppercase eyebrows

## 4. Component & Layout Principles
- **Floating Pill Navigation:** Sticky centered top pill bar (`max-width: 1120px`, translucent white with backdrop blur), hosting the project switcher dropdown on the left, 5 navigation pills in the center, and utility icons + primary "记录反馈" pill CTA on the right.
- **Cards & Surfaces:** Generously rounded (`16px`) cards with warm subtle shadows (`0 10px 30px rgba(30,36,33,0.06)`), `999px` pill buttons.
- **Dark Mode:** Warm charcoal brown (`#1B1917` / `#24211E`) paired with soft terracotta (`#E27D57`) for comfortable night reading.
