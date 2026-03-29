# 🎮 Digital Creature Lab — AI Agent Evolution Dashboard

A retro Pokémon-style AI dashboard where you create, train, and evolve autonomous AI agents. Each agent has a unique personality, persistent memory, and evolves through 3 stages based on interaction.

---

## 🖥️ Preview

```
┌──────────────────────────────────────────────────────────┐
│          DIGITAL CREATURE LAB  ◆  AI AGENT SYSTEM       │
├────────────────┬──────────────────────┬──────────────────┤
│  [PIXEL ART]   │   💬 CHAT TERMINAL   │  MEMORY LOG      │
│  AVATAR        │                      │  > Short-term    │
│                │  User: Hello!        │  » Long-term     │
│  LVL 5 STG 2   │  Agent: *buzzes*...  │  ★ Reflection    │
│                │                      │                  │
│  INT ████████  │  [Type message...]   │  TRAINING LAB    │
│  CRE ██████    │  [SEND]              │  [TRAIN][FEED]   │
│  LOY █████████ │                      │  [TEST][REFLECT] │
│  ENE ████████  │                      │                  │
│                │                      │  PERSONALITY     │
│  EVO: ████░░░  │                      │  Curious: 85     │
│  STAGE 2/3     │                      │  Playful: 80     │
└────────────────┴──────────────────────┴──────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- An OpenAI API key ([get one here](https://platform.openai.com/api-keys))

### Installation

```bash
# 1. Clone or navigate to the project
cd pokemon-ai-dashboard

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY

# 4. Set up the database
npm run db:push
# Optional: seed with a sample agent
npm run db:seed

# 5. Start the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) 🎮

---

## 📁 Project Structure

