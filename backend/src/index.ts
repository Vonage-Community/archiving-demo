import { config } from 'dotenv';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import axios from 'axios';
import AdmZip from 'adm-zip';
import { Video, ArchiveOutputMode, ExperienceComposerResolution } from '@vonage/video';
import { Auth } from '@vonage/auth';
import { getRandomFact } from './randomFacts';

config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = parseInt(process.env.VCR_PORT || process.env.PORT || '3345', 10);

const privateKey = process.env.VONAGE_PRIVATE_KEY 
  ? process.env.VONAGE_PRIVATE_KEY.replace(/\\n/g, '\n')
  : 'your_api_secret';


const credentials = new Auth({
  applicationId: process.env.VONAGE_APP_ID || 'your_api_key',
  privateKey
});

const video = new Video(credentials);

app.use(cors());
app.use(express.json());

const frontendPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendPath));

const extractedPath = path.join(__dirname, '../extracted');
if (!fs.existsSync(extractedPath)) {
  fs.mkdirSync(extractedPath, { recursive: true });
}
app.use('/extracted', express.static(extractedPath));

const renderArchiveMap = new Map<string, string>();

app.get('/_/health', (req, res) => {
  res.sendStatus(200);
});

app.get('/', (req, res) => {
  res.json({ message: 'Hello from the backend!' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.post('/sessions', async (req, res) => {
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

app.post('/sessions/:sessionId/tokens', async (req, res) => {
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

app.get('/archives', async (req, res) => {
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

app.post('/archives/start/audio-only', async (req, res) => {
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

app.post('/archives/start/composed', async (req, res) => {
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

app.post('/archives/start/individual', async (req, res) => {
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

app.post('/archives/:archiveId/stop', async (req, res) => {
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

// Catch-all route to serve frontend for client-side routing
// Using a regex pattern for Express 5 compatibility
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Listen on 0.0.0.0 for containerized environments like VCR
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});


app.post('/composer/start', async (req, res) => {
  try {
    const { sessionId, url } = req.body;
    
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

    const randomFact = getRandomFact();

    const archive = await video.startArchive(sessionId, {
      name: `${randomFact} - Experience Composer Archive`,
      hasAudio: true,
      hasVideo: true,
      outputMode: ArchiveOutputMode.COMPOSED
    });


    renderArchiveMap.set(render.id, archive.id);

    res.json({
      render,
      archive,
      archiveId: archive.id,
      success: true
    });

  } catch (error: any) {
    console.error('Error starting Experience Composer:', error);
    res.status(500).json({ 
      error: `Failed to start Experience Composer: ${error.message || error}`,
      success: false
    });
  }
});

app.post('/composer/:renderId/stop', async (req, res) => {
  try {
    const { renderId } = req.params;
    
    const archiveId = renderArchiveMap.get(renderId);
    
    const render = await video.stopExperienceComposerRender(renderId);

    let archive = null;
    if (archiveId) {
      try {
        archive = await video.stopArchive(archiveId);
        renderArchiveMap.delete(renderId);
      } catch (archiveError) {
        console.error('Error stopping associated archive:', archiveError);
      }
    }

    res.json({
      render,
      archive,
      success: true
    });
  } catch (error: any) {
    if (error.response?.status === 404) {
      renderArchiveMap.delete(req.params.renderId);
      return res.status(404).json({ 
        error: 'Experience Composer render not found. It may have already been stopped or expired.',
        success: false
      });
    }
    
    res.status(500).json({ 
      error: `Failed to stop Experience Composer: ${error.message || error}`,
      success: false
    });
  }
});

app.post('/archives/extract', async (req, res) => {
  try {
    const { url, archiveId } = req.body;
    
    if (!url) {
      return res.status(400).json({
        error: 'Archive URL is required',
        success: false
      });
    }

    console.log('Downloading archive from:', url);
    const response = await axios({
      method: 'GET',
      url,
      responseType: 'arraybuffer'
    });

    const archiveFolderName = archiveId || `archive_${Date.now()}`;
    const archiveFolder = path.join(extractedPath, archiveFolderName);
    
    if (fs.existsSync(archiveFolder)) {
      fs.rmSync(archiveFolder, { recursive: true });
    }
    fs.mkdirSync(archiveFolder, { recursive: true });

    const zip = new AdmZip(Buffer.from(response.data));
    zip.extractAllTo(archiveFolder, true);

    const findWebmFiles = (dir: string): string[] => {
      const files: string[] = [];
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          files.push(...findWebmFiles(fullPath));
        } else if (item.toLowerCase().endsWith('.webm')) {
          const relativePath = path.relative(extractedPath, fullPath);
          console.warn()
          files.push(relativePath.replace(/\\/g, '/'));
        }
      }
      
      return files;
    };

    const webmFiles = findWebmFiles(archiveFolder);

    if (webmFiles.length === 0) {
      return res.status(404).json({
        error: 'No .webm files found in archive',
        success: false
      });
    }

    const fileUrls = webmFiles.map(file => ({
      filename: path.basename(file),
      url: `/extracted/${file}`
    }));

    res.json({
      success: true,
      files: fileUrls,
      count: fileUrls.length
    });

  } catch (error: any) {
    console.error('Error extracting archive:', error);
    res.status(500).json({ 
      error: `Failed to extract archive: ${error.message || error}`,
      success: false
    });
  }
});
