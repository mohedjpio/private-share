// server/config.js — central configuration
module.exports = {
  PORT: process.env.PORT || 3000,
  WS_PATH: '/signal',

  // Public STUN servers (no setup needed)
  ICE_SERVERS: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],

  // Session settings
  SESSION_TTL_MS: 30 * 60 * 1000,   // 30 min idle timeout
  MAX_PEERS_PER_ROOM: 2,             // 1-to-1 only for now

  // Ping / keepalive
  HEARTBEAT_INTERVAL_MS: 25000,
};
