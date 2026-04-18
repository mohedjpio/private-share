# SmartShare 🚀

> Cross-platform peer-to-peer data sharing — chat, files, clipboard. No accounts, no cloud.

## Features

- 💬 **Real-time chat** with typing indicator
- 📁 **File transfer** — drag & drop, chunked, progress tracking
- 📋 **Clipboard sync** — instant paste across devices
- 🔳 **QR code** — scan to connect from any device
- 🔐 **Encrypted** — DTLS via WebRTC, ephemeral sessions
- 🌐 **Online + Offline** — WebRTC (internet) or LAN (Wi-Fi/hotspot)

## Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start
```

Open **http://localhost:3000** on two devices (or two browser tabs).

## How to Connect Two Devices

### Same machine (two tabs)
1. Open `http://localhost:3000` in Tab A → click **Create new session**
2. Copy the Room ID → paste into Tab B → click **Join**

### Phone ↔ Laptop (same Wi-Fi)
1. Start server on your laptop: `npm start`
2. Note the **Network IP** printed in the console (e.g. `http://192.168.1.10:3000`)
3. Open that IP on your phone browser
4. On laptop: click **Create new session** — a QR code appears
5. On phone: scan the QR code → auto-connects

### Online (any network)
Deploy the server to any cloud host (Railway, Render, Fly.io).
All signaling is relayed through the server; actual data flows P2P.

## Project Structure

```
smartshare/
├── server/
│   ├── index.js          # Entry point (HTTP + WebSocket)
│   ├── signaling.js      # WebSocket signaling relay
│   ├── session.js        # In-memory room/peer manager
│   ├── discovery.js      # LAN mDNS discovery
│   └── config.js         # Ports, ICE servers, TTL
└── client/
    ├── index.html        # PWA shell
    ├── manifest.json     # PWA manifest
    ├── sw.js             # Service worker
    ├── styles/main.css   # Full UI styles
    └── src/
        ├── app.js        # Bootstrap & wiring
        ├── network/socket.js       # WS signaling client
        ├── webrtc/connection.js    # RTCPeerConnection wrapper
        ├── webrtc/channels.js      # Named data channels
        ├── modules/chat.js         # Chat + typing indicator
        ├── modules/files.js        # Chunked file transfer
        ├── modules/clipboard.js    # Clipboard sync
        ├── modules/qr.js           # QR generation & URL parsing
        └── ui/layout.js            # Tabs, toasts, screens
```

## Architecture

```
Device A                    Server                   Device B
   │                          │                          │
   │──── WS: join room ───────▶│                          │
   │                          │◀──── WS: join room ──────│
   │◀─── peer_joined ─────────│                          │
   │                          │                          │
   │──── WS: SDP offer ───────▶│──── WS: SDP offer ──────▶│
   │◀─── WS: SDP answer ──────│◀─── WS: SDP answer ──────│
   │──── WS: ICE candidate ───▶│──── WS: ICE candidate ──▶│
   │                          │                          │
   │◀═══════ WebRTC DataChannel (P2P, encrypted) ════════│
   │         chat / files / clipboard                    │
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Server port |

## Deployment (Render / Railway / Fly.io)

```bash
# Set environment variable
PORT=8080

# Start command
node server/index.js
```

## Security Notes

- All WebRTC traffic is **DTLS-encrypted** (mandatory in modern browsers)
- Sessions are **ephemeral** — no data is written to disk
- Room IDs are **UUIDs** — unguessable
- The signaling server **never sees** your chat or file data
