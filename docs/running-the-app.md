# Running the app

You need two terminals: one for the backend (API), one for the frontend (UI).

## Prerequisites

- JDK 17 or newer, with `JAVA_HOME` set
- Maven 3.9+
- Node 20+ and npm

Check them:

```bash
java -version
mvn -v
node -v
```

If `mvn` says `JAVA_HOME` is not defined, set it for the current terminal.

PowerShell:

```powershell
$env:JAVA_HOME = "C:\path\to\jdk-17"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
```

Bash:

```bash
export JAVA_HOME=/path/to/jdk-17
export PATH="$JAVA_HOME/bin:$PATH"
```

## 1. Start the backend

```bash
cd backend
mvn spring-boot:run
```

Wait for `Started BankApplication`. It listens on **http://localhost:8081**.

| What | URL |
|---|---|
| Health check | http://localhost:8081/actuator/health |
| Swagger UI (try the API) | http://localhost:8081/swagger-ui.html |
| OpenAPI JSON | http://localhost:8081/v3/api-docs |

Data is kept in memory and is reset on every start. On start the backend loads **fictional demo data** (six accounts, about two months of history, payees, cards, goals, one frozen account) so that every screen has content; startup takes a few extra seconds for that. Set `BANK_DEMO_DATA=false` to start with an empty bank. The log line `Demo data loaded: ...` confirms it ran.

## 2. Start the frontend

```bash
cd frontend
npm install      # first time only
npm run dev
```

Open **http://localhost:5173**. The dev server forwards `/api` and `/actuator` requests to the backend, so the backend must already be running. The status pill at the bottom of the sidebar shows whether the API is reachable.

## 3. Try it

With demo data (the default):

1. **Dashboard:** balances, income vs spending, trend and category charts. Switch the period (30/90 days) and currency.
2. **Accounts:** open one to deposit, withdraw, rename, freeze or close it. Its page also lists its cards and goals.
3. **Activity:** filter by type, category, text and dates; export CSV; click a row for the receipt.
4. **Transfer** (from the "New" menu or `/transfer`): pick a saved payee, review, confirm.
5. **Cards:** freeze a card, set a limit, simulate a purchase. **Goals:** add money to a goal.
6. **Settings:** switch theme and density. **http://localhost:5173/design** shows every component.

With `BANK_DEMO_DATA=false`: open two accounts (for example Ada and Grace, both USD) in **Accounts**, deposit 100 into Ada's on its page, then send 40 to Grace on `/transfer`.

## 4. Confirm it visually (optional)

With both servers running:

```bash
cd frontend
npm run screenshots
```

This captures every screen (light, dark, mobile) into `docs/screenshots/` and prints any error the browser logged. It needs Edge or Chrome installed (it uses `playwright-core` and downloads no browser). Variables: `BASE_URL` (default `http://localhost:5173`), `OUT` (default `../docs/screenshots`).

## Change a port

| Setting | How |
|---|---|
| Backend port | Set `SERVER_PORT` before starting, for example `SERVER_PORT=9000` |
| Frontend proxy target | Set `BACKEND_URL` before `npm run dev`, for example `BACKEND_URL=http://localhost:9000` |
| Demo data | `BANK_DEMO_DATA=false` for an empty bank |

PowerShell: `$env:SERVER_PORT = "9000"` and `$env:BACKEND_URL = "http://localhost:9000"`.

## Run the checks

```bash
cd backend  && mvn test
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| `Port 8081 was already in use` | Stop whatever uses it, or set `SERVER_PORT` (and `BACKEND_URL` for the frontend) |
| New screens (Dashboard, Cards, ...) show errors or 404s | An older backend is still running on the port; stop it and start the current one |
| `npm run screenshots` says no Edge or Chrome found | Install one of them; the script does not download a browser |
| UI loads but shows an error or empty lists | The backend is not running, or `BACKEND_URL` points to the wrong port |
| `JAVA_HOME environment variable is not defined correctly` | Set `JAVA_HOME` as shown above |
| `Unsupported class file major version` or compile errors about Java versions | You are on JDK older than 17; switch `JAVA_HOME` to JDK 17+ |