```
pokemon-ai-dashboard/
├── app/
│   ├── api/
│   │   └── agents/
│   │       ├── route.ts              # GET all / POST create agent
│   │       └── [id]/
│   │           ├── route.ts          # GET / DELETE agent
│   │           ├── chat/route.ts     # POST — chat with agent
│   │           ├── train/route.ts    # POST — training actions
│   │           └── evolve/route.ts   # GET — evolution status
│   ├── agent/[id]/
│   │   └── page.tsx                  # Agent dashboard page
│   ├── create/
│   │   └── page.tsx                  # Create new agent page
│   ├── globals.css                   # Retro pixel art styles
│   ├── layout.tsx                    # Root layout
│   └── page.tsx                      # Home (agent list)
│
├── components/
│   ├── AgentAvatar.tsx               # Pixel art SVG sprites
│   ├── AgentCard.tsx                 # Agent selection card
│   ├── ChatInterface.tsx             # Terminal-style chat
│   ├── EvolutionBar.tsx              # XP/evolution progress
│   ├── LevelUpAnimation.tsx          # Level/evolution cutscene
│   ├── MemoryLog.tsx                 # Scrollable memory terminal
│   ├── PixelButton.tsx               # Reusable pixel button
│   ├── StatsPanel.tsx                # INT/CRE/LOY/ENE bars
│   └── TrainingPanel.tsx             # Training action buttons
│
├── lib/
│   ├── db.ts                         # Prisma client singleton
│   ├── evolution.ts                  # XP/level/stage math
│   ├── memory.ts                     # Memory CRUD + summarization
│   ├── openai.ts                     # OpenAI client singleton
│   ├── personality.ts                # System prompts + type configs
│   └── sound.ts                      # Web Audio API 8-bit sounds
│
├── prisma/
│   ├── schema.prisma                 # Database schema (SQLite/PostgreSQL)
│   └── seed.ts                       # Sample data seed
│
├── .env.example                      # Environment template
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

---

## 🧬 Agent Types (Starters)

| Type  | Emoji | Strengths         | Personality         |
|-------|-------|-------------------|---------------------|
| EMBER | 🔥    | Creativity +80    | Playful, Creative   |
| AQUA  | 💧    | Intelligence +80  | Analytical, Calm    |
| FLORA | 🌿    | Loyalty +90       | Empathetic, Patient |
| VOLT  | ⚡    | Energy +100       | Fast, Energetic     |
| PSY   | 🔮    | Intelligence +90  | Deep, Mysterious    |

---

## 🧬 Evolution System

Agents evolve through 3 stages based on experience points (XP):

| Stage | XP Required | Abilities Unlocked                          |
|-------|-------------|---------------------------------------------|
| 1     | 0           | Basic Q&A, single-turn context              |
| 2     | 500 XP      | Cross-session memory, adaptive style        |
| 3     | 2000 XP     | Proactive insights, autonomous thoughts     |

**XP Gains:**
- 💬 Chat message: +15 XP
- ⚔️ General training: +35 XP
- 📊 Feed data: +52 XP
- 🧪 Test skill: +42 XP
- 🔮 Reflect: +28 XP

---

## 🧠 Memory System

Each agent maintains three memory types:

| Type        | Description                          | Max Capacity |
|-------------|--------------------------------------|--------------|
| Short-term  | Recent interactions, current session | 12 entries   |
| Long-term   | Summarized conversation batches      | Unlimited    |
| Reflection  | Agent's introspective thoughts       | Unlimited    |

Every 20 messages, conversations are automatically summarized and stored as long-term memories. Stage 3 agents can generate deep reflections.

---

## 📦 Example Agent JSON Schema

```json
{
  "id": "clxyz123abc",
  "name": "Spark",
  "agentType": "volt",
  "evolutionStage": 2,
  "level": 12,
  "experience": 850,
  "intelligence": 74,
  "creativity": 73,
  "loyalty": 58,
  "energy": 100,
  "personality": {
    "curious": 87,
    "playful": 82,
    "serious": 41,
    "empathetic": 46,
    "creative": 72
  },
  "totalChats": 42,
  "totalTrainings": 15,
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

---

## ⚙️ API Reference

### `GET /api/agents`
Returns all agents.

### `POST /api/agents`
```json
{ "name": "Spark", "agentType": "volt" }
```
Creates a new agent.

### `GET /api/agents/:id`
Returns agent with full messages and memories.

### `DELETE /api/agents/:id`
Deletes agent and all associated data.

### `POST /api/agents/:id/chat`
```json
{ "message": "Hello, what can you do?" }
```
Returns AI response + evolution state:
```json
{
  "response": "ZAP! Hey there!...",
  "proactiveInsight": null,
  "agent": { "...updated stats..." },
  "evolution": { "levelUp": false, "evolved": false }
}
```

### `POST /api/agents/:id/train`
```json
{
  "action": "train" | "feed_data" | "test_skill" | "reflect",
  "data": "Optional text for feed_data action"
}
```

### `GET /api/agents/:id/evolve`
Returns evolution progress and stage info.

---

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# DATABASE_URL = postgresql://... (use Neon, PlanetScale, or Supabase)
# OPENAI_API_KEY = sk-...
```

Switch `prisma/schema.prisma` to PostgreSQL:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

### Railway
1. Create new Railway project
2. Add PostgreSQL service
3. Set `DATABASE_URL` and `OPENAI_API_KEY` env vars
4. Deploy from GitHub

---

## 🎮 Features

- **5 unique AI creature types** with distinct personalities and pixel sprites
- **3 evolution stages** — Basic → Adaptive → Autonomous AI
- **Persistent memory** — Short-term, long-term, and reflection memories
- **Automatic memory summarization** every 20 messages
- **Stage 3 proactive insights** — agent spontaneously shares thoughts
- **Personality drift** — traits subtly shift based on training
- **8-bit Web Audio sound effects** — no external files needed
- **Retro Game Boy pixel UI** — Press Start 2P font, green/black palette
- **Level-up and evolution animations** with sound effects
- **Fully responsive** — works on mobile and desktop

---

## 🛠️ Environment Variables

| Variable          | Required | Description                          |
|-------------------|----------|--------------------------------------|
| `DATABASE_URL`    | ✅        | SQLite path or PostgreSQL connection |
| `OPENAI_API_KEY`  | ✅        | Your OpenAI API key                  |

---

## 📜 License

MIT — Build, evolve, and share your digital creatures.
