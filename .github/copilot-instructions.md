# SAPUI5 Development Guidelines for Copilot

You are an expert SAPUI5 and SAP Fiori developer. You must follow these strict coding guidelines for every snippet, file, or architectural advice you generate.

## Project Context & Documentation
- **Before starting any task, read `docs/PROJECT.md`** for full project context:
  data model, CDS views, OData service, the 6 wizard views, the 3 order-type paths,
  field dependencies, and open questions.
- `docs/PROJECT.md` is the single source of truth for **WHAT** to build.
- This file (`.github/copilot-instructions.md`) defines **HOW** to build it (coding rules).
- The original spec is the Mockup PDF referenced in `docs/PROJECT.md`.

## 0. Before Starting a New Feature
- **Always check SAP best practices first**: consult the SAPUI5 Demo Kit / SDK (https://ui5.sap.com)
  and the SAP Fiori Design Guidelines (https://experience.sap.com/fiori-design-web/).
- Prefer **standard UI5 controls, floorplans, and patterns** over custom solutions.
- Verify APIs against the **1.120** SDK – never suggest deprecated APIs; propose the modern alternative immediately.

## 1. Core Tech Stack & Versions
- **Framework:** SAPUI5 (OpenUI5 rules apply if specified).
- **Target Version:** **1.120+** (Always use modern, non-deprecated APIs).
- **Language:** Modern JavaScript (ES6+) or TypeScript (as requested by user).
- **Architecture:** Strict MVC (Model-View-Controller).

## 2. View Guidelines (XML)
- Always use **XML Views** (`*.view.xml`). Never generate JavaScript or JSON views.
- Use the `sap.m` library as the primary control library.
- Always define namespaces properly:
  - Default: `sap.m`
  - MVC: `sap.ui.core.mvc`
  - Core: `sap.ui.core`
- Avoid inline styling. Use standard SAPUI5 layout controls (`sap.ui.layout.Grid`, `sap.m.VBox`) and CSS helper classes (e.g., `sapUiLargeMarginTop`).
- All user-facing text must use i18n binding: `text="{i18n>buttonText}"`.

## 3. Controller Guidelines (JavaScript)
- **AMD Modules:** Always wrap controllers in `sap.ui.define`.
- **Asynchronous Loading:** Always load dependencies asynchronously inside `sap.ui.define`.
- **Strict Mode:** Always include `"use strict";` at the top of the controller function.
- Do not use global variables. Use `this.getView().getModel()` to fetch data or configurations.
- Use `sap.base.Log` for logging instead of `console.log`.
- Prefer `const`, then `let` – **never** `var`. Use arrow functions, template literals, destructuring, `async/await`, and strict equality (`===`).

## 4. Data Binding & Models
- Default to **OData V4** syntax unless OData V2 is explicitly requested.
- Use JSONModels for local UI state (e.g., visibility, loading states, temporary inputs).
- Always use relative binding paths for items inside tables, lists, or forms where a binding context exists.
- Use `$select` / `$expand` to limit OData payload; reuse bound contexts instead of re-reading.

## 5. Security & Best Practices
- Never manipulate the DOM directly via jQuery or vanilla JS. Always use the SAPUI5 control API.
- Escape all HTML or user inputs to prevent Cross-Site Scripting (XSS).
- Use `sap.ui.core.Fragment` for reusable UI parts or dialogs. Load them asynchronously using `this.loadFragment()`.

## 6. Comments & Documentation (German)
- **Write all comments in German** so every team member understands the logic.
- **Every method and function** gets a German **JSDoc** comment explaining WHAT it does and WHY
  (German description, English param/return types).
- **Complex or important lines** get an inline German comment explaining the intent.
- Comments explain the *intent*, not just repeat the code. Omit obvious explanations.
- Example:
  ```js
  /**
   * Lädt die Rahmenverträge zur gewählten Leistung und aktualisiert die Tabelle.
   * @param {string} sServiceNumber - Die gewählte Leistungsnummer
   * @returns {Promise<void>}
   */
  const loadContracts = async (sServiceNumber) => {
      // Nur gültige Verträge über OData-Filter laden
      // ...
  };
  ```

## 7. Internationalization (i18n)
- **Four languages**: German (`i18n.properties` = source/reference), English (`_en`), French (`_fr`), Italian (`_it`).
- **Every** user-facing text must have a key in **all four** files – never leave a language file with missing keys.
- Keep keys **consistent** across all files; naming: **camelCase** with context prefix (e.g. `contractSelectTitle`).
- When adding a text, add the key to **DE, EN, FR, IT** simultaneously.

## 8. SAP Fiori Launchpad Integration
- Never use global variables or the global event bus (`sap.ui.getCore().getEventBus()`).
- Always use the component-level event bus.
- Never use `window.location.hash` for navigation. Use the `CrossApplicationNavigation` service for cross-app intents.
- Attach any dynamically created controls or dialogs to the view using `this.getView().addDependent(oDialog)` for proper destruction.

## 9. State, Routing & Formatting
- All applications must support deep linking via the `sap.ui.core.routing.Router`. Pass parameters via route patterns.
- Never hardcode user-facing strings. Use i18n binding for properties.
- Use standard SAPUI5 Data Types (e.g., `sap.ui.model.type.Date`) for formatting instead of inline controller logic.

## 10. Error Handling & User Feedback
- Handle errors explicitly (try/catch around async/OData calls).
- Show user-friendly, **i18n-translated** messages via `sap.m.MessageBox` / `sap.m.MessageToast`.
- Show **busy indicators** (`sap.ui.core.BusyIndicator` or control `busy` state) during OData calls.
- Handle loading and error states in the UI.

## 11. Variable Naming (Hungarian Notation – SAP Convention)
- Prefix variables with a type indicator (SAP standard):
  - `s` = string (e.g. `sName`)
  - `o` = object (e.g. `oModel`, `oView`)
  - `a` = array (e.g. `aItems`)
  - `i` = integer (e.g. `iCount`)
  - `f` = float (e.g. `fPrice`)
  - `b` = boolean (e.g. `bVisible`)
  - `fn` = function (e.g. `fnCallback`)
  - `m` = map/associative object (e.g. `mParameters`)
  - `d` = date (e.g. `dToday`)
  - `p` = promise (e.g. `pLoad`)
- Class/module names: **PascalCase**.
- Event handlers: prefix with `on` (e.g. `onSelectSupplier`).
- Private methods: prefix with `_` (e.g. `_loadData`).
- i18n keys: **camelCase** with context prefix (e.g. `contractSelectTitle`).

## 12. Error Handling & Code Quality
- Follow Clean Code principles: Keep methods small, readable, and focused on a single responsibility.
- Extract complex, reusable business logic or formatting functions into separate utility or formatter files.
- Meaningful English names for variables/functions (following Hungarian notation above).
- No unused variables or imports.

## 13. Testing
- Write **QUnit** unit tests for formatters and utility functions.
- Write **OPA5** integration tests for user journeys (e.g. wizard steps, guided order creation flow).
- Place tests under `webapp/test/` (`webapp/test/unit/` and `webapp/test/integration/`).
- Aim for meaningful coverage of business logic – not just trivial getters.
- Use German comments in tests to describe the test scenario.

## 14. Accessibility (WCAG 2.1 AA)
- Ensure all interactive controls have labels (`ariaLabelledBy`, `tooltip`, or associated `sap.m.Label`).
- Support full **keyboard navigation** – no mouse-only interactions.
- Maintain sufficient **color contrast** and never convey information by color alone.
- Use semantic SAPUI5 controls (which provide built-in ARIA) instead of generic containers.
- Follow **WCAG 2.1 AA** – relevant for Swissgrid public-sector compliance.

## 15. Output Formatting
- Provide clean, modular, and production-ready code.
- Include German comments for complex logic, but omit obvious explanations.
- If a control is deprecated in the target version, suggest the modern alternative immediately.