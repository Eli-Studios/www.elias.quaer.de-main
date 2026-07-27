## Context

The website is a personal portfolio for a musician, featuring a sticky header with navigation, YouTube link, language switcher, about section, music section with audio players, contact form, and back-to-top button. Currently, all layout uses fixed pixel values and absolute positioning, which only works on one screen size.

## Goals / Non-Goals

**Goals:**
- Make the site fully responsive from 320px mobile to 4K+ displays
- Maintain the visual design and animations while adding responsiveness
- Use mobile-first approach with progressive enhancement

**Non-Goals:**
- Redesigning the visual aesthetic
- Changing the font choices or color scheme

## Decisions

1. **Mobile-first approach**: Start with base styles for mobile, add breakpoints for larger screens. This ensures the site works on the smallest devices by default.

2. **Breakpoint strategy**: Use 4 breakpoints:
   - Mobile: < 600px (base styles)
   - Tablet: 600px - 1024px
   - Desktop: 1025px - 1440px
   - Large: > 1440px

3. **Unit conversion**: Replace fixed px values with rem units (1rem = 16px base) for typography and spacing. Use % and vw for widths where appropriate. Desktop base font-size is 20px (1.25rem), scaled down for mobile/tablet.

4. **Layout approach**: Keep existing flexbox for header, convert absolute positioning to responsive alternatives using max-width containers and auto margins.

5. **Navigation**: On mobile (<600px), hide navigation links, youtube logo, and language switcher. Show a hamburger button instead. When toggled, nav links appear with a horizontal scroll animation while youtube/lang hide with a horizontal scroll animation. On desktop (≥1025px), keep original horizontal layout.

6. **Mobile animations**: Use CSS transitions with transform: translateX() for horizontal scroll effects. Nav slides in from left, youtube/lang slide out to right. Toggle via a hamburger button class.

## Risks / Trade-offs

- **Animation compatibility**: Scroll-driven animations may not work on all browsers; existing @supports fallback handles this
- **Performance**: Adding media queries has negligible performance impact
- **Testing**: Need to test across many device sizes; can use browser dev tools for initial validation
