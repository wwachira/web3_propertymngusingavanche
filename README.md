# Property Management System

A full-stack platform for landlords, owners, managers, administrators, and tenants. It combines property operations, payments, maintenance, signed leases, financial intelligence, and Avalanche-backed record verification in one responsive application.

## Main capabilities

- Properties, units, tenants, leases, occupancy, payments, expenses, and receipts
- Role-specific dashboards for administrators, property managers, owners, and tenants
- Maintenance requests from submission through resolution
- Electronic lease generation and tenant signing
- Tenant move-out notices at least 30 days in advance
- Monthly financial snapshots, cash-flow insights, and risk indicators
- Fraud signals for selected suspicious payment patterns
- Avalanche C-Chain document and report fingerprint anchoring
- Public investor verification pages and revenue-share previews

## Bounty 1 - AI Financial Controller coverage

| Deliverable | Implementation |
| --- | --- |
| Zoho Books monthly data | OAuth refresh-token integration pulls profit and loss, bank transactions, bank accounts, invoices, and bills |
| Accounting errors and unusual transactions | Detects duplicate entries, missing electronic references, unsupported large expenses, unclear categories, and unusual round amounts |
| Cash-flow early warning | Produces a transparent 0-100 risk score using cash flow, expense ratio, arrears, findings, and missing information |
| Fraud indicators | Flags duplicate payments, large round-number transactions, and missing provider references in local and Zoho records |
| Missing information checklist | Tracks unreconciled Zoho bank transactions, missing receipts, incomplete Zoho resources, and unsynced books |
| Mixed personal and business funds | Flags descriptions associated with personal, family, school, household, and holiday spending for human review |
| Automated follow-up | Runs the previous-month review after the configured close day, then creates dated founder/accountant tasks, in-app notifications, optional SMTP email, and task status tracking |
| Plain-language report | Summarizes income, expenses, net cash flow, score, main concern, and actions in founder-readable language |
| Google Sheets dashboard | Exports a structured CSV that opens directly in Google Sheets with summary, findings, checklist, and follow-up rows |

The checks are explainable heuristics for a growing Kenyan SME. They support month-close review and do not pretend to replace a full enterprise audit.

## Repository layout

The application uses two sibling repositories. Keep this structure so Compose can build both services:

```text
software_projects/
  property-management-system/
    frontend/
      docker-compose.yml
  property-management-backend/
    backend/
      Dockerfile
```

## Architecture

```mermaid
flowchart LR
    U[Browser] -->|localhost:5173| N[Nginx and React]
    N -->|/api| A[FastAPI]
    A --> P[(PostgreSQL)]
    A --> F[Persistent uploads]
    U -->|wallet approval| C[Avalanche C-Chain]
    A -->|proof metadata| P
```

The frontend sends same-origin `/api` requests. In Docker, Nginx proxies those requests to FastAPI, avoiding local CORS and port mismatches.

## Start without a terminal

1. Install and start Docker Desktop.
2. Confirm the frontend and backend folders use the sibling layout above.
3. Double-click `start-property-manager.cmd` in this folder.
4. Wait for the first build. The script opens `http://localhost:5173` automatically.
5. Double-click `stop-property-manager.cmd` when you want to stop the stack.

Containers use `restart: unless-stopped`, so Docker Desktop can restart the application after a computer restart without development terminals.

## Docker Compose

```powershell
docker compose up -d --build
```

Open:

- Application: `http://localhost:5173`
- API documentation: `http://localhost:8002/docs`
- API health: `http://localhost:8002/health`

Useful commands:

```powershell
docker compose ps
docker compose logs -f
docker compose down
docker compose down -v  # Also deletes the Docker database and uploads
```

Do not use `down -v` unless you intentionally want to erase Docker-managed data.

## Configuration

Compose defaults are for local development. For personalized settings:

1. Copy `.env.example` to `.env` in this frontend folder.
2. Replace `POSTGRES_PASSWORD` and `SECRET_KEY`.
3. Add SMTP credentials only when email delivery is required.
4. Set `DEMO_MODE=false` outside demonstrations.

Never commit `.env`, wallet private keys, seed phrases, SMTP passwords, or production secrets.

## Roles

| Role | Main capabilities |
| --- | --- |
| Administrator | System oversight, users, properties, finance, reports, notices, and audit tools |
| Property manager | Properties, units, tenants, leases, payments, maintenance, reports, and notices |
| Property owner | Portfolio performance, payments, financial controller, and investor audit |
| Tenant | Rent history, lease signing, move-out notice, and maintenance requests |

