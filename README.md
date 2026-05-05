# EcoRise - Climate Action Platform for East Africa

A full-stack web application empowering East African communities with climate action tools. Built as a capstone project demonstrating IoT integration, AI-powered features, and real-time data analytics.

## Features

### 🏠 Dashboard
- Real-time analytics and environmental impact tracking
- CO₂ savings calculator
- User activity statistics
- Quick access to all features

### 📸 WasteSnap
- AI-powered waste identification using Claude Vision
- Camera/photo upload support
- Recycling status and disposal guidance
- Scan history with MongoDB storage

### 🌊 FloodSafe
- Automatic location detection
- Real-time weather data from OpenWeatherMap
- Flood risk alerts based on rainfall patterns
- Alert logs and history

### 🤖 EcoBot
- Multilingual chatbot (English & Kinyarwanda)
- Powered by Anthropic Claude API
- Climate, farming, and environmental Q&A
- Context-aware for East African users

### 👤 User Authentication
- Secure login system
- Language preference selection
- Session persistence
- User profile management

## Tech Stack

**Frontend**: React, React Router, Axios, CSS3
**Backend**: Node.js, Express.js, RESTful APIs
**Database**: MongoDB with Mongoose ODM
**AI/ML**: Anthropic Claude (Vision & Chat)
**APIs**: OpenWeatherMap for weather data
**Authentication**: JWT-ready user sessions
**Hosting**: Vercel (Frontend) + Railway (Backend) ready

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

### Authentication
- `POST /api/auth/login` - User login/registration

### Dashboard
- `GET /api/dashboard/:userId` - Get user statistics

### WasteSnap
- `POST /api/wastesnap/analyze` - Analyze waste image
- `GET /api/wastesnap/history/:userId` - Get scan history

### FloodSafe
- `POST /api/floodsafe/alerts` - Get weather alerts
- `GET /api/floodsafe/logs/:userId` - Get alert logs

### EcoBot
- `POST /api/ecobot/chat` - Send chat message

## Database Models

- **User**: User authentication, profile, and language preferences
- **ScanHistory**: WasteSnap scan records with AI analysis results
- **AlertLog**: FloodSafe weather alert history and logs

## Project Structure

```
ecoriseplatform/
├── backend/
│   ├── controllers/      # Business logic
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   └── server.js        # Express server
├── frontend/
│   ├── src/
│   │   ├── pages/       # React components
│   │   ├── App.js       # Main app component
│   │   └── App.css      # Styling
│   └── public/
└── README.md
```

## Why This Project Stands Out

✅ Solves real problems in East Africa (waste management, flood alerts, climate education)
✅ Multiple user types (individuals, farmers, communities)
✅ Combines IoT-ready architecture + AI + real-time data
✅ Aligns with Rwanda's green growth strategy
✅ Scalable to become a real startup
✅ Full-stack demonstration with modern tech stack

## Getting API Keys

1. **Anthropic Claude**: https://console.anthropic.com/
2. **OpenWeatherMap**: https://openweathermap.org/api

## License

MIT
