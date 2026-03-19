# b2b-logistics-search-v3

Standalone Angular project containing the `b2b-logistics-search-v3` component extracted from the Globy frontend.

## Overview

This project includes:
- **b2b-logistics-search-v3** – Main logistics search form component with shipping type selector (Sea, Air, Road, Railway)
- All subcomponents: logistics-port-input-v2, shipping-selector, loader-bar, logistic-search-popover, etc.
- Styles and icons pulled from the frontend
- Stub services for SearchV2Service, SharedLogisticService, ClientLogisticService, MixpanelService, etc.

## Getting Started

```bash
# Install dependencies
npm install

# Development server
npm start

# Production build
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── logistics-search-v3/     # Main component and subcomponents
│   ├── shared/                  # B2bSvgIconComponent, B2bDatepickerComponent
│   ├── services/                # Stub services (SearchV2, SharedLogistic, etc.)
│   ├── models/                  # LogisticContainer, ContainerType
│   ├── core/                    # Helpers, pipes, directives
│   └── ui/                      # Theme enum, UI components
├── assets/
│   ├── icons/                   # logistic-v2, logistic, chevron-down, etc.
│   ├── images/                  # logistic-v2/icons, home/icons
│   └── round-flags/             # Country flags for port input
└── styles/                      # SCSS from frontend (colors, breakpoints, ui-kit)
```

## Integrating with Backend

Replace the stub services in `src/app/services/` with real implementations:

- **SearchV2Service** – Implement `searchLocations()` to call your locations API
- **SharedLogisticService** – Provide real container data and `onLogisticSearchV3()` handler
- **ClientLogisticService** – User search count tracking
- **MixpanelService** – Analytics tracking
- **DirectionsService** – Search date/container state

## Dependencies

- Angular 17
- Angular Material
- ngx-bootstrap
- angular-svg-icon
- country-list
- moment
