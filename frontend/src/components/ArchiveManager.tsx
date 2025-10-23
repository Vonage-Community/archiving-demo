import { useState, useRef, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  Card,
  CardContent,
  Alert,
  Container,
  Chip
} from '@mui/material';
import {
  AudioFile,
  Movie,
  Videocam,
  Stop,
  RecordVoiceOver
} from '@mui/icons-material';
import VideoPublisher from './VideoPublisher';
import { useVonageApi } from '../hooks/useVonageApi';
import type { ConnectionState } from '../types';

const ArchiveManager = () => {
  const {
    currentSession,
    currentToken,
    currentArchiveId,
    createSession,
    generateToken,
    startArchive,
    stopArchive,
    videoSession,
    handleConnectionChange
  } = useVonageApi();

  const [connectionState, setConnectionState] = useState<ConnectionState>({
    isConnected: false,
    isPublishing: false
  });
  const publisherRef = useRef<(() => Promise<void>) | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const isPublishingRef = useRef(false);

  const handleVideoReady = useCallback((publisher: () => Promise<void>, cleanup: () => void) => {
    publisherRef.current = publisher;
    cleanupRef.current = cleanup;
  }, []);

  const handleArchiveMode = async (mode: 'audio-only' | 'composed' | 'individual') => {
    try {
      let sessionId = currentSession;
      let token = currentToken;

      // Step 1: Create session if not exists
      if (!sessionId) {
        const newSessionId = await createSession();
        if (!newSessionId) {
          alert('Failed to create session. Please try again.');
          return;
        }
        sessionId = newSessionId;
      }

      // Step 2: Generate token if not exists
      if (!token && sessionId) {
        const newToken = await generateToken(sessionId);
        if (!newToken) {
          alert('Failed to generate token. Please try again.');
          return;
        }
        token = newToken;
      }

      // Step 3: Start video publishing and wait for it to complete
      if (!connectionState.isPublishing) {
        // Wait for publisher to be ready (simple timeout)
        if (!publisherRef.current) {
          // Give it a moment for the publisher to be set up
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        if (!publisherRef.current) {
          alert('Video publisher is not ready. Please try again.');
          return;
        }
        
        await publisherRef.current();
        
        // Wait a moment for the publishing state to update
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        if (!isPublishingRef.current) {
          alert('Failed to start video publishing. Please check your camera permissions and try again.');
          return;
        }
      }

      // Step 4: Start the archive
      await startArchive(mode, sessionId);
    } catch (error) {
      console.error(`Failed to start ${mode} archive:`, error);
      alert(`Failed to start ${mode} archive. Please try again.`);
    }
  };

  const handleConnectionStateChange = (state: ConnectionState) => {
    setConnectionState(state);
    isPublishingRef.current = state.isPublishing;
    handleConnectionChange(state);
  };

  const handleStopArchive = async () => {
    try {
      // Step 1: Stop the archive
      await stopArchive();
      
      // Step 2: Clean up the video publisher (disconnect and destroy)
      if (cleanupRef.current) {
        cleanupRef.current();
      }
      
      // Step 3: Reset local state
      setConnectionState({
        isConnected: false,
        isPublishing: false
      });
      isPublishingRef.current = false;
    } catch (error) {
      console.error('Error stopping archive:', error);
    }
  };

  return (
    <Container maxWidth="lg">
      {/* Hidden Video Publisher for functionality */}
      <Box sx={{ display: 'none' }}>
        <VideoPublisher
          session={videoSession}
          onConnectionChange={handleConnectionStateChange}
          onReady={handleVideoReady}
        />
      </Box>

      <Box sx={{ mb: 6 }}>
        <Typography 
          variant="h4" 
          component="h2" 
          gutterBottom 
          align="center"
          sx={{ mb: 4, fontWeight: 'bold', color: 'primary.main' }}
        >
          Choose Archive Mode
        </Typography>
        
        <Box sx={{ 
          display: 'flex', 
          gap: 3, 
          justifyContent: 'center', 
          flexWrap: 'wrap',
          '& > *': { flex: '1 1 300px', maxWidth: 400 }
        }}>
          <Card 
            elevation={currentArchiveId ? 1 : 4} 
            sx={{ 
              opacity: currentArchiveId ? 0.6 : 1,
              transition: 'all 0.3s ease',
              '&:hover': currentArchiveId ? {} : {
                transform: 'translateY(-4px)',
                boxShadow: 8
              }
            }}
          >
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <AudioFile sx={{ fontSize: 60, color: '#ff6b6b', mb: 2 }} />
              <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
                Audio-Only Archive
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Record audio streams without video composition
              </Typography>
              {currentArchiveId && (
                <Chip 
                  label="Archive in progress" 
                  size="small" 
                  color="warning" 
                  sx={{ mb: 2 }}
                />
              )}
              <Button
                onClick={() => handleArchiveMode('audio-only')}
                disabled={currentArchiveId !== null}
                variant="contained"
                fullWidth
                size="large"
                sx={{ 
                  bgcolor: '#ff6b6b',
                  '&:hover': { bgcolor: '#ff5252' },
                  py: 1.5,
                  fontSize: '1.1rem'
                }}
              >
                Start Audio Archive
              </Button>
            </CardContent>
          </Card>
          <Card 
            elevation={currentArchiveId ? 1 : 4}
            sx={{ 
              opacity: currentArchiveId ? 0.6 : 1,
              transition: 'all 0.3s ease',
              '&:hover': currentArchiveId ? {} : {
                transform: 'translateY(-4px)',
                boxShadow: 8
              }
            }}
          >
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <Videocam sx={{ fontSize: 60, color: '#45b7d1', mb: 2 }} />
              <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
                Individual Archive
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Separate video files for each participant
              </Typography>
              {currentArchiveId && (
                <Chip 
                  label="Archive in progress" 
                  size="small" 
                  color="warning" 
                  sx={{ mb: 2 }}
                />
              )}
              <Button
                onClick={() => handleArchiveMode('individual')}
                disabled={currentArchiveId !== null}
                variant="contained"
                fullWidth
                size="large"
                sx={{ 
                  bgcolor: '#45b7d1',
                  '&:hover': { bgcolor: '#2196f3' },
                  py: 1.5,
                  fontSize: '1.1rem'
                }}
              >
                Start Individual Archive
              </Button>
            </CardContent>
          </Card>

          <Card 
            elevation={currentArchiveId ? 1 : 4}
            sx={{ 
              opacity: currentArchiveId ? 0.6 : 1,
              transition: 'all 0.3s ease',
              '&:hover': currentArchiveId ? {} : {
                transform: 'translateY(-4px)',
                boxShadow: 8
              }
            }}
          >
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <Movie sx={{ fontSize: 60, color: '#4ecdc4', mb: 2 }} />
              <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
                Composed Archive
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Single video with all participants in one view
              </Typography>
              {currentArchiveId && (
                <Chip 
                  label="Archive in progress" 
                  size="small" 
                  color="warning" 
                  sx={{ mb: 2 }}
                />
              )}
              <Button
                onClick={() => handleArchiveMode('composed')}
                disabled={currentArchiveId !== null}
                variant="contained"
                fullWidth
                size="large"
                sx={{ 
                  bgcolor: '#4ecdc4',
                  '&:hover': { bgcolor: '#26a69a' },
                  py: 1.5,
                  fontSize: '1.1rem'
                }}
              >
                Start Composed Archive
              </Button>
            </CardContent>
          </Card>
        </Box>

        {currentArchiveId && (
          <Alert 
            severity="warning" 
            sx={{ 
              mt: 4, 
              maxWidth: '600px', 
              mx: 'auto',
              '& .MuiAlert-message': {
                width: '100%'
              }
            }}
          >
            <Box sx={{ textAlign: 'center', width: '100%' }}>
              <Typography variant="h6" gutterBottom>
                <RecordVoiceOver sx={{ mr: 1, verticalAlign: 'middle' }} />
                Archive in progress...
              </Typography>
              <Button
                onClick={handleStopArchive}
                variant="contained"
                color="error"
                size="large"
                startIcon={<Stop />}
                sx={{ mt: 1 }}
              >
                Stop Archive
              </Button>
            </Box>
          </Alert>
        )}
      </Box>
    </Container>
  );
};

export default ArchiveManager;
