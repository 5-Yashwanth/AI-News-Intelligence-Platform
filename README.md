# AI News Intelligence Platform

A full-stack AI-powered news aggregation and reading platform built with **Spring Boot (Java 21)**, **MySQL**, **React 19 (Vite)**, and configurable **Gemini / Ollama** AI analysis.

## Features
- **Authentication:** JWT-based register/login with stateless sessions and protected routes
- **News Ingestion:** Scheduled news import with deduplication (supports **GNews** and **NewsAPI**)
- **AI Analysis:** Automatic summary, sentiment, keywords, and category classification (`gemini` for cloud, `ollama` for local dev)
- **Personalized Home Feed:** **For You / All News** toggle, category filters, search, Breaking News hero, bookmark & like/not-interested feedback
- **Floating AI News Bot:** Quick prompts (*Top stories*, *Positive news*, *Feed summary*), keyword search, and text summarization
- **5-Page Clean UI:** Home, Bookmarks, History, Analytics (charts & stats), and Preferences (toggle switches)
- **Theme Support:** Dark mode by default with a persistent Light/Dark toggle

## Tech Stack
- **Backend:** Java 21, Spring Boot, Spring Security, JWT (`jjwt`), Spring Data JPA, Hibernate, MySQL, Docker
- **Frontend:** React 19, Vite, React Router 7, Axios, MUI Icons, Recharts

## Environment Variables

### Backend (Render / Local)
| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `8080` | Server port |
| `DB_URL` | Yes (prod) | `jdbc:mysql://localhost:3307/newsdb?...` | JDBC MySQL URL |
| `DB_USERNAME` | Yes (prod) | `root` | Database username |
| `DB_PASSWORD` | Yes (prod) | `root` | Database password |
| `JWT_SECRET` | Yes (prod) | dev placeholder | 32+ character signing secret |
| `CORS_ALLOWED_ORIGINS` | Yes (prod) | `http://localhost:5173` | Comma-separated origins (supports `https://*.vercel.app`) |
| `NEWS_API_KEY` | Yes | empty | GNews or NewsAPI key |
| `NEWS_API_URL` | No | `https://newsapi.org/v2/top-headlines` | Use `https://gnews.io/api/v4/top-headlines` for GNews |
| `AI_PROVIDER` | No | `gemini` | `gemini`, `ollama`, or `none` |
| `GEMINI_API_KEY` | If `gemini` | empty | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model ID |
| `OLLAMA_URL` | If `ollama` | `http://localhost:11434/api/generate` | Ollama endpoint |
| `OLLAMA_MODEL` | If `ollama` | `llama3.2:3b` | Ollama model name |

### Frontend (Vercel / Local)
| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | Yes (prod) | `http://localhost:8080` | Deployed backend base URL |

## Run Locally

### Backend
```bash
cd Backend/backend
mvn spring-boot:run
```

### Frontend
```bash
cd Frontend
npm install
npm run dev
```

## Deployment

### 1. Database (Managed MySQL)
Create a MySQL instance (e.g. **Aiven**, **TiDB Serverless**, or **Railway**) and copy the JDBC URL, username, and password.

### 2. Backend on Render (Docker)
- **Root Directory:** `Backend/backend`
- **Runtime:** `Docker`
- **Health Check Path:** `/health`
- Add all required backend environment variables above.

### 3. Frontend on Vercel
- **Root Directory:** `Frontend`
- **Environment Variable:** `VITE_API_URL=https://<your-render-service>.onrender.com`
- Deploy (SPA routing is configured in `Frontend/vercel.json`).

## License
This project is licensed under the [MIT License](LICENSE).