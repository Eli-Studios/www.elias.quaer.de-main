## Context

The website is a personal portfolio for a musician, featuring a sticky header with navigation, YouTube link, language switcher, about section, music section with audio players, contact form, and back-to-top button. Currently, all layout uses fixed pixel values and absolute positioning, which only works on one screen size.

## Goals / Non-Goals

**Goals:**
- Make the site fully responsive from 320px mobile to 4K+ displays
- Maintain the visual design and animations while adding responsiveness
- Use mobile-first approach with progressive enhancement

**Non-Goals:**
- Redesigning the visual aesthetic
- Adding new features or sections
- Changing the font choices or color scheme

## Decisions

1. **Mobile-first approach**: Start with base styles for mobile, add breakpoints for larger screens. This ensures the site works on the smallest devices by default.

2. **Breakpoint strategy**: Use 4 breakpoints:
   - Mobile: < 600px (base styles)
   - Tablet: 600px - 1024px
   - Desktop: 1025px - 1440px
   - Large: > 1440px

3. **Unit conversion**: Replace fixed px values with rem units (1rem = 16px base) for typography and spacing. Use % and vw for widths where appropriate.

4. **Layout approach**: Keep existing flexbox for header, convert absolute positioning to responsive alternatives using max-width containers and auto margins.

5. **Navigation**: Keep horizontal nav on all sizes but reduce padding/spacing on mobile. Navigation items already use flexbox which adapts well.

## Risks / Trade-offs

- **Animation compatibility**: Scroll-driven animations may not work on all browsers; existing @supports fallback handles this
- **Performance**: Adding media queries has negligible performance impact
- **Testing**: Need to test across many device sizes; can use browser dev tools for initial validation
