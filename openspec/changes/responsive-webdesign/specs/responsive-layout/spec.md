## ADDED Requirements

### Requirement: Responsive typography
The system SHALL use relative units (rem) for all font sizes, scaling proportionally across screen sizes.

#### Scenario: Mobile font sizing
- **WHEN** viewport width is less than 600px
- **THEN** base font size SHALL be 12px (0.75rem)

#### Scenario: Tablet font sizing
- **WHEN** viewport width is between 600px and 1024px
- **THEN** base font size SHALL be 16px (1rem)

#### Scenario: Desktop font sizing
- **WHEN** viewport width is 1025px or greater but less than 1440px
- **THEN** base font size SHALL be 20px (1.25rem)

#### Scenario: Large screen font sizing
- **WHEN** viewport width is 1440px or greater
- **THEN** base font size SHALL be 22px (1.375rem)

### Requirement: Responsive spacing
The system SHALL use relative units for margins and padding, adapting to screen size.

#### Scenario: Mobile spacing
- **WHEN** viewport width is less than 600px
- **THEN** section margins SHALL be reduced to prevent overflow

#### Scenario: Desktop spacing
- **WHEN** viewport width is 1025px or greater
- **THEN** section margins SHALL use the original desktop values

### Requirement: Responsive images
The system SHALL ensure all images scale within their containers without overflowing.

#### Scenario: Profile image scaling
- **WHEN** viewport width changes
- **THEN** profile image SHALL scale proportionally within its container

#### Scenario: Studio image scaling
- **WHEN** viewport width changes
- **THEN** studio image SHALL scale proportionally within its container

### Requirement: Responsive contact form
The system SHALL ensure the contact form adapts to screen width.

#### Scenario: Mobile form layout
- **WHEN** viewport width is less than 600px
- **THEN** form inputs SHALL take full available width

#### Scenario: Desktop form layout
- **WHEN** viewport width is 1025px or greater
- **THEN** form inputs SHALL maintain max-width of 400px