When `DEMO_MODE=true`, the login page provides Manager, Owner, and Tenant demonstration buttons. Registered users use their own email and password.

## Core workflows

### Run the monthly AI financial review

1. Open **Financial AI** and choose the review month.
2. Select **Review local books** for an immediate review, even before Zoho credentials are available.
3. Once Zoho is configured, select **Sync Zoho & review** to pull that month's financial records.
4. Read the founder summary, risk score, early warnings, findings, and missing-information checklist.
5. Start or resolve assigned founder/accountant follow-ups.
6. Use **Notify founder & accountant** for in-app notifications and optional configured email.
7. Select **Export for Google Sheets**, upload the CSV to Google Sheets, and filter by the `section`, `assignee`, `severity`, or `status` columns.

By default, the backend also reviews the previous month after 05:00 UTC on day 2. Configure `FINANCIAL_REVIEW_DAY`, `FINANCIAL_REVIEW_HOUR_UTC`, or disable the scheduler with `FINANCIAL_REVIEW_AUTOMATION_ENABLED=false`.

### Add a property and tenant

1. Sign in as an administrator or property manager.
2. Create a property from **Properties**.
3. Add units from **Units**.
4. Create a tenant from **Tenants**.
5. Create a lease linking the tenant and unit.

### Record rent

1. Open **Payments** and select **Record Payment**.
2. Choose the lease, amount, period, method, date, and reference.
3. Submit the payment and use the receipt action when required.

Selected patterns create staff-visible fraud signals: possible duplicates within two minutes, large round-number payments, and electronic payments without references.

### Sign a lease

1. A manager opens **Lease Agreements** and generates an agreement.
2. The tenant reviews it, checks acceptance, and types their legal name.
3. The platform stores the signed agreement and SHA-256 fingerprint.
4. A connected Core or MetaMask wallet can anchor the fingerprint on Avalanche Fuji.

The full private agreement stays in PostgreSQL. Only its fingerprint is placed in transaction input data.

### Give move-out notice

1. A tenant opens **Lease Agreements**.
2. Select **Give 30-day notice**.
3. Choose a date at least 30 calendar days away and optionally add a reason.
4. Property staff approve or decline the notice.

### Create an investor-verifiable report

1. Staff open **Investor Audit**.
2. Generate a monthly snapshot.
3. Review revenue, expenses, net cash flow, and risk.
4. Anchor the report fingerprint using an approved Fuji wallet transaction.
5. Copy the public verification link for the investor.

Changing report data after generation causes fingerprint verification to fail.

### Configure revenue sharing

1. Open **Investor Audit** and choose **Revenue sharing**.
2. Select a property and enter owner and investor wallet addresses.
3. Set percentages totaling 100 percent.
4. Optionally link a reviewed deployed contract address.

The included Solidity contract distributes native AVAX. KES dashboard values are reporting previews, not automatic currency conversion. Obtain independent security and legal review before using real funds.

## Avalanche Fuji

- Chain ID: `43113`
- Hex chain ID: `0xA869`
- RPC: `https://api.avax-test.network/ext/bc/C/rpc`
- Explorer: `https://subnets-test.avax.network/c-chain`

Install Core or MetaMask and approve network switching and transactions only after reviewing the wallet prompt. The application never receives or stores private keys.

## Local development without Docker

Backend:

```powershell
cd ..\..\property-management-backend\backend
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8002
```

Frontend in another terminal:

```powershell
$env:VITE_API_PROXY_TARGET="http://127.0.0.1:8002"
npm install
npm run dev
```

## Checks

```powershell
npm run lint
npm run build
..\..\property-management-backend\backend\venv\Scripts\python.exe -B -m compileall -q ..\..\property-management-backend\backend\app
```

## Persistence

Compose creates named PostgreSQL and upload volumes. PostgreSQL is available only inside the Compose network; `docker compose down` preserves its data. For production, use managed PostgreSQL, encrypted backups, object storage, HTTPS, secure secrets, restricted CORS, `DEMO_MODE=false`, and monitored migrations.

## Documentation

The printable guide is available at [`output/pdf/Property-Management-System-Guide.pdf`](output/pdf/Property-Management-System-Guide.pdf). The backend repository also contains API-specific setup and security notes.

## Security boundaries

- Electronic signatures and lease templates require local legal review.
- Blockchain fingerprints prove record integrity, not that original business data was true.
- Smart contracts and wallet transactions require independent review and explicit wallet approval.
- Financial insights support decisions but do not replace accounting, investment, or legal advice.
- Change all default passwords and secrets before shared or public deployment.
