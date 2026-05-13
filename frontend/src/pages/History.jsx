import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiVideo, FiClock, FiUsers, FiDownload } from 'react-icons/fi'
import axios from 'axios'
import useRoomStore from '../store/roomStore'

const API = '/api'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

function formatDuration(secs) {
  if (!secs) return '—'
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}m ${s}s`
}

export default function History() {
  const navigate = useNavigate()
  const { setRoom, setUser, userName } = useRoomStore()
  const [sessions, setSessions] = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/sessions`).then(r => {
      setSessions(r.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  async function loadDetail(sessionId) {
    setSelected(sessionId)
    try {
      const { data } = await axios.get(`${API}/sessions/${sessionId}`)
      setDetail(data)
    } catch {
      setDetail(null)
    }
  }

  function rejoinRoom(roomId) {
    if (!userName) {
      navigate(`/?rejoin=${roomId}`)
    } else {
      setRoom(roomId, roomId)
      navigate(`/room/${roomId}`)
    }
  }

  return (
    <div className="min-h-screen bg-[#060610] text-white">
      {/* Header */}
      <div className="bg-[#0d0d1a]/90 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center transition"
        >
          <FiArrowLeft size={18} className="text-white/70" />
        </button>
        <div>
          <h1 className="font-bold text-lg">Session History</h1>
          <p className="text-white/40 text-xs">Past video call sessions</p>
        </div>
      </div>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Session list */}
        <div className="w-80 border-r border-white/5 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center h-40 text-white/30 text-sm">
              Loading sessions…
            </div>
          )}
          {!loading && sessions.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 gap-3 px-6 text-center">
              <FiVideo size={32} className="text-white/20" />
              <p className="text-white/30 text-sm">No past sessions found</p>
              <button
                onClick={() => navigate('/')}
                className="text-indigo-400 hover:text-indigo-300 text-sm transition"
              >
                Start your first call →
              </button>
            </div>
          )}
          {sessions.map(session => (
            <button
              key={session.id}
              onClick={() => loadDetail(session.id)}
              className={`w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/5 transition
                ${selected === session.id ? 'bg-white/5 border-l-2 border-l-indigo-500' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{session.name}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <FiClock size={11} className="text-white/30" />
                    <span className="text-white/30 text-xs">{formatDate(session.created_at)}</span>
                  </div>
                </div>
                <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0
                  ${session.ended_at ? 'bg-white/20' : 'bg-emerald-500'}`}
                />
              </div>
            </button>
          ))}
        </div>

        {/* Detail panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {!selected && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <FiClock size={40} className="text-white/10" />
              <p className="text-white/30">Select a session to see details</p>
            </div>
          )}
          {selected && detail && (
            <div className="max-w-2xl mx-auto space-y-6">
              {/* Session info */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <h2 className="font-bold text-xl mb-4">{detail.session.name}</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-white/40 block mb-0.5">Room ID</span>
                    <span className="font-mono text-indigo-400">{detail.session.id}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block mb-0.5">Started</span>
                    <span>{formatDate(detail.session.created_at)}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block mb-0.5">Ended</span>
                    <span>{detail.session.ended_at ? formatDate(detail.session.ended_at) : (
                      <span className="text-emerald-400">Still active</span>
                    )}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block mb-0.5">Participants</span>
                    <span className="flex items-center gap-1"><FiUsers size={13} /> {detail.participants.length}</span>
                  </div>
                </div>
                <button
                  onClick={() => rejoinRoom(detail.session.id)}
                  className="mt-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
                >
                  <FiVideo size={14} /> Rejoin Room
                </button>
              </div>

              {/* Recordings */}
              {detail.recordings.length > 0 && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" /> Recordings
                  </h3>
                  <div className="space-y-2">
                    {detail.recordings.map(r => (
                      <div key={r.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                        <div>
                          <p className="text-sm font-medium text-white/80">{r.filename || 'Recording'}</p>
                          <p className="text-xs text-white/30">{formatDuration(r.duration)} · {formatDate(r.created_at)}</p>
                        </div>
                        {r.url && (
                          <a
                            href={r.url}
                            download
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white text-xs transition"
                          >
                            <FiDownload size={12} /> Download
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Participants */}
              {detail.participants.length > 0 && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <h3 className="font-semibold mb-3">Participants</h3>
                  <div className="space-y-2">
                    {detail.participants.map(p => (
                      <div key={p.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                        <span className="text-sm text-white/80">{p.user_id}</span>
                        <div className="flex items-center gap-2 text-xs text-white/30">
                          <span>Joined {formatDate(p.joined_at)}</span>
                          {p.left_at && <span>· Left {formatDate(p.left_at)}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
