// src/network/socket.js — WebSocket signaling client
// Handles connection to the server, message routing, and reconnection.

window.SignalingSocket = (() => {
  let ws = null;
  let handlers = {};
  let reconnectTimer = null;
  let reconnectDelay = 1000;
  let _url = null;
  let _onOpen = null;

  function connect(url, onOpen) {
    _url = url;
    _onOpen = onOpen;
    _connect();
  }

  function _connect() {
    ws = new WebSocket(_url);

    ws.onopen = () => {
      console.log('[socket] Connected to signaling server');
      reconnectDelay = 1000;
      if (_onOpen) _onOpen();
    };

    ws.onmessage = (e) => {
      let msg;
      try { msg = JSON.parse(e.data); } catch { return; }
      const handler = handlers[msg.type];
      if (handler) handler(msg);
      else console.warn('[socket] Unhandled message type:', msg.type);
    };

    ws.onclose = () => {
      console.log('[socket] Disconnected — reconnecting in', reconnectDelay, 'ms');
      reconnectTimer = setTimeout(() => {
        reconnectDelay = Math.min(reconnectDelay * 1.5, 10000);
        _connect();
      }, reconnectDelay);
    };

    ws.onerror = (err) => {
      console.error('[socket] Error:', err);
    };
  }

  function send(payload) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  function on(type, fn) { handlers[type] = fn; }

  function disconnect() {
    clearTimeout(reconnectTimer);
    if (ws) { ws.onclose = null; ws.close(); ws = null; }
  }

  return { connect, send, on, disconnect };
})();
