# Vonage Video API Archiving Demos

A comprehensive demonstration application showcasing different archiving modes available with the Vonage Video API. This full-stack application demonstrates how to implement and manage various archiving strategies for video sessions.

## Overview

This application demonstrates four distinct archiving approaches:

### 🎵 **Audio-Only Archiving**
Records only the audio tracks from a session, ideal for podcasts, interviews, or when video bandwidth is a concern.

### 🎬 **Composed Archiving** 
Creates a single video file with all participants combined into a composite layout. The default and most common archiving mode.

### 👤 **Individual Stream Archiving**
Records each participant's stream separately, providing maximum flexibility for post-production editing and processing.

### 🎨 **Experience Composer**
Leverages a custom web application to create highly customized layouts and compositions, enabling advanced scenarios like:
- Custom branding and overlays
- Dynamic layouts with real-time data
- Interactive elements during recording
- Background blur and video filters
- Screen sharing capture

## Project Structure

```
├── frontend/           # React + Vite + TypeScript + Material-UI
├── backend/            # Node.js Express + Vonage Video API
├── package.json        # Workspace scripts
├── vcrBuild.sh        # Production build script
└── README.md          # This file
```

## Features

- **Live Video Publishing**: Connect and publish video streams using Vonage Video API
- **Session Management**: Create sessions and generate tokens dynamically
- **Archive Control**: Start and stop archives in different modes
- **Archive Playback**: View and play recorded archives
- **Archive Download**: Extract and access individual stream recordings
- **Experience Composer**: Launch custom render experiences with background blur and screen sharing

## Getting Started

### Prerequisites
- Node.js (v20.19+ or v22.12+ recommended)
- npm
- Vonage Video API account (API Key and Secret)

### Environment Configuration

Create a `.env` file in the `backend/` directory:

```env
OPENTOK_API_KEY=your_api_key_here
OPENTOK_API_SECRET=your_api_secret_here
PORT=3345
```

Create a `.env` file in the `frontend/` directory:

```env
VITE_OPENTOK_API_KEY=your_api_key_here
```

### Installation

Install dependencies for both frontend and backend:
```bash
npm install
```

### Development

Run both servers simultaneously:
```bash
npm run dev
```

This starts:
- **Frontend**: http://localhost:5173 (Vite dev server with hot reload)
- **Backend**: http://localhost:3345 (Express API server)

Or run servers separately:
```bash
npm run dev:frontend  # Frontend only
npm run dev:backend   # Backend only
```

### Building for Production

Build both projects:
```bash
npm run build
```

## API Endpoints

### Session Management
- `POST /sessions` - Create a new video session
- `POST /sessions/:sessionId/tokens` - Generate a token for a session

### Archive Management
- `GET /archives` - List all archives
- `POST /archives/start/audio-only` - Start audio-only archive
- `POST /archives/start/composed` - Start composed archive
- `POST /archives/start/individual` - Start individual stream archive
- `POST /archives/:archiveId/stop` - Stop an active archive
- `GET /archives/:archiveId/download` - Download and extract archive

### Experience Composer
- `POST /render/start` - Start Experience Composer render
- `DELETE /render/:renderId` - Stop Experience Composer render

### Health Check
- `GET /health` - API health check
- `GET /_/health` - System health check

## How to Use

1. **Start the Application**: Run `npm run dev` and navigate to http://localhost:5173

2. **Create a Session**: Click "Create Session" to initialize a new Vonage Video session

3. **Connect & Publish**: Click "Connect & Publish" to join the session with your camera and microphone

4. **Start Archiving**: Choose one of the four archiving modes:
   - Audio Only
   - Composed (default)
   - Individual Streams
   - Experience Composer

5. **Stop Recording**: Click "Stop Archive" when finished

6. **View Archives**: Browse and play completed archives, or download individual streams

## Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Material-UI** - Component library
- **Vonage Client SDK** - Video API integration

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type safety
- **Vonage Video API SDK** - Server-side video operations
- **JWT** - Authentication for Experience Composer

## Learn More

- [Vonage Video API Documentation](https://tokbox.com/developer/)
- [Archiving Overview](https://tokbox.com/developer/guides/archiving/)
- [Experience Composer](https://tokbox.com/developer/guides/experience-composer/)
