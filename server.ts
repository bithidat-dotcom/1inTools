import express from 'express';
import path from 'path';
import multer from 'multer';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import os from 'os';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let db: Firestore;

function getDb() {
  if (!db) {
    if (getApps().length === 0) {
      initializeApp();
    }
    db = getFirestore();
  }
  return db;
}

// Configure ffmpeg
if (ffmpegStatic) {
  ffmpeg.setFfmpegPath(ffmpegStatic);
}

const upload = multer({ dest: os.tmpdir() });
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- API ROUTES ---

// Redirect Shortlinks
app.get('/s/:shortCode', async (req, res) => {
  const shortCode = req.params.shortCode;
  try {
    const _db = getDb();
    const doc = await _db.collection('shortlinks').doc(shortCode).get();
    if (doc.exists) {
      const data = doc.data();
      if (data && data.originalUrl) {
        return res.redirect(data.originalUrl);
      }
    }
    return res.status(404).send('Shortlink not found');
  } catch (err) {
    console.error('Error fetching shortlink:', err);
    res.status(500).send('Internal server error');
  }
});

// 1. Video to MP3 Endpoint
app.post('/api/video-to-mp3', upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No video file provided' });
  }

  const inputPath = req.file.path;
  const outputPath = path.join(os.tmpdir(), `${req.file.filename}.mp3`);

  ffmpeg(inputPath)
    .toFormat('mp3')
    .on('end', () => {
      res.download(outputPath, 'extracted_audio.mp3', (err) => {
        // Cleanup temp files after download
        fs.unlink(inputPath, () => {});
        fs.unlink(outputPath, () => {});
      });
    })
    .on('error', (err) => {
      console.error('FFmpeg error:', err);
      res.status(500).json({ error: 'Failed to extract audio' });
      fs.unlink(inputPath, () => {});
    })
    .save(outputPath);
});

// 2. Image to Link (using catbox.moe)
app.post('/api/image-to-link', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided' });
  }

  try {
    const formData = new FormData();
    formData.append('reqtype', 'fileupload');
    formData.append('fileToUpload', fs.createReadStream(req.file.path));

    const response = await axios.post('https://catbox.moe/user/api.php', formData, {
      headers: {
        ...formData.getHeaders(),
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 30000
    });

    if (typeof response.data === 'string' && response.data.trim().startsWith('http')) {
      res.json({ url: response.data.trim() });
    } else {
      console.error('Catbox unexpected response:', response.data);
      res.status(500).json({ error: 'Image hosting failed. Response: ' + String(response.data).substring(0, 50) });
    }
  } catch (error: any) {
    console.error('Image upload detailed error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to host image. Please try a smaller file or another format.' });
  } finally {
    fs.unlink(req.file.path, () => {});
  }
});

// 3. Social Media Downloader Proxy (Enhanced with better error handling)
app.post('/api/social-download', async (req, res) => {
  const { url, format } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'Please provide a valid URL' });
  }

  // Try multiple cobalt instances for reliability
  const instances = [
    'https://api.cobalt.tools/api/json',
    'https://cobalt.tools/api/json',
    'https://cobalt-api.v06.me/api/json'
  ];

  let lastError = null;

  for (const instance of instances) {
    try {
      const response = await axios.post(instance, {
        url: url,
        vQuality: "1080",
        filenamePattern: "pretty",
        isAudioOnly: format === 'mp3',
        isNoTTWatermark: true,
        audioFormat: "mp3"
      }, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        timeout: 25000
      });

      if (response.data.status === 'error') {
        return res.status(400).json({ error: response.data.text || 'The service could not process this link.' });
      }

      if (response.data.status === 'picker') {
        return res.status(400).json({ error: 'This link contains multiple items. Please provide a direct link to a single video.' });
      }

      return res.json(response.data);
    } catch (error: any) {
      console.warn(`Cobalt instance ${instance} failed:`, error.message);
      lastError = error;
      continue; // Try next instance
    }
  }

  console.error('All social download instances failed:', lastError?.message);
  res.status(500).json({ 
    error: 'All video fetching services are currently unavailable. Please try again later or check if the URL is public.' 
  });
});

// 4. Proxy Download to force file save
app.get('/api/proxy-download', async (req, res) => {
  const { url, filename } = req.query;
  if (!url) return res.status(400).send('URL required');

  try {
    const response = await axios({
      method: 'get',
      url: url as string,
      responseType: 'stream',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    res.setHeader('Content-Disposition', `attachment; filename="${filename || 'download.mp4'}"`);
    response.data.pipe(res);
  } catch (err: any) {
    console.error('Proxy Download Error:', err.message);
    res.status(500).send('Failed to proxy download. Try right-clicking the original link.');
  }
});

// 5. Backend Shorten API
app.post('/api/shorten', async (req, res) => {
  const { originalUrl } = req.body;
  if (!originalUrl) return res.status(400).json({ error: 'URL required' });
  
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  try {
    const _db = getDb();
    await _db.collection('shortlinks').doc(code).set({
      originalUrl,
      createdAt: new Date().toISOString()
    });
    
    // Use APP_URL from env or fallback to host header
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.json({ shortUrl: `${baseUrl}/s/${code}` });
  } catch (err) {
    console.error('Shorten error:', err);
    res.status(500).json({ error: 'Shortening failed' });
  }
});


async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
