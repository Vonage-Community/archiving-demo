# Vonage Video API Archiving Demo - Frontend

This is the React + TypeScript frontend for demonstrating various Vonage Video API archiving modes. Built with Vite, Material-UI, and the Vonage Client SDK, it provides an interactive interface to showcase audio-only, composed, individual stream, and Experience Composer archiving capabilities.

## Features

### 🎥 Live Video Publishing
- Real-time video/audio publishing using Vonage Client SDK
- Camera and microphone access
- Session connection management
- Publisher controls (stop publishing, disconnect)

### 📹 Archive Management
- **Audio-Only Archives**: Record audio tracks only
- **Composed Archives**: Single composite video with all participants
- **Individual Stream Archives**: Separate recording per participant
- **Experience Composer**: Custom layouts with advanced features

### 🎨 Experience Composer Capabilities
- Background blur effects
- Screen sharing integration
- Custom render URLs
- Dynamic participant layouts

### 📂 Archive Viewing & Playback
- List all recorded archives
- Filter archives by session
- Play archived videos
- Download individual stream recordings
- View archive metadata (duration, size, creation time)

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite 7** - Fast build tool and dev server
- **Material-UI (MUI) 7** - Component library with custom theme
- **Vonage Client SDK** - Video API integration (`@vonage/client-sdk-video`)
- **Axios** - HTTP client for API calls
- **Emotion** - CSS-in-JS styling

## Project Structure

```
src/
├── components/
│   ├── ArchiveManager.tsx      # Main archive control interface
│   ├── ArchiveList.tsx          # Display and manage archives
│   ├── ArchiveItem.tsx          # Individual archive card
│   ├── ArchiveControls.tsx      # Archive action buttons
│   ├── ArchivePlayModal.tsx     # Video playback modal
│   └── VideoPublisher.tsx       # Live video publishing component
├── hooks/
│   └── useVonageApi.ts          # Custom hook for Vonage API calls
├── utils/
│   └── api.ts                   # API utility functions
├── types.ts                     # TypeScript type definitions
├── App.tsx                      # Main app component
└── main.tsx                     # App entry point
```

## Key Components

### ArchiveManager
The primary interface for:
- Creating sessions and generating tokens
- Connecting to video sessions
- Starting/stopping archives in different modes
- Launching Experience Composer renders

### VideoPublisher
Manages the live video publishing experience:
- Initializes Vonage session
- Publishes camera/microphone streams
- Handles connection state
- Provides publisher controls

### ArchiveList
Displays all recorded archives with:
- Archive metadata (duration, date, size)
- Playback controls
- Download options for individual streams
- Delete functionality

### useVonageApi Hook
Centralized state management for:
- Session and token management
- Archive operations (start, stop, list)
- Experience Composer control
- Loading states and error handling

## Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_OPENTOK_API_KEY=your_api_key_here
```

## Usage Flow

1. **Create Session** → Initialize a new Vonage video session
2. **Connect & Publish** → Join the session with camera/microphone
3. **Start Archive** → Choose archiving mode (audio-only, composed, individual, or Experience Composer)
4. **Record** → Continue the session while archive is recording
5. **Stop Archive** → End the recording
6. **View Archives** → Browse, play, and download completed recordings

## API Integration

The frontend communicates with the Express backend through RESTful endpoints:

- **Session Management**: `/sessions`, `/sessions/:sessionId/tokens`
- **Archive Control**: `/archives/start/{type}`, `/archives/:archiveId/stop`
- **Archive Retrieval**: `/archives`, `/archives/:archiveId/download`
- **Experience Composer**: `/render/start`, `/render/:renderId`

## Styling & Theme

Custom Material-UI theme with:
- **Primary Color**: `#1976d2` (blue)
- **Secondary Color**: `#dc004e` (pink)
- **Font**: Montserrat
- **Border Radius**: 12px for cards, 8px for buttons
- Responsive layout with mobile support

## Browser Requirements

- Modern browsers with WebRTC support
- Camera and microphone permissions
- JavaScript enabled

## Development Notes

- Uses Vite for fast HMR during development
- TypeScript strict mode enabled
- ESLint configured for React and TypeScript best practices
- Material-UI components customized via theme
- Vonage Client SDK handles WebRTC complexities

## Learn More

- [Vonage Video API Documentation](https://tokbox.com/developer/)
- [Vonage Client SDK Reference](https://tokbox.com/developer/sdks/js/reference/)
- [Vite Documentation](https://vite.dev/)
- [Material-UI Documentation](https://mui.com/)
- [React Documentation](https://react.dev/)
