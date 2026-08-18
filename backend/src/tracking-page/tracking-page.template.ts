export function renderTrackingPage(publicToken: string): string {
  const encodedToken = JSON.stringify(publicToken);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>Cargo Transfer Tracking</title>
    <link
      rel="stylesheet"
      href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      integrity="sha256-p4NxAoJBhIINfQDRL8WBwCw5i+4xyqD9TtI3NwF2WZ4="
      crossorigin=""
    />
    <style>
      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        background: #f9fafb;
        color: #111827;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      .leaflet-container {
        overflow: hidden;
        position: relative;
        touch-action: pan-x pan-y;
      }

      .leaflet-pane,
      .leaflet-tile,
      .leaflet-marker-icon,
      .leaflet-marker-shadow,
      .leaflet-tile-container,
      .leaflet-pane > svg,
      .leaflet-pane > canvas,
      .leaflet-zoom-box,
      .leaflet-image-layer,
      .leaflet-layer {
        position: absolute;
        left: 0;
        top: 0;
      }

      .leaflet-tile,
      .leaflet-marker-icon,
      .leaflet-marker-shadow {
        user-select: none;
        -webkit-user-drag: none;
      }

      .leaflet-tile {
        border: 0;
        filter: inherit;
        visibility: hidden;
      }

      .leaflet-tile-loaded {
        visibility: inherit;
      }

      .leaflet-map-pane,
      .leaflet-tile-pane,
      .leaflet-overlay-pane,
      .leaflet-shadow-pane,
      .leaflet-marker-pane,
      .leaflet-tooltip-pane,
      .leaflet-popup-pane {
        position: absolute;
        left: 0;
        top: 0;
      }

      .leaflet-map-pane {
        z-index: 400;
      }

      .leaflet-tile-pane {
        z-index: 200;
      }

      .leaflet-overlay-pane {
        z-index: 400;
      }

      .leaflet-shadow-pane {
        z-index: 500;
      }

      .leaflet-marker-pane {
        z-index: 600;
      }

      .leaflet-tooltip-pane {
        z-index: 650;
      }

      .leaflet-popup-pane {
        z-index: 700;
      }

      .leaflet-control {
        position: relative;
        z-index: 800;
        pointer-events: auto;
      }

      .leaflet-top,
      .leaflet-bottom {
        position: absolute;
        z-index: 1000;
        pointer-events: none;
      }

      .leaflet-top {
        top: 0;
      }

      .leaflet-right {
        right: 0;
      }

      .leaflet-bottom {
        bottom: 0;
      }

      .leaflet-left {
        left: 0;
      }

      .leaflet-control-zoom {
        border: 1px solid rgba(0, 0, 0, 0.2);
        border-radius: 4px;
        margin: 10px;
        overflow: hidden;
      }

      .leaflet-control-zoom a {
        background: #ffffff;
        color: #111827;
        display: block;
        font: bold 22px/30px Arial, sans-serif;
        height: 30px;
        text-align: center;
        text-decoration: none;
        width: 30px;
      }

      .leaflet-control-attribution {
        background: rgba(255, 255, 255, 0.85);
        font-size: 11px;
        margin: 0;
        padding: 2px 5px;
      }

      .shell {
        min-height: 100vh;
        display: grid;
        grid-template-rows: 1fr auto;
      }

      #map {
        min-height: 58vh;
        width: 100%;
      }

      .panel {
        background: #ffffff;
        border-top: 1px solid #e5e7eb;
        padding: 16px;
        display: grid;
        gap: 14px;
      }

      .top {
        align-items: center;
        display: flex;
        gap: 12px;
        justify-content: space-between;
      }

      h1 {
        font-size: 22px;
        line-height: 1.2;
        margin: 0;
      }

      .badge {
        background: #d1fae5;
        border-radius: 8px;
        color: #065f46;
        flex: 0 0 auto;
        font-size: 12px;
        font-weight: 800;
        padding: 7px 10px;
        text-transform: uppercase;
      }

      .badge.completed,
      .badge.expired,
      .badge.cancelled {
        background: #e5e7eb;
        color: #374151;
      }

      .metrics {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .metric {
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 12px;
      }

      .label {
        color: #6b7280;
        display: block;
        font-size: 12px;
        font-weight: 800;
        margin-bottom: 5px;
        text-transform: uppercase;
      }

      .value {
        font-size: 18px;
        font-weight: 800;
      }

      .address,
      .message {
        color: #4b5563;
        font-size: 14px;
        line-height: 1.45;
      }

      .message.error {
        background: #fee2e2;
        border: 1px solid #fca5a5;
        border-radius: 8px;
        color: #991b1b;
        padding: 10px;
      }

      .chat-button {
        background: #0f766e;
        border: 0;
        border-radius: 8px;
        color: #ffffff;
        cursor: pointer;
        font-size: 16px;
        font-weight: 800;
        min-height: 50px;
        padding: 12px 16px;
        width: 100%;
      }

      .chat-sheet {
        background: #ffffff;
        border-top: 1px solid #e5e7eb;
        bottom: 0;
        box-shadow: 0 -12px 34px rgba(15, 23, 42, 0.18);
        display: none;
        left: 0;
        max-height: 78vh;
        position: fixed;
        right: 0;
        z-index: 2000;
      }

      .chat-sheet.open {
        display: grid;
        grid-template-rows: auto 1fr auto;
      }

      .chat-header {
        align-items: center;
        border-bottom: 1px solid #e5e7eb;
        display: flex;
        gap: 10px;
        justify-content: space-between;
        padding: 12px 14px;
      }

      .chat-title {
        font-size: 18px;
        font-weight: 800;
      }

      .chat-status {
        color: #6b7280;
        display: block;
        font-size: 12px;
        font-weight: 700;
        margin-top: 2px;
      }

      .chat-close {
        background: #e5e7eb;
        border: 0;
        border-radius: 8px;
        color: #111827;
        cursor: pointer;
        font-size: 14px;
        font-weight: 800;
        padding: 9px 12px;
      }

      .chat-messages {
        display: grid;
        gap: 8px;
        overflow-y: auto;
        padding: 12px;
      }

      .chat-empty,
      .chat-typing {
        color: #6b7280;
        font-size: 14px;
        text-align: center;
      }

      .chat-typing {
        color: #0f766e;
        font-weight: 700;
      }

      .chat-row {
        display: flex;
      }

      .chat-row.client {
        justify-content: flex-end;
      }

      .chat-row.driver {
        justify-content: flex-start;
      }

      .chat-bubble {
        border-radius: 8px;
        max-width: 82%;
        padding: 9px 10px;
      }

      .chat-row.client .chat-bubble {
        background: #0f766e;
        color: #ffffff;
      }

      .chat-row.driver .chat-bubble {
        background: #e5e7eb;
        color: #111827;
      }

      .chat-text {
        font-size: 15px;
        line-height: 1.35;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .chat-time {
        display: block;
        font-size: 11px;
        margin-top: 5px;
        opacity: 0.72;
      }

      .chat-composer {
        align-items: flex-end;
        border-top: 1px solid #e5e7eb;
        display: flex;
        gap: 8px;
        padding: 10px;
      }

      .chat-input {
        border: 1px solid #d1d5db;
        border-radius: 8px;
        flex: 1;
        font: inherit;
        min-height: 44px;
        padding: 10px;
        resize: none;
      }

      .chat-send {
        background: #0f766e;
        border: 0;
        border-radius: 8px;
        color: #ffffff;
        cursor: pointer;
        font-size: 15px;
        font-weight: 800;
        min-height: 44px;
        padding: 0 14px;
      }

      .chat-send:disabled,
      .chat-input:disabled {
        opacity: 0.55;
      }

      @media (min-width: 760px) {
        .shell {
          grid-template-columns: 1fr 380px;
          grid-template-rows: 1fr;
        }

        #map {
          min-height: 100vh;
        }

        .panel {
          border-left: 1px solid #e5e7eb;
          border-top: 0;
          align-content: start;
          padding: 22px;
        }

        .metrics {
          grid-template-columns: 1fr;
        }

        .chat-sheet {
          border-left: 1px solid #e5e7eb;
          border-top: 0;
          bottom: 0;
          left: auto;
          max-height: none;
          top: 0;
          width: 380px;
        }
      }
    </style>
  </head>
  <body>
    <main class="shell">
      <div id="map"></div>
      <section class="panel">
        <div class="top">
          <h1 id="eta">Loading trip</h1>
          <span id="status" class="badge">loading</span>
        </div>
        <div class="metrics">
          <div class="metric">
            <span class="label">Distance</span>
            <span id="distance" class="value">--</span>
          </div>
          <div class="metric">
            <span class="label">Last update</span>
            <span id="updatedAt" class="value">--</span>
          </div>
        </div>
        <div id="address" class="address"></div>
        <div id="message" class="message">Waiting for driver location...</div>
        <button id="openChat" class="chat-button" type="button">Chat with driver</button>
      </section>
      <aside id="chatSheet" class="chat-sheet" aria-label="Trip chat">
        <div class="chat-header">
          <div>
            <div class="chat-title">Chat with driver</div>
            <span id="chatStatus" class="chat-status">offline</span>
          </div>
          <button id="closeChat" class="chat-close" type="button">Close</button>
        </div>
        <div id="chatMessages" class="chat-messages">
          <div class="chat-empty">No messages yet.</div>
        </div>
        <div class="chat-composer">
          <textarea id="chatInput" class="chat-input" maxlength="1000" rows="1" placeholder="Message driver"></textarea>
          <button id="chatSend" class="chat-send" type="button">Send</button>
        </div>
      </aside>
    </main>

    <script
      src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
      integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo="
      crossorigin=""
    ></script>
    <script src="/socket.io/socket.io.js"></script>
    <script>
      const publicToken = ${encodedToken};
      const state = {
        map: null,
        meetingMarker: null,
        driverMarker: null,
        line: null,
        trip: null,
        socket: null,
        chatOpen: false,
        chatJoined: false,
        chatMessages: [],
        chatTypingTimer: null
      };

      function initMap() {
        state.map = L.map('map', {
          zoomControl: true
        }).setView([52.2297, 21.0122], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap'
        }).addTo(state.map);
      }

      function formatEta(value) {
        if (value === null || value === undefined) return 'ETA unavailable';
        const rounded = Math.max(1, Math.round(value));
        return rounded === 1 ? 'Arriving in 1 min' : 'Arriving in ' + rounded + ' min';
      }

      function formatDistance(value) {
        if (value === null || value === undefined) return 'Distance unavailable';
        if (value < 1000) return Math.round(value) + ' m';
        return (value / 1000).toFixed(1) + ' km';
      }

      function formatUpdatedAt(value) {
        if (!value) return '--';
        return new Date(value).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
      }

      function updatePanel(trip) {
        document.getElementById('eta').textContent = formatEta(trip.etaMinutes);
        document.getElementById('distance').textContent = formatDistance(trip.distanceMeters);
        document.getElementById('updatedAt').textContent = formatUpdatedAt(trip.updatedAt);

        const status = document.getElementById('status');
        status.textContent = trip.status;
        status.className = 'badge ' + trip.status;

        document.getElementById('address').textContent = trip.meetingAddress
          ? 'Meeting point: ' + trip.meetingAddress
          : 'Meeting point selected on map';

        const message = document.getElementById('message');
        message.className = 'message';
        if (trip.status === 'completed') {
          message.textContent = 'Trip completed.';
        } else if (trip.status === 'cancelled') {
          message.textContent = 'Trip cancelled.';
        } else if (trip.status === 'expired') {
          message.textContent = 'Tracking link expired.';
        } else if (trip.driverLat === null || trip.driverLng === null) {
          message.textContent = 'Waiting for driver location...';
        } else {
          message.textContent = 'Driver location is updating live.';
        }
      }

      function updateMap(trip) {
        const meetingLatLng = [trip.meetingLat, trip.meetingLng];

        if (!state.meetingMarker) {
          state.meetingMarker = L.marker(meetingLatLng).addTo(state.map).bindPopup('Meeting point');
        } else {
          state.meetingMarker.setLatLng(meetingLatLng);
        }

        if (trip.driverLat !== null && trip.driverLng !== null) {
          const driverLatLng = [trip.driverLat, trip.driverLng];

          if (!state.driverMarker) {
            state.driverMarker = L.marker(driverLatLng).addTo(state.map).bindPopup('Driver');
          } else {
            state.driverMarker.setLatLng(driverLatLng);
          }

          if (!state.line) {
            state.line = L.polyline([driverLatLng, meetingLatLng], {
              color: '#111827',
              weight: 3
            }).addTo(state.map);
          } else {
            state.line.setLatLngs([driverLatLng, meetingLatLng]);
          }

          state.map.fitBounds(L.latLngBounds([driverLatLng, meetingLatLng]).pad(0.25));
          return;
        }

        state.map.setView(meetingLatLng, 14);
      }

      function applyTrip(trip) {
        state.trip = {
          ...state.trip,
          ...trip
        };
        updatePanel(state.trip);
        updateMap(state.trip);
        updateChatClosedState();
      }

      function renderChatMessages() {
        const container = document.getElementById('chatMessages');
        container.innerHTML = '';

        if (state.chatMessages.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'chat-empty';
          empty.textContent = 'No messages yet.';
          container.appendChild(empty);
          return;
        }

        for (const message of state.chatMessages) {
          const row = document.createElement('div');
          row.className = 'chat-row ' + message.senderType;

          const bubble = document.createElement('div');
          bubble.className = 'chat-bubble';

          const text = document.createElement('div');
          text.className = 'chat-text';
          text.textContent = message.text;

          const time = document.createElement('span');
          time.className = 'chat-time';
          time.textContent = new Date(message.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          }) + (message.senderType === 'client' ? (message.readByDriver ? ' · read' : ' · sent') : '');

          bubble.appendChild(text);
          bubble.appendChild(time);
          row.appendChild(bubble);
          container.appendChild(row);
        }

        container.scrollTop = container.scrollHeight;
      }

      function appendChatMessage(message) {
        if (state.chatMessages.some((item) => item.id === message.id)) return;
        state.chatMessages.push(message);
        renderChatMessages();

        if (state.chatOpen && message.senderType === 'driver' && state.socket) {
          state.socket.emit('chat:mark_read_as_client', { publicToken });
        }
      }

      async function loadChatHistory() {
        const response = await fetch('/public/trips/' + encodeURIComponent(publicToken) + '/messages?limit=50');
        if (!response.ok) return;
        const data = await response.json();
        state.chatMessages = data.messages || [];
        renderChatMessages();
      }

      function openChat() {
        state.chatOpen = true;
        document.getElementById('chatSheet').classList.add('open');
        loadChatHistory();
        if (state.socket) {
          state.socket.emit('chat:join_as_client', { publicToken });
          state.socket.emit('chat:mark_read_as_client', { publicToken });
        }
        updateChatClosedState();
        setTimeout(() => document.getElementById('chatInput').focus(), 50);
      }

      function closeChat() {
        state.chatOpen = false;
        document.getElementById('chatSheet').classList.remove('open');
      }

      function updateChatClosedState() {
        const input = document.getElementById('chatInput');
        const send = document.getElementById('chatSend');
        const isClosed = state.trip && state.trip.status !== 'active';
        input.disabled = Boolean(isClosed);
        send.disabled = Boolean(isClosed);
        input.placeholder = isClosed ? 'Chat is closed' : 'Message driver';
      }

      function sendChatMessage() {
        const input = document.getElementById('chatInput');
        const text = input.value.trim();
        if (!text || text.length > 1000 || !state.socket || (state.trip && state.trip.status !== 'active')) return;
        state.socket.emit('chat:send_client_message', {
          publicToken,
          text
        });
        state.socket.emit('chat:typing', {
          publicToken,
          senderType: 'client',
          isTyping: false
        });
        input.value = '';
      }

      function handleChatTyping() {
        if (!state.socket) return;
        state.socket.emit('chat:typing', {
          publicToken,
          senderType: 'client',
          isTyping: true
        });
        if (state.chatTypingTimer) clearTimeout(state.chatTypingTimer);
        state.chatTypingTimer = setTimeout(() => {
          state.socket.emit('chat:typing', {
            publicToken,
            senderType: 'client',
            isTyping: false
          });
        }, 900);
      }

      function showDriverTyping(isTyping) {
        const container = document.getElementById('chatMessages');
        let indicator = document.getElementById('driverTyping');
        if (isTyping && !indicator) {
          indicator = document.createElement('div');
          indicator.id = 'driverTyping';
          indicator.className = 'chat-typing';
          indicator.textContent = 'Driver is typing...';
          container.appendChild(indicator);
          container.scrollTop = container.scrollHeight;
        } else if (!isTyping && indicator) {
          indicator.remove();
        }
      }

      async function loadTrip() {
        const response = await fetch('/public/trips/' + encodeURIComponent(publicToken));
        if (!response.ok) {
          const message = document.getElementById('message');
          message.className = 'message error';
          message.textContent = 'Trip was not found or is no longer available.';
          document.getElementById('status').textContent = 'error';
          return;
        }

        applyTrip(await response.json());
      }

      function connectSocket() {
        const socket = io(window.location.origin, {
          transports: ['websocket', 'polling']
        });
        state.socket = socket;

        socket.on('connect', () => {
          document.getElementById('chatStatus').textContent = 'connected';
          socket.emit('trip:join', { publicToken });
          socket.emit('chat:join_as_client', { publicToken });
        });

        socket.on('disconnect', () => {
          document.getElementById('chatStatus').textContent = 'offline';
        });
        socket.io.on('reconnect_attempt', () => {
          document.getElementById('chatStatus').textContent = 'reconnecting';
        });
        socket.on('trip:snapshot', applyTrip);
        socket.on('trip:location_updated', applyTrip);
        socket.on('trip:completed', applyTrip);
        socket.on('trip:cancelled', applyTrip);
        socket.on('trip:expired', applyTrip);
        socket.on('chat:joined', () => {
          state.chatJoined = true;
        });
        socket.on('chat:snapshot', (data) => {
          if (data && Array.isArray(data.messages)) {
            state.chatMessages = data.messages;
            renderChatMessages();
          }
        });
        socket.on('chat:new_message', appendChatMessage);
        socket.on('chat:read_updated', (read) => {
          state.chatMessages = state.chatMessages.map((message) =>
            message.tripId === read.tripId
              ? {
                  ...message,
                  readByClient: read.readByClient,
                  readByDriver: read.readByDriver
                }
              : message
          );
          renderChatMessages();
        });
        socket.on('chat:typing', (typing) => {
          if (typing.senderType === 'driver') {
            showDriverTyping(typing.isTyping);
          }
        });
        socket.on('chat:error', (error) => {
          document.getElementById('chatStatus').textContent = error.message || 'chat error';
        });

        socket.on('connect_error', () => {
          const message = document.getElementById('message');
          if (state.trip && state.trip.status === 'active') {
            message.className = 'message error';
            message.textContent = 'Live connection lost. Retrying...';
          }
        });
      }

      initMap();
      document.getElementById('openChat').addEventListener('click', openChat);
      document.getElementById('closeChat').addEventListener('click', closeChat);
      document.getElementById('chatSend').addEventListener('click', sendChatMessage);
      document.getElementById('chatInput').addEventListener('input', handleChatTyping);
      document.getElementById('chatInput').addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          sendChatMessage();
        }
      });
      loadTrip().then(connectSocket).catch(() => {
        const message = document.getElementById('message');
        message.className = 'message error';
        message.textContent = 'Could not load tracking page.';
      });
    </script>
  </body>
</html>`;
}
