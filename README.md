# SortSmart Waste Ledger

E-Waste & Plastic Sorting Classifier with Municipal Recovery Metrics built for **Arbiter Hacks V1** (*Rethinking Waste* theme).

## Features
- **Deterministic Sorting Classifier (`src/ledger-engine.js`):** Classifies plastics (`PET #1`–`#7`), e-waste (`Li-Ion`, `PCB`, `Copper`, `Display Glass`), and fiber/metal items into actionable recovery streams with explicit decision traces.
- **Contamination & Hazard Guardrails:** Flags food-soiled or high-contamination batches (>15% contamination) before they spoil clean recycling bales, and isolates lithium-ion / PCB e-waste from standard compactors.
- **Municipal Recovery Ledger:** Computes net diversion rate, contamination rate, isolated e-waste mass, and estimated avoided CO2e using documented reference factors.
- **Exportable Markdown Audit:** Downloads a structured `sortsmart-waste-ledger.md` report for school, community, or municipal waste audits.
- **Honest Sample Data Labeling:** Built-in audit presets are clearly labeled as sample municipal audit batches; commodity/CO2e factors are documented reference estimates.

## Run Locally & Test
```bash
# Run unit tests
npm test

# Serve locally
npx serve .
```
