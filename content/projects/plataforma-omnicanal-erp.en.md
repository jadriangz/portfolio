---
titulo: Omnichannel operations platform built on Odoo
rol: Digital Transformation Lead; ERP implementation, ecosystem architecture, and portal development
resumen: "From WhatsApp and spreadsheets to 10 web apps on Odoo as the core: replenishment from 15–30 min to ~2 min and real-time treasury."
---

## Problem

An omnichannel retail company with in-house manufacturing had no ERP. Its entire operation (manufacturing, inventory, replenishment, purchasing, and store cash) ran on WhatsApp, Shopify, and spreadsheets (Excel and Google Sheets). There was no single source of truth: online store inventory, plant output, and spreadsheet records could contradict each other, and every process depended on manual data entry.

## Approach (key decisions and why)

- **Implement Odoo as the core of operations.** Manufacturing, multi-location inventory, purchasing, sales, accounting, and Mexican e-invoicing (CFDI) move into a single transactional system. *Rejected:* adding more spreadsheets and loose tools around Shopify.
- **Build the ecosystem around the core, not inside it.** Each area works through web apps connected to the ERP, without logging into it and with minimal manual entry.
- **One source of truth per type of data.** The ERP owns what the company has, owes, and sold; Shopify owns prices, discounts, and visible stock; the data layer owns users, permissions, operational state, and channel ingestion. Apps keep no accounting or inventory of their own. *Rejected:* parallel databases per app.
- **A single gateway per external system**, server-side only. No credential ever reaches the browser.
- **Incremental migration (strangler fig).** A monorepo portal absorbs the first-generation web apps module by module while they coexist until retirement. *Rejected:* a full rewrite with a single cutover date.
- **Idempotency in everything that writes to the ERP.** Each operation carries an ID generated on the device and each document a marker; a retry never duplicates invoices, and an interrupted operation is explicitly resumed or abandoned.
- **Four layers of authorization:** declared routes (anything undeclared is blocked), server-verified session, per-endpoint permission, and row-level security in the database.
- **Locked environments.** Outside production, the portal never writes to production systems; each module is classified by risk level (read-only, writes to the database, writes to the ERP).

## Solution (what was built; screenshot/diagram)

- **Odoo 18 as the core:** manufacturing with bills of materials, multi-location inventory, purchasing with reorder points, sales, accounting, and Mexican localization (CFDI).
- **Operations portal** in Next.js inside a monorepo: tablet point of sale with an offline queue, production, warehouse transfers, purchasing, BI, CDP, supply forecasting, and user and role management.
- **Data and integration layer** on Supabase: integration functions and a sync schedule (hourly, every six hours, daily, and weekly) with the online store, social commerce, advertising, email, and a 3PL.
- **Cash model in the ERP:** chain of custody from the store register to the central safe and the bank, with separate journals by type of movement and a clear boundary between what stores create (drafts) and what administration posts.
- **Inventory synced through three patterns:** absolute stock pushed by an ERP automation, location-to-location transfers when shipments are received, and periodic mirrors for analytics.
- **CDP with reverse ETL:** a single record per person, RFM and engagement segmentation, and tags pushed back to the online store for campaigns.

The interactive diagram shows the layers, the systems, and six end-to-end flows.

## How Claude Code was used (workflow, methodology, what was delegated and what wasn't)

I planned the project together with my direct manager. Consolidation into the portal ran on **my own AI-assisted migration framework**, documented with its process, a versioned `CLAUDE.md`, prompts, and templates. Its principle: each legacy system moves into the monorepo one at a time, without touching the one still in production until the new one proves it can replace it.

**Phase 0 (once):** an inventory of repos, serverless functions, and scheduled jobs; monorepo foundations (a production lock, mandatory authentication with a single route registry, a map of where each kind of code may live, and environments by risk level); and a project queue prioritized by security risk and criticality, starting with a low-complexity pilot.

**Per-project loop, seven steps and three gates:**

1. **Discovery:** Claude Code reads the original repo read-only and documents features, integrations, writes to each system, and business rules with `file:line` evidence; anything it cannot prove is flagged for confirmation.
2. **Criteria and a staged plan**, each stage a small PR: parity first, improvements only if approved.
3. **Gate A:** the business approves the criteria and the technical lead approves the plan.
4. **Implementation** on per-stage branches, tested with synthetic fixtures against staging environments.
5. **Validation up to gate B:** automated tests, types and build, mutation testing, parity against production in read-only mode, a security definition of done, UAT on the preview, and signed exceptions.
6. **Release to production** with human approval of every migration and a rollback point to the previous deployment.
7. **Gate C and closure:** a stability window under real use (or rollback); then the old system is shut down, its credentials rotated, its repo archived, and a retrospective feeds back into the framework.

**What was delegated and what wasn't:** Claude Code analyzes, proposes, implements, and verifies. I, as technical lead, decide, approve, and run every git command that modifies anything and every deployment; the tool's configuration enforces it. Findings in legacy systems are not fixed on the fly: they go to a deferred backlog and are never replicated. Credentials never enter repos or documents, and the agent's database access is split by permission (production read-only, staging read-write). Each project's state lives in its `CLAUDE.md` with a history file, so any session can resume with decisions, evidence, and open items in view.

## Results (evidence-backed metrics; if there is no data, say so)

The main result is structural: operations moved from WhatsApp and spreadsheets to an ecosystem of 10 web apps (purchasing, treasury, production, management, stores and point of sale, and marketing) on top of a single system of record. Improvements measured in real use:

- **Weekly replenishment from 15–30 min to ~2 min (≈ −90%)**, with automated purchasing rules tied to a product classification by turnover, which also prevents overbuying and organizes warehouse space.
- **Weekly inventory count ~30% faster:** production material consumption is recorded in real time, eliminating the periodic entry and cleanup of production sheets.
- **Real-time treasury:** balances of every physical cash box for management, instead of printed sheets for each movement.
- **Marketing budget adjustable in real time**, with a dashboard of return and spend versus performance by channel.

No financial or volume figures are published.

| | Before | After |
| --- | --- | --- |
| System of record | WhatsApp, Shopify, and spreadsheets | Odoo 18 as the transactional core |
| Manufacturing and replenishment | Spreadsheets | Manufacturing orders, bills of materials, and reorder points in the ERP, with supply forecasting |
| Inventory | Shopify and spreadsheet counts, unreconciled | Multi-location inventory in the ERP, reflected in the online store automatically |
| Physical stores | Printed sheets for each cash movement | Point of sale connected to the ERP: sale, invoice, payment, and cash custody as accounting entries |
| Purchasing and suppliers | Manual tracking | Purchase orders, supplier e-invoices via API, and bank reconciliation in the ERP |
| Analytics | Hand-built reports | Automated channel ingestion, BI dashboards, and CDP |

My contribution: implementing Odoo as the core and designing and building the entire ecosystem around it.

## Lessons learned

- Deciding the source of truth for each type of data before integrating prevents most later conflicts.
- In a point of sale with an unreliable network, idempotency has to be designed from day one.
- ERP automations travel with every copy of the system: test environments need explicit safeguards.
- With AI, the bottleneck shifts from writing code to deciding and verifying: that is why the framework separates roles and puts human approval gates in place.
