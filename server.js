import express from 'express';
import pg from 'pg';
import cors from 'cors';

const { Pool } = pg;

// Set up PostgreSQL connection pool
// Adjust the connection string based on your local Postgres setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:password@localhost:5432/forest_db',
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Set search path so we query the forest_db schema
const setSchema = async (client) => {
  await client.query('SET search_path TO forest_db, public');
};

// ── API ROUTES ────────

// Get all cameras
app.get('/api/cameras', async (req, res) => {
  try {
    const client = await pool.connect();
    await setSchema(client);
    const result = await client.query('SELECT * FROM cameras ORDER BY id ASC');
    client.release();
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get critical alerts
app.get('/api/alerts', async (req, res) => {
  try {
    const client = await pool.connect();
    await setSchema(client);
    const result = await client.query('SELECT * FROM critical_alerts ORDER BY timestamp DESC');
    client.release();
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get detection logs
app.get('/api/logs', async (req, res) => {
  try {
    const client = await pool.connect();
    await setSchema(client);
    const result = await client.query('SELECT * FROM detection_logs ORDER BY timestamp DESC LIMIT 50');
    client.release();
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get species
app.get('/api/species', async (req, res) => {
  try {
    const client = await pool.connect();
    await setSchema(client);
    const result = await client.query('SELECT * FROM species_records ORDER BY name ASC');
    client.release();
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get identity records
app.get('/api/identities', async (req, res) => {
  try {
    const client = await pool.connect();
    await setSchema(client);
    const result = await client.query('SELECT * FROM identity_records ORDER BY status ASC, name ASC');
    client.release();
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save manual capture images from UI
import fs from 'fs';

app.post('/api/capture', (req, res) => {
  const { cameraId, zone, imageBase64, category, severity } = req.body;
  if (!cameraId || !imageBase64) {
    return res.status(400).json({ error: 'Missing parameters' });
  }

  try {
    const base64Data = imageBase64.replace(/^data:image\/jpeg;base64,/, "");
    // Default safe variables if unspecified
    const safeZone = (zone || 'Uncategorized').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeCamId = cameraId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeCat = (category || 'human').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeSev = (severity || 'critical').replace(/[^a-zA-Z0-9_-]/g, '_');
    
    // Generate DD-MM-YYYY
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${now.getFullYear()}`;

    // e.g. public/captures/Zone_A/CAM-001/human/critical/16-04-2026
    const destDir = path.join(process.cwd(), 'public', 'captures', safeZone, safeCamId, safeCat, safeSev, dateStr);

    // ensure dir exists
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }

    const fileName = `${Date.now()}.jpg`;
    const destPath = path.join(destDir, fileName);

    fs.writeFileSync(destPath, base64Data, 'base64');
    res.json({ success: true, file: `/captures/${safeZone}/${safeCamId}/${safeCat}/${safeSev}/${dateStr}/${fileName}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to write capture' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Ensure you have run database/schema.sql and database/seed.sql on your PostgreSQL instance.');
});

// ── IP CAMERA REALTIME FEED (RTSP -> WEBSOCKET) ────────
import Stream from 'node-rtsp-stream';
import path from 'path';

let rtspStream;
try {
  rtspStream = new Stream({
    name: 'real_camera',
    // Using the specific XMeye / Secureye RTSP path structure (Port 34567 device)
    streamUrl: 'rtsp://192.168.1.12:554/user=admin&password=admin&channel=1&stream=0.sdp',
    wsPort: 9999,
    ffmpegOptions: { // options for JS browser compatibility
      '-stats': '',
      '-r': 24,
      '-vf': 'scale=640:360',
      '-b:v': '800k',
      '-an': '' // suppress audio decoding entirely 
    },
    // Dynamically point to local ffmpeg if available in tools dir
    ffmpegPath: path.resolve(process.cwd(), 'tools', 'ffmpeg.exe')
  });
  console.log('RTSP-to-WebSocket relay started on ws://localhost:9999');
} catch (e) {
  console.error("Failed to start RTSP stream proxy:", e.message);
}
