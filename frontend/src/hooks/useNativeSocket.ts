import { useEffect, useRef, useState, useCallback } from 'react'
import { getWsTicket } from '../api/communications'
import { useAuthStore } from '../store/authStore'

export interface WebSocketEvent<T = any> {
  type: string
  payload: T
}

export function useNativeSocket() {
  const { token, isAuthenticated } = useAuthStore()
  const socketRef = useRef<WebSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const listenersRef = useRef<Map<string, Set<(payload: any) => void>>>(new Map())

  const connect = useCallback(async () => {
    if (!isAuthenticated() || socketRef.current?.readyState === WebSocket.OPEN) {
      return
    }

    try {
      const { ticket } = await getWsTicket()

      // Prefer an explicit WS origin, then derive it from an absolute API base,
      // otherwise use same-origin (Vite dev proxy / nginx both forward /ws).
      const explicitWs = import.meta.env.VITE_WS_URL as string | undefined
      const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined

      let wsOrigin: string
      if (explicitWs) {
        wsOrigin = explicitWs.replace(/\/$/, '')
      } else if (apiBase && /^https?:\/\//i.test(apiBase)) {
        const url = new URL(apiBase)
        const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
        wsOrigin = `${protocol}//${url.host}`
      } else {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        wsOrigin = `${protocol}//${window.location.host}`
      }

      const ws = new WebSocket(`${wsOrigin}/ws/connect?ticket=${encodeURIComponent(ticket)}`)

      ws.onopen = () => {
        setConnected(true)
      }

      ws.onmessage = (event) => {
        try {
          const data: WebSocketEvent = JSON.parse(event.data)
          if (data.type && listenersRef.current.has(data.type)) {
            listenersRef.current.get(data.type)?.forEach((cb) => cb(data.payload))
          }
          if (listenersRef.current.has('*')) {
            listenersRef.current.get('*')?.forEach((cb) => cb(data))
          }
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e)
        }
      }

      ws.onclose = () => {
        setConnected(false)
        socketRef.current = null
      }

      ws.onerror = (err) => {
        console.error('WebSocket connection error:', err)
        ws.close()
      }

      socketRef.current = ws
    } catch (err) {
      console.error('Failed to obtain WebSocket ticket or initiate handshake:', err)
    }
    // token is tracked so the callback identity changes on login/logout, forcing a reconnect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, isAuthenticated])

  useEffect(() => {
    if (isAuthenticated()) {
      connect()
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.close()
        socketRef.current = null
      }
    }
  }, [connect, isAuthenticated])

  const addListener = useCallback((eventType: string, callback: (payload: any) => void) => {
    if (!listenersRef.current.has(eventType)) {
      listenersRef.current.set(eventType, new Set())
    }
    listenersRef.current.get(eventType)?.add(callback)

    return () => {
      listenersRef.current.get(eventType)?.delete(callback)
    }
  }, [])

  const sendMessage = useCallback((conversationId: string, text: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          action: 'CMD_SEND_MESSAGE',
          conversationId,
          text,
        })
      )
    } else {
      console.warn('Cannot send message, WebSocket is not open')
    }
  }, [])

  const markRead = useCallback((conversationId: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          action: 'CMD_MARK_READ',
          conversationId,
        })
      )
    }
  }, [])

  const sendCommand = useCallback((action: string, payload: any = {}) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          action,
          ...payload,
        })
      )
    }
  }, [])

  return {
    connected,
    sendMessage,
    markRead,
    sendCommand,
    addListener,
    reconnect: connect,
  }
}
