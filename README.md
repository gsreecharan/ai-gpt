# AI GPT — Full-Stack Conversational AI Web Application

A full-stack multi-turn AI chat application built with React 19, Node.js, Express 5, MongoDB, and Google's official `@google/genai` SDK. It supports persistent chat threads in MongoDB Atlas, user-selectable Gemini models with automatic backend failover, Markdown code rendering with one-click copy buttons, and a responsive dark-mode interface.

**Live Application:** [https://ai-gpt-three.vercel.app](https://ai-gpt-three.vercel.app)  
**Repository:** [https://github.com/gsreecharan/ai-gpt](https://github.com/gsreecharan/ai-gpt)

> **Note on Hosting:** The Express backend runs on Render's free tier, which sleeps after 15 minutes of inactivity. If the first message takes ~30 seconds, the UI displays a wake-up notice while the server starts; subsequent responses return normally.

---

## Key Features

- **Multi-Turn Conversation Memory:** Sends the last 12 messages of the active thread to Gemini (`user` / `model` role mapping) so follow-up questions preserve recent conversation context.
- **Model Selector & Automatic Failover:** Users can switch between `gemini-3.5-flash-lite`, `gemini-3.8-flash`, and `gemini-3.6-flash` from the navbar. The backend prioritizes the chosen model and automatically falls back through the remaining models if an API error or rate limit occurs.
- **Persistent MongoDB Threads:** Stores each conversation thread with embedded message subdocuments in MongoDB Atlas, auto-generates sidebar titles from the first prompt, and supports creating, switching, and deleting threads.
- **Optimized Thread Fetching:** Uses MongoDB field projection (`.select("threadId title updatedAt")`) sorted by `updatedAt` descending so the sidebar loads lightweight metadata without pulling full message histories.
- **Developer-Focused Chat UI:** Includes 4 one-click starter prompt cards, Markdown rendering with `highlight.js` syntax highlighting, per-block **Copy code** and **Copy** reply buttons, a model-used badge under responses, auto-scrolling, and a mobile slide-out sidebar drawer.
- **Resilient UX & Health Check:** Displays inline error banners, a 5-second Render cold-start indicator, and exposes a lightweight `GET /health` endpoint for uptime monitoring.

---

## Tech Stack

**Frontend**
- React 19, Vite, JavaScript (ES6+)
- React Context API (`MyContext.jsx`) for shared chat, sidebar, and model state
- `react-markdown`, `rehype-highlight`, `highlight.js` (GitHub Dark theme)
- `react-spinners`, `uuid`, Font Awesome 7, Inter font, Custom CSS

**Backend**
- Node.js (ES Modules), Express 5
- MongoDB Atlas, Mongoose ODM
- Google Gemini API (`@google/genai` SDK)
- `cors`, `dotenv`

**Deployment**
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

---

## System Architecture

```text
React + Vite Frontend (Vercel)
        |
        |  REST API (JSON over HTTPS)
        v
Express 5 Backend (Render)
   ├── MongoDB Atlas (Mongoose Thread & Embedded Message Schemas)
   └── @google/genai SDK (Last 12 Messages + 3-Model Failover Loop)
```

---

## Project Structure

```text
AI GPT/
├── Backend/
│   ├── models/
│   │   └── Thread.js          # Mongoose schemas for Thread and embedded Message subdocuments
│   ├── routes/
│   │   └── chat.js            # REST routes (/api/thread, /api/thread/:threadId, /api/chat)
│   ├── utils/
│   │   └── openai.js          # @google/genai client, multi-turn formatting, and model failover
│   ├── package.json
│   └── server.js              # Express setup, CORS, /health route, and MongoDB connection
├── Frontend/
│   ├── src/
│   │   ├── assets/
│   │   │   └── blacklogo.png
│   │   ├── App.jsx            # Root layout and MyContext provider
│   │   ├── App.css
│   │   ├── ChatWindow.jsx     # Navbar, model dropdown, prompt input, API calls
│   │   ├── ChatWindow.css
│   │   ├── Chat.jsx           # Message list, starter prompts, Markdown + copy buttons, auto-scroll
│   │   ├── Chat.css
│   │   ├── Sidebar.jsx        # Thread history, switching, deletion, mobile drawer
│   │   ├── Sidebar.css
│   │   ├── MyContext.jsx      # Global React Context
│   │   ├── index.css          # Base styles and typography
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Lightweight health check returning `200 OK` |
| `GET` | `/api/thread` | Fetch all thread summaries (`threadId`, `title`, `updatedAt`) sorted newest first |
| `GET` | `/api/thread/:threadId` | Fetch the saved `messages` array for a specific thread |
| `POST` | `/api/chat` | Send `{ threadId, message, model }`, invoke Gemini with failover, save to MongoDB, and return `{ reply, modelUsed }` |
| `DELETE` | `/api/thread/:threadId` | Delete a thread and its embedded messages from MongoDB |

---

## Local Development Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas connection URI
- Google Gemini API key

### 1. Clone the Repository
```bash
git clone [https://github.com/gsreecharan/ai-gpt.git](https://github.com/gsreecharan/ai-gpt.git)
cd ai-gpt
```

### 2. Backend Setup
```bash
cd Backend
npm install
```

Create a `.env` file inside `Backend/`:
```env
PORT=8080
MONGODB_URI=your_mongodb_atlas_connection_string
GEMINI_API_KEY=your_google_gemini_api_key
```

Start the backend server:
```bash
node server.js
```

### 3. Frontend Setup
Open a second terminal from the project root:
```bash
cd Frontend
npm install
```

Create a `.env` file inside `Frontend/`:
```env
VITE_BACKEND_URL=http://localhost:8080
```

Start the Vite development server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Planned Improvements

- User authentication (JWT or session-based) for private per-user chat histories
- Backend rate limiting on `/api/chat` to protect API quota
- Server-Sent Events (SSE) token streaming from the backend instead of client-side word animation

---

## Author

**Ganjai Sree Charan**  
- GitHub: [github.com/gsreecharan](https://github.com/gsreecharan)  
- LinkedIn: [linkedin.com/in/gsreecharan](https://linkedin.com/in/gsreecharan)  
- Email: sreecharanganjai@gmail.com