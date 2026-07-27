## ADDED Requirements

### Requirement: Hamburger menu on mobile
The system SHALL hide navigation links, YouTube logo, and language switcher on mobile viewports and show a hamburger button instead.

#### Scenario: Mobile viewport (<600px)
- **WHEN** viewport width is less than 600px
- **THEN** navigation links, YouTube logo, and language switcher SHALL be hidden
- **AND** a hamburger button SHALL be visible

#### Scenario: Tablet viewport (600px-1024px)
- **WHEN** viewport width is between 600px and 1024px
- **THEN** navigation links, YouTube logo, and language switcher SHALL be hidden
- **AND** a hamburger button SHALL be visible

#### Scenario: Desktop viewport (≥1025px)
- **WHEN** viewport width is 1025px or greater
- **THEN** all navigation elements SHALL remain visible in original horizontal layout
- **AND** hamburger button SHALL be hidden

### Requirement: Hamburger toggle animation
The system SHALL animate navigation elements when the hamburger button is toggled.

#### Scenario: Opening navigation
- **WHEN** user clicks the hamburger button to open
- **THEN** navigation links SHALL slide in from the left with a horizontal scroll animation
- **AND** YouTube logo and language switcher SHALL slide out to the right and become hidden

#### Scenario: Closing navigation
- **WHEN** user clicks the hamburger button to close
- **THEN** navigation links SHALL slide out to the left and become hidden
- **AND** YouTube logo and language switcher SHALL slide in from the right and become visible

#### Scenario: Animation implementation
- **WHEN** animations are applied
- **THEN** the system SHALL use CSS transitions with transform: translateX() for horizontal scroll effects
- **AND** transitions SHALL have a smooth duration (200-400ms)

### Requirement: Responsive sticky header
The system SHALL adapt the sticky header layout for different screen sizes.

#### Scenario: Mobile header layout
- **WHEN** viewport width is less than 600px
- **THEN** header SHALL show hamburger button with reduced padding

#### Scenario: Desktop header layout
- **WHEN** viewport width is 1025px or greater
- **THEN** header elements SHALL maintain horizontal layout with original spacing
