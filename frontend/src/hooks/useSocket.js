import { useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'
import useRoomStore from '../store/roomStore'

const SOCKET_URL = 'http://localhost:3001'

let socket = null

export function useSocket() {
  const { setConnected } = useRoomStore()

  useEffect(() => {
    if (!socket) {
      socket = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        autoConnect: false,
      })

      socket.on('connect', () => {
        console.log('🔌 Socket connected:', socket.id)
        setConnected(true)
      })

      socket.on('disconnect', () => {
        console.log('🔌 Socket disconnected')
        setConnected(false)
      })

      socket.on('connect_error', (err) => {
        console.error('Socket error:', err.message)
      })
    }

    return () => {}
  }, [setConnected])

  const connect = useCallback(() => {
    if (socket && !socket.connected) socket.connect()
  }, [])

  const disconnect = useCallback(() => {
    if (socket?.connected) socket.disconnect()
  }, [])

  const emit = useCallback((event, data) => {
    socket?.emit(event, data)
  }, [])

  const on = useCallback((event, handler) => {
    socket?.on(event, handler)
    return () => socket?.off(event, handler)
  }, [])

  const off = useCallback((event, handler) => {
    socket?.off(event, handler)
  }, [])

  return { socket, connect, disconnect, emit, on, off }
}

export function getSocket() { return socket }
