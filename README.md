# CortexAI

CortexAI is a full-stack AI assistant for coding, web research and document analysis. Users can ask questions about a PDF, analyze an image, generate a presentation or return to a saved conversation.

## How a request works

The React client sends a prompt, conversation ID, selected agent and optional file to the Express gateway. The gateway checks the session and forwards the authenticated user ID to the agent service.

```mermaid
flowchart TD
  UI[React client] --> GW[Express gateway]
  GW --> Auth[Authentication]
  GW --> Chat[Chat history]
  GW --> Agent[LangGraph agents]
  GW --> Billing[Billing]
  Agent --> Chat
  Agent --> Redis[Redis memory]
  Agent --> Q[Qdrant vector search]
  Agent --> S3[Amazon S3]
  Billing --> Razorpay
  Billing --> Auth
```

The [agent controller](backend/services/agent/controllers/agent.controller.js) saves the prompt through the chat service, runs the graph, then records the exchange in Redis and saves the response to the conversation. The client receives the answer along with any images or generated files.

## Explore the code

| Component | Responsibility |
| --- | --- |
| [Frontend](frontend/src) | React, Redux Toolkit and Tailwind CSS provide the chat interface. Monaco displays editable code. |
| [Gateway](backend/gateway) | Express routes requests and checks access to protected endpoints. |
| [Agents](backend/services/agent/agents) | LangChain and LangGraph coordinate specialized tasks. PDF retrieval uses embeddings and Qdrant, while web search uses Tavily. |
| [Chat](backend/services/chat) | MongoDB stores conversations and messages. |
| [Authentication](backend/services/auth) | Firebase handles identity. The service manages users and usage credits. |
| [Billing](backend/services/billing) | Razorpay handles checkout. The backend verifies payments and requests credit updates. |

## Run locally

Use Node.js 22.12+ with npm, Docker Compose for Redis, and accessible MongoDB and Qdrant instances. External integrations require your own provider credentials.

### 1. Install dependencies

Run these commands in PowerShell. The backend root has its own dependencies for shared modules.

```powershell
git clone https://github.com/kaif-qureshi/cortex-ai.git
cd cortex-ai
$packages = @(
  "backend", "backend/gateway", "backend/services/auth",
  "backend/services/chat", "backend/services/agent",
  "backend/services/billing", "frontend"
)
foreach ($package in $packages) {
  npm --prefix $package ci
  if ($LASTEXITCODE -ne 0) { throw "Install failed in $package" }
}
```

### 2. Configure the services

Create a local `.env` in each directory below. Set each backend process's `PORT` explicitly. The launcher prints the expected ports but does not assign them.

| Directory | Port | Settings |
| --- | --- | --- |
| `frontend` | 5173 | `VITE_SERVER_URL=http://localhost:8000`, `VITE_FIREBASE_API_KEY`, `VITE_RAZORPAY_KEY_ID` |
| `backend/gateway` | 8000 | `FRONTEND_URL=http://localhost:5173`, `AUTH_SERVICE`, `CHAT_SERVICE`, `AGENT_SERVICE`, `BILLING_SERVICE` |
| `backend/services/auth` | 8001 | `MONGODB_URI`, `REDIS_URL` |
| `backend/services/chat` | 8002 | `MONGODB_URI` |
| `backend/services/agent` | 8003 | `MONGODB_URI`, `REDIS_URL`, `AUTH_SERVICE`, `CHAT_SERVICE`, `QDRANT_URL` and the provider settings below |
| `backend/services/billing` | 8004 | `MONGODB_URI`, `AUTH_SERVICE`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` |

Use base URLs such as `AUTH_SERVICE=http://localhost:8001` for service addresses. Local Redis defaults to `redis://localhost:6379`.

- **Firebase** — Enable Google sign-in, update the project settings in [firebase.js](frontend/utils/firebase.js) and place the matching Admin SDK key at `backend/services/auth/serviceAccountKey.json`.
- **AI and search** — Configure the provider keys for Groq, Google, OpenRouter and Tavily in the agent environment. See the [model configuration](backend/services/agent/config/llmModels.js) for model selection.
- **File storage** — Configure `AWS_REGION`, `AWS_BUCKET_NAME`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_KEY` in the agent environment.
- **Payments** — Use matching Razorpay test keys for local checkout. Keep the secret in the billing service.

Keep service account files and environment files out of Git. Values prefixed with `VITE_` are visible in the browser.

### 3. Start the application

On Windows, start Docker and run the [PowerShell launcher](start-services.ps1) from the repository root.

```powershell
.\start-services.ps1
```

For manual startup, run `docker compose -f backend/docker-compose.yml up -d` for Redis. Then run `npm run dev` in separate terminals for the gateway, each of the four services and the frontend.

Open [localhost:5173](http://localhost:5173), sign in and start a conversation. Send a message, reload the page and reopen the conversation to check that both messages were saved.

## Deployment

The [GitHub Actions workflow](.github/workflows/deploy.yml) runs on pushes to `main`. Review its AWS targets and repository secrets before merging changes.
