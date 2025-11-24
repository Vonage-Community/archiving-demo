import { useState, useRef, useCallback, type ReactElement } from 'react';
import {
  Box,
  Typography,
  Container,
} from '@mui/material';
import {
  AudioFile,
  Movie,
  Videocam,
  Palette
} from '@mui/icons-material';
import * as OT from '@vonage/client-sdk-video';
import VideoPublisher from './VideoPublisher';
import ArchiveModeCard from './ArchiveModeCard';
import { useVonageApi } from '../hooks/useVonageApi';
import type { ConnectionState } from '../types';

/**
 * ArchiveManager Component
 * 
 * Main component for managing Vonage Video API archive sessions and Experience Composer renders.
 * Provides a UI for starting and stopping different types of video/audio archives:
 * - Audio-only archives (no video composition)
 * - Composed archives (single video with all participants)
 * - Individual archives (separate video files per participant)
 * - Experience Composer (custom rendered video with interactive elements)
 * 
 * The component handles:
 * - Session creation and token generation
 * - Video publisher initialization and management
 * - Archive lifecycle (start/stop)
 * - Experience Composer lifecycle (start/stop)
 * - Additional publishers for composed/individual modes (blurred video, screen share)
 * 
 * @returns {ReactElement} A container with archive mode selection cards and hidden video publisher
 */
