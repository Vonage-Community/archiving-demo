import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Video, ArchiveOutputMode, ExperienceComposerResolution } from '@vonage/video';
import { Auth } from '@vonage/auth';

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Vonage Video client
// You'll need to set these environment variables

const credentials = new Auth({
  applicationId: process.env.VONAGE_APP_ID || 'your_api_key',
  privateKey: process.env.VONAGE_PRIVATE_KEY || 'your_api_secret'
});

const video = new Video(credentials);

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/api', (req, res) => {
  res.json({ message: 'Hello from the backend!' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Vonage Video API Routes

// Create a new session
app.post('/api/sessions', async (req, res) => {
  try {
    const session = await video.createSession();
    res.json({ 
      sessionId: session.sessionId,
      success: true
    });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ 
      error: 'Failed to create session',
      success: false
    });
  }
});

// Generate token for a session
app.post('/api/sessions/:sessionId/tokens', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { role = 'publisher', data = '', expireTime } = req.body;
    
    const tokenOptions: any = { role };
    if (data) tokenOptions.data = data;
    if (expireTime) tokenOptions.expireTime = expireTime;
    
    const token = await video.generateClientToken(sessionId, tokenOptions);
    res.json({ 
      token,
      success: true
    });
  } catch (error) {
    console.error('Error generating token:', error);
    res.status(500).json({ 
      error: 'Failed to generate token',
      success: false
    });
  }
});

// List archives
app.get('/api/archives', async (req, res) => {
  try {
    const { offset = 0, count = 50, sessionId } = req.query;
    
    const options: any = {
      offset: parseInt(offset as string),
      count: parseInt(count as string)
    };
    
    if (sessionId) {
      options.sessionId = sessionId as string;
    }
    
    const archives = await video.searchArchives(options);
    res.json({
      archives: archives.items,
      totalCount: archives.count,
      success: true
    });
  } catch (error) {
    console.error('Error listing archives:', error);
    res.status(500).json({ 
      error: 'Failed to list archives',
      success: false
    });
  }
});

// Start archive - Audio only
app.post('/api/archives/start/audio-only', async (req, res) => {
  try {
    const { sessionId, name = 'Audio Only Archive' } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({
        error: 'sessionId is required',
        success: false
      });
    }
    
    const archive = await video.startArchive(sessionId, {
      name,
      hasAudio: true,
      hasVideo: false,
      outputMode: ArchiveOutputMode.COMPOSED
    });
    
    res.json({
      archiveId: archive.id,
      archive,
      success: true
    });
  } catch (error) {
    console.error('Error starting audio-only archive:', error);
    res.status(500).json({ 
      error: 'Failed to start audio-only archive',
      success: false
    });
  }
});

// Start archive - Composed
app.post('/api/archives/start/composed', async (req, res) => {
  try {
    const { sessionId, name = 'Composed Archive', layout, resolution = '1280x720' } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({
        error: 'sessionId is required',
        success: false
      });
    }
    
    const archiveOptions: any = {
      name,
      hasAudio: true,
      hasVideo: true,
      outputMode: ArchiveOutputMode.COMPOSED,
      resolution
    };
    
    if (layout) {
      archiveOptions.layout = layout;
    }
    
    const archive = await video.startArchive(sessionId, archiveOptions);
    
    res.json({
      archiveId: archive.id,
      archive,
      success: true
    });
  } catch (error) {
    console.error('Error starting composed archive:', error);
    res.status(500).json({ 
      error: 'Failed to start composed archive',
      success: false
    });
  }
});

// Start archive - Individual
app.post('/api/archives/start/individual', async (req, res) => {
  try {
    const { sessionId, name = 'Individual Archive' } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({
        error: 'sessionId is required',
        success: false
      });
    }
    
    const archive = await video.startArchive(sessionId, {
      name,
      hasAudio: true,
      hasVideo: true,
      outputMode: ArchiveOutputMode.INDIVIDUAL
    });
    
    res.json({
      archiveId: archive.id,
      archive,
      success: true
    });
  } catch (error) {
    console.error('Error starting individual archive:', error);
    res.status(500).json({ 
      error: 'Failed to start individual archive',
      success: false
    });
  }
});

// Stop archive
app.post('/api/archives/:archiveId/stop', async (req, res) => {
  try {
    const { archiveId } = req.params;
    
    const archive = await video.stopArchive(archiveId);
    
    res.json({
      archiveId: archive.id,
      archive,
      success: true
    });
  } catch (error) {
    console.error('Error stopping archive:', error);
    res.status(500).json({ 
      error: 'Failed to stop archive',
      success: false
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


// Start Experience Composer
app.post('/api/composer/start', async (req, res) => {
  try {
    const { sessionId, url, name = 'Experience Composer Render' } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({
        error: 'sessionId is required',
        success: false
      }); 
    }

    if (!url) {
      return res.status(400).json({
        error: 'url is required - must be a web application that renders Vonage Video session',
        success: false
      });
    }

    const token = await video.generateClientToken(sessionId, {
      role: 'moderator'
    });
    
    const render = await video.startExperienceComposerRender(sessionId, token, {
      url,
      maxDuration: 1800, // 30 minutes max
      resolution: ExperienceComposerResolution.HD_LANDSCAPE
    });

    res.json({
      render,
      success: true
    });

  } catch (error) {
    console.error('Error starting Experience Composer:', error);
    res.status(500).json({ 
      error: 'Failed to start Experience Composer',
      success: false
    });
  }
});

// Stop Experience Composer
app.post('/api/composer/:renderId/stop', async (req, res) => {
  try {
    const { renderId } = req.params;
    
    const render = await video.stopExperienceComposerRender(renderId);
    
    res.json({
      render,
      success: true
    });
  } catch (error) {
    console.error('Error stopping Experience Composer:', error);
    res.status(500).json({ 
      error: 'Failed to stop Experience Composer',
      success: false
    });
  }
});
