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

// 3. Social Media Downloader Proxy (using Cobalt API)
app.post('/api/social-download', async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: 'No URL provided' });
  }

  try {
    const response = await axios.post('https://co.wuk.sh/api/json', {
      url: url,
      vQuality: "720",
      filenamePattern: "classic"
    }, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      }
    });

    res.json(response.data);
  } catch (error: any) {
    console.error('Social download error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch download link. Make sure the URL is public.' });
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
