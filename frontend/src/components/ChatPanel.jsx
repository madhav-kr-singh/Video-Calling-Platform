import { useState, useRef, useEffect } from 'react'
import { FiSend, FiX } from 'react-icons/fi'
import useRoomStore from '../store/roomStore'
import { getSocket } from '../hooks/useSocket'

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatPanel({ onClose }) {
  const { messages, roomId, userId, userName } = useRoomStore()
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function sendMessage(e) {
    e.preventDefault()
    if (!text.trim()) return
    getSocket()?.emit('chat-message', { userId, userName, content: text.trim(), roomId })
    setText('')
  }

  return (
    <div className="w-80 flex flex-col bg-[#111128] border-l border-white/10 h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h3 className="text-white font-semibold">Chat</h3>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 text-white/60 hover:text-white transition"
        >
          <FiX size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-white/30 text-sm mt-8">No messages yet. Say hi! 👋</p>
        )}
        {messages.map((msg) => {
          const isMe = msg.userId === userId
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              {!isMe && (
                <span className="text-xs text-indigo-400 font-medium mb-1">{msg.userName}</span>
              )}
              <div
                className={`max-w-[90%] px-3 py-2 rounded-2xl text-sm
                  ${isMe
                    ? 'bg-indigo-600 text-white rounded-tr-sm'
                    : 'bg-white/10 text-white/90 rounded-tl-sm'}`}
              >
                {msg.content}
              </div>
              <span className="text-[10px] text-white/30 mt-1">{formatTime(msg.timestamp)}</span>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="p-3 border-t border-white/10 flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Message…"
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm
            placeholder-white/30 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 flex items-center justify-center transition"
        >
          <FiSend size={15} className="text-white" />
        </button>
      </form>
    </div>
  )
}
