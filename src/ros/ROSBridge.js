// ROSBridge.js
// WebSocket-based ROS2 Bridge abstraction.
// Prepares infrastructure for roslibjs / rosbridge_server connection.
// Currently in placeholder / simulation mode — no real hardware connected.

export class ROSBridge {
  constructor(url) {
    this.url = url || 'ws://localhost:9090'; // Default rosbridge_server WebSocket port
    this.ws = null;
    this.connected = false;
    this.listeners = {};
    this.rosVersion = null;
  }

  /**
   * Connect to ROSBridge WebSocket server.
   * Future: Replace with actual roslibjs connect call.
   */
  connect(onConnect, onError, onClose) {
    console.log(`[ROSBridge] Connecting to ${this.url} ...`);

    // Placeholder: In production, use roslibjs:
    // this.ros = new ROSLIB.Ros({ url: this.url });

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.connected = true;
        console.log('[ROSBridge] Connected to ROS2 bridge.');
        if (onConnect) onConnect();
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          this._handleMessage(msg);
        } catch (e) {
          console.warn('[ROSBridge] Failed to parse message:', e);
        }
      };

      this.ws.onerror = (err) => {
        console.error('[ROSBridge] WebSocket error:', err);
        if (onError) onError(err);
      };

      this.ws.onclose = () => {
        this.connected = false;
        console.log('[ROSBridge] Connection closed.');
        if (onClose) onClose();
      };
    } catch (e) {
      console.warn('[ROSBridge] WebSocket not available (simulation mode):', e.message);
      if (onError) onError(e);
    }
  }

  /**
   * Disconnect from the ROS2 bridge.
   */
  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connected = false;
    console.log('[ROSBridge] Disconnected.');
  }

  /**
   * Publish a ROS2 topic message.
   * @param {string} topic - ROS2 topic name (e.g., /cmd_vel)
   * @param {string} type - ROS2 message type (e.g., geometry_msgs/Twist)
   * @param {object} message - Message payload
   */
  publish(topic, type, message) {
    if (!this.connected || !this.ws) {
      console.warn(`[ROSBridge] Not connected. Cannot publish to ${topic}`);
      return;
    }
    const payload = JSON.stringify({ op: 'publish', topic, type, msg: message });
    this.ws.send(payload);
    console.log(`[ROSBridge] Published to ${topic}:`, message);
  }

  /**
   * Subscribe to a ROS2 topic.
   * @param {string} topic - ROS2 topic name
   * @param {string} type - Message type
   * @param {Function} callback - Handler called with each message
   */
  subscribe(topic, type, callback) {
    this.listeners[topic] = callback;
    if (!this.connected || !this.ws) return;
    const payload = JSON.stringify({ op: 'subscribe', topic, type });
    this.ws.send(payload);
    console.log(`[ROSBridge] Subscribed to ${topic}`);
  }

  /**
   * Unsubscribe from a ROS2 topic.
   */
  unsubscribe(topic) {
    delete this.listeners[topic];
    if (!this.connected || !this.ws) return;
    const payload = JSON.stringify({ op: 'unsubscribe', topic });
    this.ws.send(payload);
  }

  /**
   * Call a ROS2 service.
   * @param {string} service - Service name
   * @param {string} type - Service type
   * @param {object} args - Service request args
   * @param {Function} callback - Response handler
   */
  callService(service, type, args, callback) {
    if (!this.connected || !this.ws) {
      console.warn(`[ROSBridge] Not connected. Cannot call service ${service}`);
      return;
    }
    const id = `service_req_${Date.now()}`;
    const payload = JSON.stringify({ op: 'call_service', id, service, type, args });
    this.ws.send(payload);
    this.listeners[id] = callback;
    console.log(`[ROSBridge] Called service ${service}`);
  }

  _handleMessage(msg) {
    if (msg.topic && this.listeners[msg.topic]) {
      this.listeners[msg.topic](msg.msg);
    } else if (msg.id && this.listeners[msg.id]) {
      this.listeners[msg.id](msg.values);
      delete this.listeners[msg.id];
    }
  }

  /**
   * Check if bridge is connected.
   */
  isConnected() {
    return this.connected;
  }
}

// Singleton export
export const rosBridge = new ROSBridge();
