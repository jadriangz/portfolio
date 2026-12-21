---
titulo: Financial reporting generator
rol: Product design, financial engine specification, and development with Claude Code
resumen: Web app that turns a sales, collections, and expenses spreadsheet into financial reports for an SMB, with all computation in the browser and verifiable figures.
---

## Problem

An SMB distributing specialized equipment needed an X-ray of the company for its management: profitability, uncollected receivables, fixed costs, and performance by product and customer. Its ERP had just been installed, without an implementer and with little reliable data, so it could not answer those questions. A short-term solution was needed while a clean ERP implementation was planned.

## Approach (key decisions and why)

- **Nothing leaves the browser.** No backend, no database, and no telemetry: it is both an architectural constraint and a selling point. *Rejected:* a service with a database, which would have added security and data protection obligations before validating the product.
- **The calculation engine is untouchable.** Pure functions with tests, amounts in cents as integers, and no UI component that computes. That separation lets the data source change (Excel today, Google Sheets or the ERP tomorrow) without rewriting rules.
- **Missing data is not zero.** If information is missing, the report says so; with incomplete data, modules are disabled with an explanation instead of showing partial results disguised as complete ones.
- **Reproducible reports.** The engine never reads the clock: the cutoff date comes in as a parameter, so the same file with the same cutoff produces the same figures today and a year from now.
- **Invariants instead of trust.** Identities such as "the aging buckets add up to the total balance" and "collected plus balance equals the sale" are automated tests. *Rejected:* dropping overpayments from aging, which broke the first identity.
- **Versioning by figures, not by code.** A change that moves a number the client has already seen is announced with its version and a note explaining what changed and why.

## Solution (what was built; screenshot/diagram)

- **Excel or CSV upload** with a canonical template, three-level validation, and a panel that says what is missing and where.
- **Six report modules:** executive summary, income statement, sales and cash flow, collections (receivables aging and provisioning scenarios), product performance, and customers.
- **Insights engine** that turns findings into actionable recommendations.
- **Manual row entry**, **Excel export** with the template structure, and **PDF export** through printing.
- **Light and dark themes** with AA contrast verified by tests; printing always comes out light. Content-driven responsive layout.
- **Multi-line sales** (v1.2): an invoice number groups a piece of equipment and its accessories, and payments are applied in delivery order.

## How Claude Code was used (workflow, methodology, what was delegated and what wasn't)

The project runs on its own documented methodology in the repo: a governance manual, a phased roadmap with entry and exit criteria, a decision log with rejected alternatives, and release notes written for the user.

**Specification first.** `CLAUDE.md` is the specification and the code is its consequence: if a change alters a business rule or a calculation definition, it is documented there before any code is written. Every change follows six steps that are never skipped: define the problem (not the solution), classify its impact on the data contract and on figures, update the specification, implement on a branch with tests first wherever there is calculation (engine before UI), verify, and deploy.

**One phase per session**, with a fixed prompt anatomy: read `CLAUDE.md`, explicit scope and what is out of scope, pending fixes first, verifiable tasks, hard rules and known pitfalls, expected figures with the instruction not to adjust them, acceptance criteria, "if anything contradicts the specification, stop and ask", and "do not commit".

**Three project commands** turn the process into routine without replacing human review:

- `/verificar`: four planes (tests, types, lint, and build; a visual walkthrough of the six modules, up to a 48-state matrix of widths and themes; and the PDF against a documented baseline). Anything it did not observe is reported as "not verified", never as fine.
- `/terminado`: walks the definition of done item by item; it never declares anything done.
- `/preparar`: summarizes changes, confirms the calculation engine is untouched, checks the version bump, and proposes the commit message; it does not commit.

**Verifying production means comparing what is served, not reading a status:** production files are downloaded and compared by SHA-256 against the local build of the merged commit.

- **Delegated to Claude Code:** implementation, tests, verification, and reporting, including an inventory of components at the end of each session so the next one does not duplicate pieces.
- **Human decision:** scope, business ambiguities (what a provisioning scenario means, whether an overdue customer is flagged in red), visual verification, and every commit, which is the only real control point. When a figure does not match the expected one, the bug is in the code; the expected figure is never adjusted to make the test pass.

## Results (evidence-backed metrics; if there is no data, say so)

- **In production and in real use** by the client. From v1.0.0 to v1.2.0 in one month (Sep 11 to Oct 12, 2026): 57 commits and 11 pull requests.
- **Real use corrected the design:** the client was already entering multi-product sales under the same invoice number, which reordered the roadmap and produced v1.2.
- **Production verified by bytes:** the 8 files served match the local build of the merged commit by SHA-256.
- There are no publishable business metrics: the app does not store client data.

## Lessons learned

- Merged code reaches production even if the version has not closed: what proves what is being served is the bytes, not the deployment status.
- Four defects shared one cause: the contract promised something the schema did not verify. Since then, every data coercion lives in the schema.
- The best findings came from contradictions Claude Code reported that were not in the prompt: a type check that checked nothing, filler rows that looked full, and a cutoff date in UTC. Taking them seriously is worth more than any task list.
- In command chains, `set -e` is not enough: every step gets its own explicit check.
- Data entry is the hardest part and the one with the lowest perceived value. That is why the next version is framed as a BI layer on top of ERPs, not as its own data-entry system.
