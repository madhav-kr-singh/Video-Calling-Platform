import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import axios from 'axios'

import VideoGrid from '../components/VideoGrid'
import Controls from '../components/Controls'
import EmojiPicker, { RemoteEmojiReactions } from '../components/EmojiPicker'
import ChatPanel from '../components/ChatPanel'

import { useSocket } from '../hooks/useSocket'
import { useLocalStream } from '../hooks/useLocalStream'
import { useWebRTC } from '../hooks/useWebRTC'

import useRoomStore from '../store/roomStore'
import useLayoutStore from '../store/layoutStore'

const API = '/api'
let reactionIdCounter = 0

export default function Room() {
  const { id: roomId } = useParams()
  const navigate = useNavigate()

  const {
    userId, userName, roomName,
    setLocalStream, setRoom, setScreenStream, isSharingScreen,
    setVideoEnabled, setAudioEnabled, videoEnabled, audioEnabled,
    setRecording, isRecording, addMessage, reset,
  } = useRoomStore()

  const { chatOpen, toggleChat, emojiPickerOpen, closeEmojiPicker } = useLayoutStore()
  const { connect, emit, on, off, disconnect } = useSocket()
  const { stream, startStream, stopStream, toggleVideo, toggleAudio, startScreenShare } = useLocalStream()
  const { bindSocketEvents, destroyAllPeers, replaceTrack } = useWebRTC()

  const [remoteReactions, setRemoteReactions] = useState([])
  const [participantCount, setParticipantCount] = useState(1)
  const screenStreamRef = useRef(null)

  // ── Init: get media → connect socket → join room ──
  useEffect(() => {
    if (!userId || !userName) {
      navigate('/')
      return
    }

    let cleanup = () => {}

    async function init() {
      // Get local media
      const s = await startStream(true, true)
      if (s) setLocalStream(s)

      // Connect socket
      connect()

      // Small delay to let socket connect
      await new Promise(r => setTimeout(r, 500))

      // Bind WebRTC events
      cleanup = bindSocketEvents() || (() => {})

      // Join the socket room
      emit('join', { userId, userName, roomId, avatar: null })

      // Listen for incoming chat messages
      on('chat-message', (msg) => {
        addMessage(msg)
      })

      // Listen for emoji reactions from others
      on('emoji-reaction', ({ userId: uid, userName: uname, emoji, timestamp }) => {
        if (uid === userId) return // own reaction handled in EmojiPicker
        const id = `reaction-${reactionIdCounter++}`
        setRemoteReactions(prev => [...prev, { id, emoji }])
        setTimeout(() => setRemoteReactions(prev => prev.filter(r => r.id !== id)), 2600)
      })

      setRoom(roomId, roomId)
    }

    init()

    return () => {
      cleanup()
      stopStream()
      screenStreamRef.current?.getTracks().forEach(t => t.stop())
      destroyAllPeers()
      disconnect()
      reset()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync stream to store when it changes
  useEffect(() => {
    if (stream) setLocalStream(stream)
  }, [stream, setLocalStream])

  // ── Control handlers ──
  const handleToggleVideo = useCallback(() => {
    const enabled = toggleVideo(stream)
    setVideoEnabled(enabled)
    emit('media-state', { userId, video: enabled, audio: audioEnabled })
  }, [stream, toggleVideo, setVideoEnabled, emit, userId, audioEnabled])

  const handleToggleAudio = useCallback(() => {
    const enabled = toggleAudio(stream)
    setAudioEnabled(enabled)
    emit('media-state', { userId, video: videoEnabled, audio: enabled })
  }, [stream, toggleAudio, setAudioEnabled, emit, userId, videoEnabled])

  const handleScreenShare = useCallback(async () => {
    if (isSharingScreen) {
      // Stop screen share
      screenStreamRef.current?.getTracks().forEach(t => t.stop())
      screenStreamRef.current = null
      setScreenStream(null)
      emit('screen-share-stop', { userId })
      toast('Screen sharing stopped')
    } else {
      const screenStream = await startScreenShare()
      if (!screenStream) return

      screenStreamRef.current = screenStream
      setScreenStream(screenStream)
      emit('screen-share-start', { userId })
      toast.success('Screen sharing started')

      // Auto-stop when user hits browser's stop button
      screenStream.getVideoTracks()[0].onended = () => {
        screenStreamRef.current = null
        setScreenStream(null)
        emit('screen-share-stop', { userId })
        toast('Screen sharing stopped')
      }
    }
  }, [isSharingScreen, startScreenShare, setScreenStream, emit, userId])

  const handleStartRecording = useCallback(async () => {
    try {
      await axios.post(`${API}/recordings/${roomId}/start`)
      setRecording(true, Date.now())
      toast.success('🔴 Recording started')
    } catch {
      toast.error('Could not start recording')
    }
  }, [roomId, setRecording])

  const handleStopRecording = useCallback(async () => {
    try {
      const { data } = await axios.post(`${API}/recordings/${roomId}/stop`)
      setRecording(false, null)
      toast.success(`⏹ Recording saved (${data.duration}s)`)
    } catch {
      toast.error('Could not stop recording')
    }
  }, [roomId, setRecording])

  const handleLeave = useCallback(() => {
    emit('user-left', { userId })
    navigate('/')
  }, [emit, userId, navigate])

  return (
    <div className="flex flex-col h-screen bg-[#060610] overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-2.5 bg-[#0d0d1a]/90 backdrop-blur-xl border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">S</span>
          </div>
          <div>
            <span className="text-white font-semibold text-sm">{roomName || roomId}</span>
            <span className="ml-2 text-white/30 text-xs">#{roomId}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-white/60 text-xs">{participantCount} participant{participantCount !== 1 ? 's' : ''}</span>
          </div>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(roomId)
              toast.success('Room ID copied!')
            }}
            className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-white/50
              hover:text-white hover:bg-white/10 text-xs transition"
          >
            Copy ID
          </button>
        </div>
      </div>

      {/* Main area: grid + chat */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Video grid */}
        <div className="flex-1 overflow-hidden">
          <VideoGrid />
        </div>

        {/* Chat panel */}
        {chatOpen && (
          <ChatPanel onClose={toggleChat} />
        )}

        {/* Emoji picker (absolute within main area) */}
        {emojiPickerOpen && (
          <div className="absolute inset-0 z-30" onClick={closeEmojiPicker}>
            <div onClick={e => e.stopPropagation()}>
              <EmojiPicker />
            </div>
          </div>
        )}
      </div>

      {/* Remote emoji reactions */}
      <RemoteEmojiReactions reactions={remoteReactions} />

      {/* Emoji picker floating (relative to controls) */}
      <div className="relative flex-shrink-0">
        {emojiPickerOpen && <EmojiPicker />}
        <Controls
          onToggleVideo={handleToggleVideo}
          onToggleAudio={handleToggleAudio}
          onScreenShare={handleScreenShare}
          onLeave={handleLeave}
          onStartRecording={handleStartRecording}
          onStopRecording={handleStopRecording}
        />
      </div>
    </div>
  )
}
