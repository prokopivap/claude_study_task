const WebSocket = require('ws');

let wss;

function initWebSocket(server) {
  wss = new WebSocket.Server({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        if (data.type === 'subscribe' && data.channel === 'budget-alerts') {
          ws.subscribedToAlerts = true;
        }
      } catch (e) {
        // ignore invalid JSON
      }
    });
  });

  console.log('WebSocket server initialized at /ws');
}

function broadcastBudgetAlert(userId, alertPayload) {
  if (!wss) return;
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client.subscribedToAlerts) {
      client.send(JSON.stringify(alertPayload));
    }
  });
}

module.exports = { initWebSocket, broadcastBudgetAlert };
