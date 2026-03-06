const apiConfig = require('./api_config');

let socketTask = null;
let isConnecting = false;
let isOpen = false;
let listeners = [];
let reconnectTimer = null;

function getWsUrl() {
  const base = apiConfig.API_BASE_URL;
  const wsBase = base.replace(/^http:/, 'ws:').replace(/^https:/, 'wss:');
  return `${wsBase}/ws/counts`;
}

function notifyListeners(data) {
  (listeners || []).forEach(fn => {
    try {
      fn(data);
    } catch (e) {
      // ignore
    }
  });
}

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleReconnect() {
  clearReconnectTimer();
  reconnectTimer = setTimeout(() => {
    connect();
  }, 1500);
}

function connect() {
  if (isConnecting || isOpen) return;

  isConnecting = true;
  const url = getWsUrl();

  try {
    socketTask = wx.connectSocket({ url });
  } catch (e) {
    isConnecting = false;
    scheduleReconnect();
    return;
  }

  if (!socketTask) {
    isConnecting = false;
    scheduleReconnect();
    return;
  }

  socketTask.onOpen(() => {
    isConnecting = false;
    isOpen = true;
    clearReconnectTimer();
  });

  socketTask.onMessage(res => {
    if (!res || !res.data) return;
    try {
      const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
      notifyListeners(data);
    } catch (e) {
      // ignore
    }
  });

  socketTask.onClose(() => {
    isConnecting = false;
    isOpen = false;
    socketTask = null;
    scheduleReconnect();
  });

  socketTask.onError(() => {
    isConnecting = false;
    isOpen = false;
    socketTask = null;
    scheduleReconnect();
  });
}

function ensureConnected() {
  if (isOpen || isConnecting) return;
  connect();
}

function addListener(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.push(fn);
  return () => {
    listeners = (listeners || []).filter(x => x !== fn);
  };
}

function close() {
  clearReconnectTimer();
  if (socketTask) {
    try {
      socketTask.close();
    } catch (e) {
      // ignore
    }
  }
  socketTask = null;
  isConnecting = false;
  isOpen = false;
  listeners = [];
}

module.exports = {
  ensureConnected,
  addListener,
  close,
};
