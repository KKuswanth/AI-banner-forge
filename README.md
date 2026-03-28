# AI Banner Forge

A professional AI-powered banner generator. Give it a natural language prompt and it auto-detects the occasion, business type, offer, date, and venue — then generates a polished promotional banner.

## Features

- 14 themed templates: Diwali, Ramzan, Christmas, New Year, Theatre, Restaurant, Gym, Fashion, Corporate, Birthday, Sale, Wedding, Launch, Generic
- AI parses your prompt (Gemini 2.5 Flash) to detect occasion, headline, offer, date, venue
- Animated GIF or static PNG export
- Manual form mode for direct input

## Setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# Add your Gemini API key to .env
node server.js
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

## Environment Variables

Create `backend/.env` from `backend/.env.example`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/banner-generator
GEMINI_API_KEY=your_key_from_aistudio.google.com
```

Get a free Gemini API key at: https://aistudio.google.com/app/apikey
