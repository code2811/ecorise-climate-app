# EcoRise - Climate Action Platform for East Africa

A web application featuring three climate-focused tools:
- **WasteSnap**: AI-powered waste identification and disposal guidance
- **FloodSafe**: Real-time flood and weather alerts based on location
- **EcoBot**: Multilingual chatbot (English & Kinyarwanda) for climate and farming questions

## Tech Stack

**Frontend**: React, React Router, Axios
**Backend**: Node.js, Express, MongoDB
**APIs**: Anthropic Claude, OpenWeatherMap

## Setup Instructions

### Prerequisites
- Node.js (v14+)
- MongoDB (local or Atlas)
- API Keys:
  - Anthropic API Key
  - OpenWeatherMap API Key

### Backend Setup

1. Navigate to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecorise
OPENWEATHER_API_KEY=your_openweather_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

4. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The app will open at `http://localhost:3000`

## Features

### WasteSnap
- Upload photos via camera or file picker
- AI-powered waste identification using Claude Vision
- Get recycling status and disposal instructions
- Scan history stored in MongoDB

### FloodSafe
- Automatic location detection
- Real-time weather data from OpenWeatherMap
- Flood risk alerts based on rainfall
- Alert logs saved to database

### EcoBot
- Multilingual support (English & Kinyarwanda)
- Powered by Anthropic Claude API
- Answers climate, farming, and environmental questions
- Context-aware for East African users

## API Endpoints

### WasteSnap
- `POST /api/wastesnap/analyze` - Analyze waste image
- `GET /api/wastesnap/history/:userId` - Get scan history

### FloodSafe
- `POST /api/floodsafe/alerts` - Get weather alerts
- `GET /api/floodsafe/logs/:userId` - Get alert logs

### EcoBot
- `POST /api/ecobot/chat` - Send chat message

## Database Models

- **User**: User information and location
- **ScanHistory**: WasteSnap scan records
- **AlertLog**: FloodSafe alert history

## Getting API Keys

1. **Anthropic Claude**: https://console.anthropic.com/
2. **OpenWeatherMap**: https://openweathermap.org/api

## License

MIT
