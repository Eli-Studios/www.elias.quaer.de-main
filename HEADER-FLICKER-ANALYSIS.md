# Header Flickering on Mobile — Root Cause Analysis

After examining `styles/style.css`, `index.html`, and `scripts/animation.js`, I found several issues that likely cause the header flickering:

## Primary Cause: Conflicting/Redundant `.navigationSticky` rules in the mobile breakpoint

Within `@media (max-width: 600px)`, `.navigationSticky` is declared **3 separate times** with conflicting properties:

1. **Line 146-149**: Sets `transform: translateX(0)` (visible)
2. **Line 164-176**: Overrides with `transform: translateX(-100%)` (hidden)
3. **Line 178-181**: Sets `.nav-open` state with `font-size: 150%`
4. **Line 193-195**: Sets `font-size: 200%` — overriding the `150%` from the nav-open state

This means when the hamburger menu opens, the nav toggles to `.nav-open` (font-size 150%), but the later rule at line 193 forces it to 200%. This **font-size thrashing** causes the navigation dropdown to resize unpredictably, and since `.navigationSticky` is `position: absolute; top: 100%` (anchored to header bottom), the height change propagates into the header area.

## Secondary Cause: `.lang` has `padding-bottom: 50%` on mobile (line 186)

```css
.lang {
    right: 1rem;
    font-size: 150%;
    padding-bottom: 50%;  /* 50% of the containing block width! */
}
```

For an absolutely-positioned element, percentage padding resolves against the **containing block width** (the sticky header = viewport width). On a 375px phone, this creates ~187px of padding below the "de" text. This oversized invisible hit area can cause layout/paint thrashing on mobile browsers, especially when combined with the `transition: transform 0.3s ease` on `.lang`.

## Tertiary Cause: `overflow-x: hidden` on `html` (line 539)

```css
html {
    overflow-x: hidden;  /* known to break position: sticky on some mobile browsers */
}
```

This is a documented issue where `overflow` on an ancestor can prevent `position: sticky` from working reliably on mobile Safari and older Chrome, causing the header to "jump" between stuck and unstuck states.

## Recommended Fixes

1. **Consolidate the `.navigationSticky` mobile rules** — remove the duplicate declarations and pick a single consistent `font-size` (200%)
2. **Fix `.lang` `padding-bottom: 50%`** — replace with a fixed value (e.g., `padding-bottom: 0.9rem`) or remove it entirely if it's not needed
3. **Move `overflow-x: hidden` from `html` to `body`** — or remove it and use `overflow-x: clip` instead, which doesn't interfere with sticky positioning
