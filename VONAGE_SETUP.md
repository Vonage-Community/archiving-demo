# Vonage Video API Setup Instructions

## Required Environment Variables

### Backend (.env file in `/backend` folder):
```
VONAGE_APP_ID=your_application_id_here
VONAGE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----
your_private_key_content_here
-----END PRIVATE KEY-----"
```

### Frontend (.env file in `/frontend` folder):
```
VITE_VONAGE_API_KEY=your_api_key_here
```

**Note**: The `VITE_VONAGE_API_KEY` should be the same as your `VONAGE_APP_ID` from the backend.

## Getting Your Vonage Credentials

1. Go to [Vonage Dashboard](https://dashboard.nexmo.com/)
2. Create a Video API Application
3. Copy the Application ID and Private Key
4. Use the Application ID as both:
   - `VONAGE_APP_ID` in backend (for server-side operations)
   - `VITE_VONAGE_API_KEY` in frontend (for client SDK initialization)

## Video Publisher Features

The VideoPublisher component provides:
- **Connect to Session**: Connects to the Vonage session using the generated token
- **Start Publishing**: Begins video/audio streaming (required for archiving)
- **Stop Publishing**: Stops the stream
- **Disconnect**: Disconnects from the session

## Archive Testing Workflow

1. **Create Session** - Generate a new Vonage session
2. **Generate Token** - Create a token for client connection
3. **Connect to Session** - Connect the video publisher to the session
4. **Start Publishing** - Begin video/audio stream (this is crucial for archiving!)
5. **Start Archive** - Now you can successfully archive the active session
6. **Stop Archive** - End the recording
7. **List Archives** - View all created archives

## Important Notes

- Archives will only work if there are active publishers in the session
- The video publisher component simulates a real user joining the session
- You need both session ID and token to connect to a video session
- Make sure to start publishing before attempting to archive
