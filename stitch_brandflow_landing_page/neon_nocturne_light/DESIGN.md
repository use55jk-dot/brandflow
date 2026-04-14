# Design System Specification: Light Mode Editorial

## 1. Overview & Creative North Star
**The Creative North Star: "The Digital Curator"**

This design system moves away from the dense, neon-heavy aesthetics of typical futuristic interfaces toward a high-end, editorial "Gallery" experience. It treats every piece of data as a curated artifact. By utilizing **Space Grotesk** for high-impact headlines and **Inter** for precision body text, we create a tension between tech-forward futurism and Swiss-style minimalism.

The layout intentionally breaks the standard 12-column rigid grid. We embrace **Asymmetric Equilibrium**: utilizing generous white space (negative space) and overlapping elements to create a sense of movement and "air." The interface should feel like a premium digital concierge—clean, silent, and exceptionally organized.

---

## 2. Colors: Tonal Architecture
We utilize a sophisticated palette that prioritizes depth over lines.

### Core Palette
- **Primary (Electric Violet):** `#6e00c1` — The pulse of the system. Used for critical intent.
- **Surface (Base):** `#f9f9f9` — Our primary canvas, providing a bright, airy foundation.
- **Surface Container (Nesting):** Ranging from `Lowest (#ffffff)` to `Highest (#e2e2e2)`.

### The "No-Line" Rule
Standard 1px borders for sectioning are strictly prohibited. Structural boundaries must be achieved through **background color shifts**. For example:
- A sidebar (`surface_container_lowest`) sitting against the main content area (`surface`).
- A header area (`surface_container_low`) transitioning into the page body.

### Surface Hierarchy & Nesting
Treat the UI as physical layers of fine paper. 
- Use `surface_container_lowest` (#ffffff) for primary interactive cards.
- Place these cards atop `surface_container_low` (#f3f3f3) or `surface` (#f9f9f9) to create natural contrast without structural noise.

### The "Glass & Gradient" Rule
Floating elements (modals, dropdowns) should utilize **Glassmorphism**. Use `surface_container_lowest` at 80% opacity with a `20px` backdrop-blur. To add "soul," apply a subtle linear gradient to primary actions, transitioning from `primary (#6e00c1)` to `primary_container (#8a2be2)` at a 135-degree angle.

---

## 3. Typography: The Editorial Voice
Typography is the primary driver of the "Digital Curator" brand.

- **Display & Headlines (Space Grotesk):** These are your architectural anchors. Use `display-lg` (3.5rem) with tight letter-spacing (-0.02em) to create an authoritative, high-tech editorial feel. Headlines should always be `on_surface` (#1a1c1c/Pure Black).
- **Body & Labels (Inter):** For data and descriptions, Inter provides a neutral, high-legibility contrast. Body text should use `on_surface_variant` (#4c4354/Dark Gray) to soften the visual load and create hierarchy against the black headlines.
- **Intentional Scale:** Use extreme scale differences. A `display-sm` headline next to a `label-md` caption creates the "Premium Tech" look found in high-end hardware marketing.

---

## 4. Elevation & Depth
Depth is achieved through **Tonal Layering**, not geometry.

- **The Layering Principle:** Instead of shadows, stack surface tiers. A `surface_container_highest` element on a `surface` background indicates a "pressed" or "embedded" state. A `surface_container_lowest` element indicates a "raised" state.
- **Ambient Shadows:** When an element must float (e.g., a primary action card), use an extra-diffused shadow: `0px 20px 40px rgba(138, 43, 226, 0.06)`. Note the tint—we use a fraction of the Electric Violet primary color to simulate ambient light bounce.
- **The "Ghost Border":** For cards, use a 1px border with `primary_container (#8a2be2)` at **15% opacity**. This provides the "Electric Violet" hint requested while maintaining a soft, minimalist aesthetic. **Never use 100% opaque borders.**

---

## 5. Components

### Buttons
- **Primary:** Gradient fill (`primary` to `primary_container`), `full` roundedness, `body-md` bold text in `#ffffff`.
- **Secondary:** Transparent fill with a `Ghost Border`. Text in `primary`.
- **Tertiary:** No background or border. `primary` text with an underline that appears only on hover.

### Chips
- Used for metadata tagging. `surface_container_high` background, `0.25rem` (sm) roundedness. No border.

### Input Fields
- Avoid boxes. Use a `surface_container_low` background with a `2px` bottom-weighted `outline_variant`. On focus, the bottom border transitions to `primary`.

### Cards (The "Curator" Card)
- **Background:** `surface_container_lowest` (#FFFFFF).
- **Border:** 1px `primary_container` at 15% opacity.
- **Shadow:** Ambient Violet (6% opacity).
- **Constraint:** No internal dividers. Separate content sections using `1.5rem` vertical spacing.

### Data Visualization
- Use `primary` as the lead data color. Use `tertiary_fixed` (#ffdcbf) as a high-contrast companion for secondary data points.

---

## 6. Do's and Don'ts

### Do:
- **Do** use white space as a structural tool. If the layout feels crowded, increase the margin, don't add a line.
- **Do** use `display-lg` for page titles to establish a "Gallery" feel.
- **Do** ensure all interactive elements have a clear `surface_tint` transition on hover.

### Don't:
- **Don't** use pure gray shadows; always tint shadows with 4-8% of the primary Electric Violet.
- **Don't** use 1px solid black or dark gray borders. They shatter the "Digital Curator" minimalism.
- **Don't** use standard "cards on a grid." Try offsetting cards by 24px vertically to create an asymmetric, rhythmic flow.
- **Don't** use dividers in lists. Use `surface_container` shifts or `2rem` gaps.