import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiVideo, FiPlus, FiArrowRight, FiUsers, FiClock, FiShield } from 'react-icons/fi'
import axios from 'axios'
import toast from 'react-hot-toast'
import useRoomStore from '../store/roomStore'

const API = '/api'

export default function Join() {
  const navigate = useNavigate()
  const { setRoom, setUser } = useRoomStore()

  const [tab, setTab] = useState('join') // 'join' | 'create'
  const [name, setName] = useState('')
  const [roomId, setRoomId] = useState('')
  const [roomName, setRoomName] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleJoin(e) {
    e.preventDefault()
    if (!name.trim() || !roomId.trim()) return toast.error('Name and Room ID are required')
    setLoading(true)
    try {
      const uid = `user_${Date.now()}`
      const { data } = await axios.post(`${API}/rooms/${roomId.trim()}/join`, {
        userId: uid,
        userName: name.trim(),
      })
      setUser(data.userId, name.trim(), null)
      setRoom(roomId.trim(), roomId.trim())
      navigate(`/room/${roomId.trim()}`)
    } catch (err) {
      const msg = err.response?.data?.error || 'Room not found'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!name.trim() || !roomName.trim()) return toast.error('Name and room name are required')
    setLoading(true)
    try {
      const uid = `user_${Date.now()}`
      const { data } = await axios.post(`${API}/rooms`, {
        name: roomName.trim(),
        hostName: name.trim(),
        hostId: uid,
      })
      setUser(uid, name.trim(), null)
      setRoom(data.roomId, data.name)
      navigate(`/room/${data.roomId}`)
    } catch (err) {
      toast.error('Could not create room')
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: FiUsers, text: 'Up to 20+ participants', color: 'text-violet-400' },
    { icon: FiVideo, text: 'HD video & screen share', color: 'text-indigo-400' },
    { icon: FiShield, text: 'Self-hosted & private', color: 'text-teal-400' },
    { icon: FiClock, text: 'Session recording', color: 'text-amber-400' },
  ]

  return (
    <div className="min-h-screen bg-[#060610] flex">
      {/* Left hero panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-indigo-900/40 via-[#0d0d1a] to-violet-900/30 p-12 border-r border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
            <FiVideo size={18} className="text-white" />
          </div>
          <span className="text-white font-bold text-xl">StreamSync</span>
        </div>

        <div className="space-y-8">
          <div>
            <h1 className="text-5xl font-extrabold text-white leading-tight mb-4">
              Crystal-clear<br />
              <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                video calls
              </span>
            </h1>
            <p className="text-white/50 text-lg leading-relaxed">
              Self-hosted WebRTC platform for teams who value privacy and control.
              No subscriptions, no data tracking.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {features.map(({ icon: Icon, text, color }) => (
              <div
                key={text}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5"
              >
                <Icon size={18} className={color} />
                <span className="text-white/70 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/20 text-sm">StreamSync WebRTC Platform • Open Source</p>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo mobile */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center">
              <FiVideo size={16} className="text-white" />
            </div>
            <span className="text-white font-bold text-lg">StreamSync</span>
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">Get started</h2>
          <p className="text-white/40 text-sm mb-8">Create a room or join with an ID</p>

          {/* Tab switcher */}
          <div className="flex bg-white/5 border border-white/10 rounded-xl p-1 mb-6">
            {['join', 'create'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 capitalize
                  ${tab === t
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-white/40 hover:text-white/70'}`}
              >
                {t === 'join' ? '🔗 Join Room' : '✨ Create Room'}
              </button>
            ))}
          </div>

          <form onSubmit={tab === 'join' ? handleJoin : handleCreate} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-white/60 text-sm font-medium mb-1.5">Your name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Alex Chen"
                autoFocus
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white
                  placeholder-white/20 outline-none focus:border-indigo-500/60 focus:ring-1
                  focus:ring-indigo-500/30 transition text-sm"
              />
            </div>

            {tab === 'join' ? (
              <div>
                <label className="block text-white/60 text-sm font-medium mb-1.5">Room ID</label>
                <input
                  value={roomId}
                  onChange={e => setRoomId(e.target.value)}
                  placeholder="e.g. abc12345"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white
                    placeholder-white/20 outline-none focus:border-indigo-500/60 focus:ring-1
                    focus:ring-indigo-500/30 transition text-sm font-mono"
                />
              </div>
            ) : (
              <div>
                <label className="block text-white/60 text-sm font-medium mb-1.5">Room name</label>
                <input
                  value={roomName}
                  onChange={e => setRoomName(e.target.value)}
                  placeholder="e.g. Team Standup"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white
                    placeholder-white/20 outline-none focus:border-indigo-500/60 focus:ring-1
                    focus:ring-indigo-500/30 transition text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed
                text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2
                transition-all duration-200 active:scale-95 shadow-lg shadow-indigo-600/30 mt-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                    <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
                  </svg>
                  {tab === 'join' ? 'Joining…' : 'Creating…'}
                </span>
              ) : (
                <>
                  {tab === 'join' ? <><FiArrowRight size={18} /> Join Room</> : <><FiPlus size={18} /> Create Room</>}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => navigate('/history')}
              className="text-white/30 hover:text-white/60 text-sm flex items-center gap-1.5 transition"
            >
              <FiClock size={14} /> Past sessions
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
