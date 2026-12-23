<<<<<<< HEAD
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
=======
<<<<<<< HEAD
# Myntra Smart Outfit Builder & Size-Confidence Storefront

A hackathon prototype concept for helping online fashion shoppers discover products, create complete outfits, make more confident size decisions, and complete a simulated shopping journey.

> This repository contains the team's initial planning and design documents. It is a hackathon concept, not an official Myntra product.

## Project goals

- Browse a fashion catalogue with search and category filters.
- View product details, prices, descriptions, and available sizes.
- Build a complete look using items such as a top, bottom, and footwear.
- Provide transparent, explainable size guidance with an appropriate disclaimer.
- Add and remove cart items and complete a mock checkout without collecting real payment details.
- Capture fit feedback and show basic admin insights where time allows.

## Documentation

| File | Purpose |
|---|---|
| [Product Requirements Document](docs/01_Product_Requirements_Document_PRD.pdf) | Product vision, user journey, MVP scope, and functional requirements. |
| [Team Playbook](docs/02_Team_Playbook.pdf) | Five-member team plan, feature priorities, and hackathon execution checkpoints. |
| [Tech Stack](docs/03_Tech_Stack.pdf) | Proposed frontend, backend, database, testing, version control, and hosting tools. |
| [Team Workflow](docs/04_Team_Workflow.pdf) | Work allocation, integration approach, and 24-hour workflow. |
| [UI/UX Guide](docs/05_UI_UX_Guide.pdf) | Navigation, visual design system, screen requirements, and interaction principles. |
| [Web Design Blueprint](docs/06_Web_Design_Blueprint.pdf) | Page structure, design direction, wireframes, and responsive design guidance. |

## Initial implementation priorities

1. Home page and product catalogue.
2. Product details and size availability.
3. Outfit builder.
4. Size advisor with visible reasoning.
5. Cart and mock checkout.
6. Fit feedback and basic admin insights, if time allows.

The team's target is one connected, demonstrable shopping journey rather than several unfinished screens.

## Decisions to confirm before implementation

- **Product branding:** The PRD, team workflow, and UI/UX guide use the name **StyleIQ**, while the web design blueprint uses **STYLEMATE**. The team should choose one working name and use it consistently in the app and presentation.
- **Backend framework:** The Tech Stack document proposes **Node.js + Express**, while the Team Workflow document mentions **Python FastAPI** as a planning assumption. The team should agree on one backend and update the documentation before implementation.

## Repository status

**Initial documentation commit.** Source code, setup instructions, API documentation, and deployment details will be added as development progresses.
=======
# New-Project
>>>>>>> ec6adbb57178451cef375d0c1038e550ba11304a
>>>>>>> ff2650f5f458db912c54721421bf71c57337419e
