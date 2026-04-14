```markdown
# Design System: The Kinetic Void

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Digital Curator."** 

This is not a traditional interface; it is a high-end, immersive environment that treats data and content like artifacts in a futuristic gallery. We reject the "boxed-in" nature of standard SaaS platforms. Instead of a rigid, visible grid, we utilize **Intentional Asymmetry** and **Tonal Depth** to guide the eye. By leveraging a pure black foundation against neon accents, we create a high-contrast experience that feels premium, cinematic, and infinitely deep. The goal is to make the user feel they are navigating a seamless, liquid flow of information rather than clicking through static pages.

---

## 2. Colors & Surface Philosophy
The palette is rooted in the void—using `#000000` not just as a color, but as an expansive stage for light.

### The "No-Line" Rule
Standard 1px borders are strictly prohibited for defining sections. Structure is created through **Tonal Transitions**. Use `surface-container-low` to define a sub-section against the `surface` background. The eye should perceive the end of a section by the shift in the deep gray values, never by a harsh line.

### Surface Hierarchy & Nesting
Depth is achieved through the physical stacking of tones.
- **Base Level:** `surface` (#0e0e0e) – The infinite floor.
- **Section Level:** `surface-container-low` (#131313) – Subtle groupings.
- **Component Level:** `surface-container-high` (#1f1f1f) – To define interactive cards.
- **Nesting:** To create a "nested" look, place a `surface-container-lowest` (#000000) card inside a `surface-container-highest` (#262626) wrapper. This inverse nesting creates a sophisticated "cut-out" effect.

### The "Glass & Gradient" Rule
Floating elements (Modals, Navigation bars) must utilize **Glassmorphism**. 
- **Backdrop Blur:** 12px to 20px.
- **Fill:** `surface_variant` (#262626) at 40% - 60% opacity.
- **Accents:** Use gradients transitioning from `primary_dim` (#9c42f4) to `primary` (#ca98ff) at a 135° angle for high-priority CTAs to provide a "pulsing" energy.

---

## 3. Typography
The type system balances the technical precision of **Inter** with the futuristic, architectural flair of **Space Grotesk**.

- **Display & Headlines (Space Grotesk):** Use `display-lg` (3.5rem) with tight letter spacing (-0.02em) for hero moments. These should always be `on_surface` (#ffffff) to pierce through the dark background.
- **Titles & UI Labels (Inter):** High-end tech requires clarity. Use `title-md` (1.125rem) for high-level navigation.
- **Body Text (Inter):** Use `on_surface_variant` (#ababab) for all body copy. This reduced contrast against the black background prevents eye strain and ensures the headlines remain the primary focus.

---

## 4. Elevation & Depth
In a world of black, light is the only indicator of physics.

- **The Layering Principle:** Avoid shadows for static cards. Use the scale of `surface-container` tiers to create "soft lift."
- **Ambient Neon Glow:** For floating elements that require high emphasis (e.g., a "New Feature" modal), use an extra-diffused shadow. Instead of black, the shadow color should be `primary` (#ca98ff) at 8% opacity with a 40px blur. This mimics the glow of a neon light reflecting off a dark surface.
- **The "Ghost Border" Fallback:** If accessibility requires a border, use `outline_variant` (#484848) at 15% opacity. It should feel like a suggestion of an edge, not a cage.

---

## 5. Components

### Buttons
- **Primary:** Gradient fill (`primary_dim` to `primary`). No border. 4px (`sm`) corner radius.
- **Secondary:** Transparent fill with a `primary` border at 30% opacity. On hover, the border moves to 100% opacity.
- **Tertiary:** Text-only in `primary_fixed_dim`. Minimalist, used for low-priority actions.

### Cards & Lists
- **No Dividers:** Lists should never use horizontal lines. Use 16px of vertical white space (using the `lg` spacing token) to separate items.
- **Interactive State:** On hover, a card should shift from `surface-container-low` to `surface-container-high` with a subtle `primary` glow on the left edge (2px width).

### Input Fields
- **Default:** `surface-container-highest` background with a subtle `outline` (#757575) "Ghost Border."
- **Focus State:** The border glows with `primary` (#ca98ff) and a 4px outer blur. The label shifts to `primary_fixed_dim`.

### Chips
- Selection chips should use a dark glass effect. When selected, they utilize a `secondary_container` (#692886) fill with `on_secondary_container` (#efc0ff) text.

---

## 6. Do's and Don'ts

### Do:
- **Use Motion Blur:** When elements enter the screen, use a subtle 4px directional motion blur to reinforce the "Kinetic" nature of the system.
- **Embrace Negative Space:** Allow headlines to breathe. A 3.5rem headline should have at least 64px of space around it.
- **Layer Glass:** Stack glass layers to create perceived density.

### Don't:
- **Never use Pure Gray:** Every "gray" in this system is slightly tinted with violet (e.g., `on_surface_variant`). Pure neutral grays feel "cheap" and "standard."
- **No Sharp Corners:** Avoid 0px radius. Use the `DEFAULT` (0.25rem) for most components to maintain a "sleek but approachable" tech feel.
- **No 100% Opaque Borders:** This is the quickest way to break the immersive "void" effect. If you can see the line clearly, it's too heavy.