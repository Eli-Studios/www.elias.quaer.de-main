## Why

The website currently uses fixed pixel values and absolute positioning without any responsive design. This means it only looks good on the specific screen size it was designed for, breaking layout on smaller mobile devices and not scaling well on larger high-resolution monitors.

## What Changes

- Add CSS media queries to adapt layout for mobile, tablet, desktop, and large screens
- Replace fixed pixel values with relative units (rem, em, %, vw/vh)
- Convert absolute positioning to flexible layouts (flexbox/grid where appropriate)
- Scale font-size responsively: 20px (1.25rem) desktop, adapted for mobile/tablet, and scaled for large screens (≥1440px)
- Add hamburger menu for mobile navigation (replacing reduced-padding approach)
- Add horizontal scroll animations for nav show/hide and youtube/lang hide on mobile
- Ensure images and media elements scale properly

## Capabilities

### New Capabilities
- `responsive-layout`: CSS media queries and flexible layouts for all screen sizes
- `mobile-navigation`: Hamburger menu for mobile with horizontal scroll animations for nav, youtube, and language switcher

### Modified Capabilities

## Impact

- `styles/style.css`: Major refactoring of layout rules, addition of media queries
- `index.html`: Minor adjustments to HTML structure if needed for responsive layout
- `index_de.html`: Same adjustments as index.html
