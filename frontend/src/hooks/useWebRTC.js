import { useEffect, useRef, useCallback } from 'react'
import SimplePeer from 'simple-peer'
import toast from 'react-hot-toast'
import useRoomStore from '../store/roomStore'
import { getSocket } from './useSocket'

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
]

export function useWebRTC() {
  const {
    localStream, roomId, userId, userName, avatar,
    addParticipant, removeParticipant, setParticipantStream,
    setParticipantMedia, addPeer, removePeer, peers,
  } = useRoomStore()

  const peersRef = useRef(new Map()) // socketId → SimplePeer instance

  // Create a peer connection toward a remote socket
  const createPeer = useCallback((remoteSocketId, initiator, stream) => {
    const peer = new SimplePeer({
      initiator,
      trickle: true,
      stream: stream || undefined,
      config: { iceServers: ICE_SERVERS },
    })

    const socket = getSocket()

    peer.on('signal', (data) => {
      if (initiator) {
        socket?.emit('peer-offer', { to: remoteSocketId, from: socket.id, offer: data })
      } else {
        socket?.emit('peer-answer', { to: remoteSocketId, from: socket.id, answer: data })
      }
    })

    peer.on('stream', (remoteStream) => {
      console.log('📺 Got stream from', remoteSocketId)
      setParticipantStream(remoteSocketId, remoteStream)
    })

    peer.on('error', (err) => {
      console.error('Peer error:', remoteSocketId, err)
      toast.error('Connection issue with a participant')
    })

    peer.on('close', () => {
      console.log('🔌 Peer closed:', remoteSocketId)
      peersRef.current.delete(remoteSocketId)
      removePeer(remoteSocketId)
      removeParticipant(remoteSocketId)
    })

    // Monitor connection quality via getStats
    const statsInterval = setInterval(async () => {
      if (peer.destroyed) { clearInterval(statsInterval); return }
      try {
        const pc = peer._pc
        if (!pc) return
        const stats = await pc.getStats()
        stats.forEach((report) => {
          if (report.type === 'candidate-pair' && report.state === 'succeeded') {
            // Could expose RTT/bandwidth here
          }
        })
      } catch (_) {}
    }, 5000)

    peersRef.current.set(remoteSocketId, peer)
    addPeer(remoteSocketId, peer)
    return peer
  }, [addPeer, removePeer, removeParticipant, setParticipantStream])

  // Replace the stream track on all peer connections (e.g. for screen share)
  const replaceTrack = useCallback((oldTrack, newTrack) => {
    peersRef.current.forEach((peer) => {
      try {
        peer.replaceTrack(oldTrack, newTrack, localStream)
      } catch (err) {
        console.warn('replaceTrack failed:', err)
      }
    })
  }, [localStream])

  // Add a track to all peers (e.g. screen share track)
  const addTrackToPeers = useCallback((track, stream) => {
    peersRef.current.forEach((peer) => {
      try {
        peer.addTrack(track, stream)
      } catch (err) {
        console.warn('addTrack failed:', err)
      }
    })
  }, [])

  // Cleanup all peers
  const destroyAllPeers = useCallback(() => {
    peersRef.current.forEach((peer, id) => {
      try { peer.destroy() } catch (_) {}
    })
    peersRef.current.clear()
  }, [])

  // Socket event handlers - call this after joining a room
  const bindSocketEvents = useCallback(() => {
    const socket = getSocket()
    if (!socket) return

    // Existing participants when we join
    socket.on('existing-participants', (participants) => {
      participants.forEach((p) => {
        addParticipant(p.socketId, p)
        const peer = createPeer(p.socketId, true, localStream)
      })
    })

    // New participant joined
    socket.on('user-joined', ({ userId: uid, userName: uname, avatar: av, socketId }) => {
      addParticipant(socketId, { userId: uid, userName: uname, avatar: av })
      createPeer(socketId, false, localStream)
    })

    // Signaling
    socket.on('peer-offer', ({ from, fromSocketId, offer }) => {
      const peer = peersRef.current.get(fromSocketId || from)
      if (peer) {
        peer.signal(offer)
      }
    })

    socket.on('peer-answer', ({ from, fromSocketId, answer }) => {
      const peer = peersRef.current.get(fromSocketId || from)
      if (peer) {
        peer.signal(answer)
      }
    })

    socket.on('ice-candidate', ({ from, fromSocketId, candidate }) => {
      const peer = peersRef.current.get(fromSocketId || from)
      if (peer) {
        peer.signal(candidate)
      }
    })

    // User left
    socket.on('user-left', ({ socketId }) => {
      peersRef.current.get(socketId)?.destroy()
      peersRef.current.delete(socketId)
      removePeer(socketId)
      removeParticipant(socketId)
    })

    // Media state updates
    socket.on('media-state', ({ socketId, video, audio }) => {
      setParticipantMedia(socketId, video, audio)
    })

    return () => {
      socket.off('existing-participants')
      socket.off('user-joined')
      socket.off('peer-offer')
      socket.off('peer-answer')
      socket.off('ice-candidate')
      socket.off('user-left')
      socket.off('media-state')
      destroyAllPeers()
    }
  }, [addParticipant, createPeer, localStream, removePeer, removeParticipant, setParticipantMedia, destroyAllPeers])

  return { createPeer, replaceTrack, addTrackToPeers, destroyAllPeers, bindSocketEvents }
}
