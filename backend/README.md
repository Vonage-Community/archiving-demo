# Vonage Video API Archiving Demo - Backend

Node.js + Express + TypeScript backend providing RESTful API endpoints for managing video sessions, tokens, archives, and Experience Composer integration.

## Features

- **Session & Token Management** - Create sessions and generate tokens
- **Audio-Only Archives** - Record audio tracks only
- **Composed Archives** - Single composite video with best-fit layout
- **Individual Stream Archives** - Separate recording per participant  
- **Experience Composer** - Custom render sessions with automatic archiving
- **Archive Extraction** - Download and serve individual `.webm` streams

## Tech Stack

Node.js • Express 5 • TypeScript • OpenTok SDK • JWT • axios • adm-zip

## Environment Setup

Create `.env` in the `backend/` directory:

```env
OPENTOK_API_KEY=your_api_key_here
OPENTOK_API_SECRET=your_api_secret_here
PORT=3345
```

Get credentials from [Vonage Video API Dashboard](https://tokbox.com/account).

## Installation & Scripts

```bash
npm install          # Install dependencies
npm run dev          # Development server (http://localhost:3345)
npm run build        # Compile TypeScript
npm start            # Production server
```

## Key API Endpoints

### Session Management
- `POST /sessions` - Create new session
- `POST /sessions/:sessionId/tokens` - Generate token

### Archives
- `GET /archives` - List archives (optional: `?sessionId=...`)
- `POST /archives/start/audio-only` - Start audio-only archive
- `POST /archives/start/composed` - Start composed archive (default)
- `POST /archives/start/individual` - Start individual stream archive
- `POST /archives/:archiveId/stop` - Stop archive
- `POST /archives/extract` - Download & extract individual streams

### Experience Composer
- `POST /composer/start` - Start render with custom URL
- `POST /composer/:renderId/stop` - Stop render

### Health
- `GET /health` - API health check
- `GET /_/health` - System health

## API Examples

### Create Session & Token
```bash
# Create session
curl -X POST http://localhost:3345/sessions

# Generate token
curl -X POST http://localhost:3345/sessions/{sessionId}/tokens \
  -H "Content-Type: application/json" \
  -d '{"role": "publisher"}'
```

### Start Archive
```bash
# Composed archive (default)
curl -X POST http://localhost:3345/archives/start/composed \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "2_MX..."}'

# Audio-only archive
curl -X POST http://localhost:3345/archives/start/audio-only \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "2_MX..."}'

# Individual streams
curl -X POST http://localhost:3345/archives/start/individual \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "2_MX..."}'
```

### Stop Archive
```bash
curl -X POST http://localhost:3345/archives/{archiveId}/stop
```

### Experience Composer
```bash
# Start composer with custom URL
curl -X POST http://localhost:3345/composer/start \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "2_MX...",
    "url": "https://your-app.com/composer-page"
  }'

# Stop composer
curl -X POST http://localhost:3345/composer/{renderId}/stop
```

### Extract Individual Streams
```bash
curl -X POST http://localhost:3345/archives/extract \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://archive-download-url.zip",
    "archiveId": "archive_id"
  }'
```

## Response Format

All endpoints return JSON with `success` boolean:

```json
{
  "success": true,
  "sessionId": "2_MX...",
  "archiveId": "abc123"
}
```

Errors include descriptive messages:

```json
{
  "success": false,
  "error": "Failed to start archive",
  "message": "Session not found"
}
```

## Archive Naming

Archives auto-named with: `Random Fact - Type - UTC Timestamp`

Examples:
- `"Honey never spoils - Audio Only Archive - 2025-11-20 15:30:45 UTC"`
- `"Octopuses have three hearts - Composed Archive - 2025-11-20 15:31:12 UTC"`

## Project Structure

```
backend/
├── src/
│   ├── index.ts          # Main Express server
│   └── randomFacts.ts    # Archive name generator
├── extracted/            # Extracted .webm files (auto-created)
├── dist/                 # Compiled JavaScript
├── .env                  # Environment variables
└── package.json
```

## Learn More

- [Vonage Video API Docs](https://tokbox.com/developer/)
- [OpenTok Node SDK](https://github.com/opentok/opentok-node)
- [Experience Composer Guide](https://tokbox.com/developer/guides/experience-composer/)
- [Archiving REST API](https://tokbox.com/developer/rest/#archiving)