const ArchiveManager = (): ReactElement => {
  const {
    currentSession,
    currentToken,
    currentArchiveId,
    currentArchiveMode,
    currentRenderId,
    createSession,
    generateToken,
    startArchive,
    stopArchive,
    startExperienceComposer,
    stopExperienceComposer,
    videoSession,
    handleConnectionChange
  } = useVonageApi();

  const [connectionState, setConnectionState] = useState<ConnectionState>({
    isConnected: false,
    isPublishing: false
  });
  const [composerUrl, setComposerUrl] = useState<string>('https://neru-6aef4049-archiving-demo-fun-game-dev.use1.runtime.vonage.cloud/');
  const publisherRef = useRef<(() => Promise<void>) | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const isPublishingRef = useRef(false);
  const otSessionRef = useRef<OT.Session | null>(null);

  const handleVideoReady = useCallback((publisher: () => Promise<void>, cleanup: () => void, getSession: () => OT.Session | null) => {
    publisherRef.current = publisher;
    cleanupRef.current = cleanup;
    const session = getSession();
    if (session) {
      otSessionRef.current = session;
    }
  }, []);

  const publishBlurredPublisher = async () => {
    if (!otSessionRef.current) {
      throw new Error('Session not initialized. Call ensureSessionAndPublishing first.');
    }

    const publisherDiv = document.createElement('div');
    publisherDiv.style.display = 'none';
    document.body.appendChild(publisherDiv);

    const publisher = OT.initPublisher(publisherDiv, {
      insertMode: 'append',
      width: '320px',
      height: '240px',
      name: 'Background Blur Publisher',
      publishAudio: false,
      publishVideo: true,
      fitMode: 'cover',
      videoFilter: {
        type: 'backgroundBlur',
        blurStrength: 'high'
      }
    });

    await new Promise<void>((resolve, reject) => {
      otSessionRef.current!.publish(publisher, (publishError) => {
        if (publishError) {
          reject(new Error(`Failed to publish mirrored video: ${publishError.message}`));
        } else {
          resolve();
        }
      });
    });
  };

  const publishScreenShare = async () => {
    if (!otSessionRef.current) {
      throw new Error('Session not initialized. Call ensureSessionAndPublishing first.');
    }

    const publisherDiv = document.createElement('div');
    publisherDiv.style.display = 'none';
    document.body.appendChild(publisherDiv);

    const publisher = OT.initPublisher(publisherDiv, {
      insertMode: 'append',
      width: '1920px',
      height: '1080px',
      name: 'Screen Share Publisher',
      publishAudio: false,
      videoSource: 'screen',
      fitMode: 'contain'
    });

    await new Promise<void>((resolve, reject) => {
      otSessionRef.current!.publish(publisher, (publishError) => {
        if (publishError) {
          reject(new Error(`Failed to publish screen share: ${publishError.message}`));
        } else {
          resolve();
        }
      });
    });
  };

  const ensureSessionAndPublishing = async () => {
    let sessionId = currentSession;
    let token = currentToken;

    // Step 1: Create session if not exists
    if (!sessionId) {
      const newSessionId = await createSession();
      if (!newSessionId) {
        throw new Error('Failed to create session');
      }
      sessionId = newSessionId;
    }

    // Step 2: Generate token if not exists
    if (!token && sessionId) {
      const newToken = await generateToken(sessionId);
      if (!newToken) {
        throw new Error('Failed to generate token');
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
        throw new Error('Video publisher is not ready');
      }

      await publisherRef.current();

      // Wait a moment for the publishing state to update
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (!isPublishingRef.current) {
        throw new Error('Failed to start video publishing. Please check your camera permissions');
      }
    }

    return sessionId;
  };

  const handleArchiveMode = async (mode: 'audio-only' | 'composed' | 'individual') => {
    try {
      const sessionId = await ensureSessionAndPublishing();

      if (mode === 'composed') {
        await publishBlurredPublisher();
        await publishScreenShare();
      }

      if (mode === 'individual') {
        await publishBlurredPublisher();
      }

      await startArchive(mode, sessionId);
    } catch (error) {
      console.error(`Failed to start ${mode} archive:`, error);
      alert(`Failed to start ${mode} archive. ${error instanceof Error ? error.message : 'Please try again.'}`);
    }
  };

  const handleConnectionStateChange = (state: ConnectionState) => {
    setConnectionState(state);
    isPublishingRef.current = state.isPublishing;
    handleConnectionChange(state);
  };

  const handleExperienceComposer = async () => {
    try {
      if (!composerUrl || composerUrl.length < 15) {
        alert('Please enter a valid URL (minimum 15 characters)');
        return;
      }
      const sessionId = await ensureSessionAndPublishing();
      await startExperienceComposer(sessionId, composerUrl);
    } catch (error) {
      console.error('Failed to start Experience Composer:', error);
      alert(`Failed to start Experience Composer. ${error instanceof Error ? error.message : 'Please try again.'}`);
    }
  };

  const handleStop = async () => {
    try {
      // Step 1: Stop the archive or Experience Composer
      if (currentArchiveId) {
        await stopArchive();
      } else if (currentRenderId) {
        await stopExperienceComposer();
      }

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
      console.error('Error stopping:', error);
    }
  };

  return (
    <Container maxWidth="lg">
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
          sx={{ mb: 4, fontWeight: 'bold' }}
        >
          Choose Archive Mode
        </Typography>

        <Box sx={{
          display: 'flex',
          gap: 3,
          justifyContent: 'center',
          flexWrap: 'wrap',
          '& > *': { flex: '1 1 250px', maxWidth: 320 }
        }}>
          <ArchiveModeCard
            icon={<AudioFile sx={{ fontSize: 60 }} />}
            iconColor="#FA7655"
            title="Audio-Only Archive"
            description="Record audio streams without video composition"
            buttonLabel="Start an Audio-Only Archive"
            stopButtonLabel="Stop Audio-Only Archive"
            isActive={currentArchiveMode === 'audio-only'}
            isDisabled={(currentArchiveId !== null && currentArchiveMode !== 'audio-only') || currentRenderId !== null}
            onAction={currentArchiveMode === 'audio-only' ? handleStop : () => handleArchiveMode('audio-only')}
            buttonColor="#FA7655"
          />

          <ArchiveModeCard
            icon={<Videocam sx={{ fontSize: 60 }} />}
            iconColor="#D51F9C"
            title="Composed Archive"
            description="Single video with all participants in one view"
            buttonLabel="Start Composed Archive"
            stopButtonLabel="Stop Composed Archive"
            isActive={currentArchiveMode === 'composed'}
            isDisabled={(currentArchiveId !== null && currentArchiveMode !== 'composed') || currentRenderId !== null}
            onAction={currentArchiveMode === 'composed' ? handleStop : () => handleArchiveMode('composed')}
            buttonColor="#D51F9C"
          />

          <ArchiveModeCard
            icon={<Movie sx={{ fontSize: 60 }} />}
            iconColor="#90929B"
            title="Individual Archive"
            description="Separate video files for each participant"
            buttonLabel="Start Individual Archive"
            stopButtonLabel="Stop Individual Archive"
            isActive={currentArchiveMode === 'individual'}
            isDisabled={(currentArchiveId !== null && currentArchiveMode !== 'individual') || currentRenderId !== null}
            onAction={currentArchiveMode === 'individual' ? handleStop : () => handleArchiveMode('individual')}
            buttonColor="#90929B"
          />

          <ArchiveModeCard
            icon={<Palette sx={{ fontSize: 60 }} />}
            iconColor="#86C7ED"
            title="Experience Composer"
            description="Custom rendered video with interactive elements and branding"
            buttonLabel="Start Experience Composer"
            stopButtonLabel="Stop Experience Composer"
            isActive={currentRenderId !== null}
            isDisabled={currentArchiveId !== null || (currentRenderId === null && (!composerUrl || composerUrl.length < 15))}
            onAction={currentRenderId ? handleStop : handleExperienceComposer}
            buttonColor="#86C7ED"
            showUrlInput
            urlValue={composerUrl}
            onUrlChange={setComposerUrl}
            urlDisabled={currentArchiveId !== null || currentRenderId !== null}
          />
        </Box>
      </Box>
    </Container>
  );
};

export default ArchiveManager;
