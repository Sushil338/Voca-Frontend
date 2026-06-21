import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { useAuth } from '../context/AuthContext';

let stompClient = null;
let connected = false;

export function connectWebSocket(onMessageReceived, onTicketUpdate) {
  const { token } = useAuth();
  
  if (connected || !token) {
    return;
  }

  const socket = new SockJS('http://localhost:8080/ws');
  stompClient = Stomp.over(socket);

  const headers = {
    'Authorization': `Bearer ${token}`
  };

  stompClient.connect(headers, (frame) => {
    connected = true;
    console.log('Connected to WebSocket');

    // Subscribe to notifications
    stompClient.subscribe('/user/topic/notifications', (message) => {
      if (onMessageReceived) {
        onMessageReceived(JSON.parse(message.body));
      }
    });

    // Subscribe to ticket updates
    stompClient.subscribe('/user/topic/tickets', (message) => {
      if (onTicketUpdate) {
        onTicketUpdate(JSON.parse(message.body));
      }
    });

    // Subscribe to broadcast ticket updates
    stompClient.subscribe('/topic/tickets/broadcast', (message) => {
      if (onTicketUpdate) {
        onTicketUpdate(JSON.parse(message.body));
      }
    });
  }, (error) => {
    console.error('WebSocket connection error:', error);
    connected = false;
    // Attempt to reconnect after 5 seconds
    setTimeout(() => connectWebSocket(onMessageReceived, onTicketUpdate), 5000);
  });
}

export function disconnectWebSocket() {
  if (stompClient && connected) {
    stompClient.disconnect(() => {
      connected = false;
      console.log('Disconnected from WebSocket');
    });
  }
}

export function isWebSocketConnected() {
  return connected;
}
