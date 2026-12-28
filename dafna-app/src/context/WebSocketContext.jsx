import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getAccessToken, getWsUrl } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WebSocketContext = createContext();

export const WebSocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [connected, setConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);
  const subscribersRef = useRef(new Set());
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const pingTimerRef = useRef(null);

  const subscribe = useCallback((handler) => {
    subscribersRef.current.add(handler);
    return () => subscribersRef.current.delete(handler);
  }, []);

  const userId = user?.id;
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setConnected(false);
      return;
    }

    let stopped = false;

    const connect = () => {
      if (stopped) return;
      const token = getAccessToken();
      if (!token) return;

      const ws = new WebSocket(getWsUrl(token));
      wsRef.current = ws;

      ws.onopen = () => {
        if (stopped) return;
        setConnected(true);
        pingTimerRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send('ping');
          }
        }, 25000);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.event === 'pong') return;
          setLastEvent(data);

          if (data.event === 'order_created') {
            showToast(`Новый заказ #${data.order_num} ($${Number(data.total_amount || 0).toFixed(2)})`, 'success');
          } else if (data.event === 'order_status_updated') {
            const src = data.source === 'telegram' ? ' (Telegram)' : '';
            showToast(`Заказ #${data.order_num}: статус изменён на «${data.status}»${src}`, 'info');
          } else if (data.event === 'quick_order_created') {
            showToast(`Заявка «1 клик»: ${data.product_name} (${data.customer_name})`, 'success');
          } else if (data.event === 'b2b_request_created') {
            showToast(`Новая B2B-заявка от ${data.company}`, 'success');
          }

          subscribersRef.current.forEach((fn) => {
            try {
              fn(data);
            } catch {
              // ignore listener error
            }
          });
        } catch {
          // ignore malformed frame
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (pingTimerRef.current) {
          clearInterval(pingTimerRef.current);
          pingTimerRef.current = null;
        }
        if (!stopped) {
          reconnectTimerRef.current = setTimeout(connect, 4000);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();

    return () => {
      stopped = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (pingTimerRef.current) clearInterval(pingTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setConnected(false);
    };
  }, [isAuthenticated, userId, showToast]);

  return (
    <WebSocketContext.Provider value={{ connected, lastEvent, subscribe }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => useContext(WebSocketContext);
