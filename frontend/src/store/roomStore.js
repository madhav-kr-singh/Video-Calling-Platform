import { create } from 'zustand'

const useRoomStore = create((set, get) => ({
  // Room meta
  roomId: null,
  roomName: '',
  // Local user
  userId: null,
  userName: '',
  avatar: null,
  // Participants: Map<socketId, { userId, userName, avatar, stream, videoEnabled, audioEnabled }>
  participants: new Map(),
  // Streams
  localStream: null,
  screenStream: null,
  // Peer connections: Map<socketId, SimplePeer>
  peers: new Map(),
  // Media state
  videoEnabled: true,
  audioEnabled: true,
  isSharingScreen: false,
  // Recording
  isRecording: false,
  recordingStart: null,
  // Chat
  messages: [],
  // Connection
  isConnected: false,

  setRoom: (roomId, roomName) => set({ roomId, roomName }),
  setUser: (userId, userName, avatar) => set({ userId, userName, avatar }),
  setLocalStream: (stream) => set({ localStream: stream }),
  setScreenStream: (stream) => set({ screenStream: stream, isSharingScreen: !!stream }),
  setVideoEnabled: (v) => set({ videoEnabled: v }),
  setAudioEnabled: (v) => set({ audioEnabled: v }),
  setRecording: (v, ts) => set({ isRecording: v, recordingStart: v ? ts : null }),
  setConnected: (v) => set({ isConnected: v }),

  addParticipant: (socketId, info) =>
    set((state) => {
      const updated = new Map(state.participants)
      updated.set(socketId, { ...info, videoEnabled: true, audioEnabled: true })
      return { participants: updated }
    }),

  removeParticipant: (socketId) =>
    set((state) => {
      const updated = new Map(state.participants)
      updated.delete(socketId)
      return { participants: updated }
    }),

  setParticipantStream: (socketId, stream) =>
    set((state) => {
      const updated = new Map(state.participants)
      const p = updated.get(socketId)
      if (p) updated.set(socketId, { ...p, stream })
      return { participants: updated }
    }),

  setParticipantMedia: (socketId, video, audio) =>
    set((state) => {
      const updated = new Map(state.participants)
      const p = updated.get(socketId)
      if (p) updated.set(socketId, { ...p, videoEnabled: video, audioEnabled: audio })
      return { participants: updated }
    }),

  addPeer: (socketId, peer) =>
    set((state) => {
      const updated = new Map(state.peers)
      updated.set(socketId, peer)
      return { peers: updated }
    }),

  removePeer: (socketId) =>
    set((state) => {
      const updated = new Map(state.peers)
      const peer = updated.get(socketId)
      if (peer) { try { peer.destroy() } catch (_) {} }
      updated.delete(socketId)
      return { peers: updated }
    }),

  addMessage: (msg) =>
    set((state) => ({ messages: [...state.messages, msg] })),

  reset: () =>
    set({
      roomId: null, roomName: '', participants: new Map(), peers: new Map(),
      localStream: null, screenStream: null, isSharingScreen: false,
      isRecording: false, recordingStart: null, messages: [],
      isConnected: false, videoEnabled: true, audioEnabled: true,
    }),
}))

export default useRoomStore
