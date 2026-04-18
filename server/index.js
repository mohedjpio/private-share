// server/index.js — SmartShare server entry point
// Starts the HTTP server (serves the client), WebSocket signaling server,
// and LAN discovery announcer.

const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { setupSignaling } = require('./signaling');
const { startDiscovery, getLanIp } = require('./discovery');
const session = require('./session');
const { PORT, ICE_SERVERS } = require('./config');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the frontend from /client
app.use(express.static(path.join(__dirname, '..', 'client')));

// ── REST endpoints ────────────────────────────────────────────────────────────

// Health check — also useful for LAN peers to verify the server is reachable
app.get('/health', (req, res) => {
  res.json({ status: 'ok', ...session.stats(), timestamp: Date.now() });
});

// Return ICE server config to clients that need it before WS connects
app.get('/api/ice-servers', (req, res) => {
  res.json({ iceServers: ICE_SERVERS });
});

// Create a room pre-emptively (returns a roomId for QR encoding)
app.post('/api/room', (req, res) => {
  const roomId = session.generateRoomId();
  res.json({ roomId });
});

// Return the real LAN IP so the client can build a correct QR URL
// that works when scanned from another device on the same network
app.get('/api/server-info', (req, res) => {
  const ip = getLanIp();
  res.json({ ip, port: PORT, lanUrl: `http://${ip}:${PORT}` });
});

// ── HTTP + WebSocket server ───────────────────────────────────────────────────
const server = http.createServer(app);
setupSignaling(server);

server.listen(PORT, '0.0.0.0', () => {
  const { ip } = startDiscovery(PORT);
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║          SmartShare Server               ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║  Local:   http://localhost:${PORT}           ║`);
  console.log(`║  Network: http://${ip}:${PORT}        ║`);
  console.log('║  Signal:  ws://…/signal                  ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[server] Shutting down...');
  server.close(() => process.exit(0));
});
