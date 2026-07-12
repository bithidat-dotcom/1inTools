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
import * as admin from 'firebase-admin';

if (admin.apps.length === 0) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault()
  });
}
const db = admin.firestore();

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
    const doc = await db.collection('shortlinks').doc(shortCode).get();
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

// 2. Image to Link (using tmpfiles.org)
app.post('/api/image-to-link', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided' });
  }

  try {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(req.file.path));

    const response = await axios.post('https://tmpfiles.org/api/v1/upload', formData, {
      headers: formData.getHeaders(),
    });

    const data = response.data;
    if (data && data.status === 'success') {
      const url = data.data.url;
      const directUrl = url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
      res.json({ url: directUrl });
    } else {
      res.status(500).json({ error: 'Failed to upload image' });
    }
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  } finally {
    fs.unlink(req.file.path, () => {});
  }
});

// 3. Social Media Downloader Proxy (Enhanced)
app.post('/api/social-download', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'Please provide a valid URL' });
  }

  try {
    const response = await axios.post('https://co.wuk.sh/api/json', {
      url: url,
      vQuality: "1080", // Higher quality
      filenamePattern: "classic",
      isAudioOnly: false,
      isNoTTWatermark: true
    }, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: 15000 // 15s timeout for stability
    });

    if (response.data.status === 'error') {
      return res.status(400).json({ error: response.data.text || 'Service temporarily unavailable' });
    }

    res.json(response.data);
  } catch (error: any) {
    console.error('Download Proxy Error:', error.message);
    res.status(500).json({ error: 'The video could not be fetched. Ensure it is a public link from a supported platform.' });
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
