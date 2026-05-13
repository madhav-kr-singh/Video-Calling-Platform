import { useState, useCallback, useRef } from 'react'
import { getSocket } from '../hooks/useSocket'
import useRoomStore from '../store/roomStore'
import useLayoutStore from '../store/layoutStore'

const EMOJI_ROWS = [
  ['👍','👏','❤️','😂','😮','😢','🔥','🎉'],
  ['🚀','💯','👀','🤔','😍','🥳','💪','🙌'],
  ['✨','💡','🎯','⚡','🌟','🏆','🎁','🎊'],
]

function FloatingEmoji({ emoji, id }) {
  return (
    <div
      key={id}
      className="emoji-float fixed bottom-24 pointer-events-none z-50 text-3xl select-none"
      style={{ left: `${20 + Math.random() * 60}%`, filter: 'drop-shadow(0 0 8px rgba(108,99,255,0.8))' }}
    >
      {emoji}
    </div>
  )
}

export default function EmojiPicker() {
  const { roomId, userId, userName } = useRoomStore()
  const { emojiPickerOpen, toggleEmojiPicker, closeEmojiPicker } = useLayoutStore()
  const [floatingEmojis, setFloatingEmojis] = useState([])
  const lastSentRef = useRef(0)

  const sendEmoji = useCallback((emoji) => {
    const now = Date.now()
    if (now - lastSentRef.current < 500) return // debounce 500ms
    lastSentRef.current = now

    const socket = getSocket()
    socket?.emit('emoji-reaction', { userId, userName, emoji, roomId })

    // Local animation
    const id = `${emoji}-${now}`
    setFloatingEmojis(prev => [...prev, { emoji, id }])
    setTimeout(() => setFloatingEmojis(prev => prev.filter(e => e.id !== id)), 2600)

    closeEmojiPicker()
  }, [roomId, userId, userName, closeEmojiPicker])

  return (
    <>
      {/* Floating emoji animations */}
      {floatingEmojis.map(e => <FloatingEmoji key={e.id} {...e} />)}

      {/* Picker popup */}
      {emojiPickerOpen && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-40 animate-[slideUp_0.2s_ease-out]">
          <div className="bg-[#1a1a35] border border-white/10 rounded-2xl p-3 shadow-2xl shadow-black/60 backdrop-blur-xl">
            {EMOJI_ROWS.map((row, ri) => (
              <div key={ri} className="flex gap-1 mb-1 last:mb-0">
                {row.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => sendEmoji(emoji)}
                    className="w-9 h-9 flex items-center justify-center text-xl rounded-xl hover:bg-indigo-600/40
                      hover:scale-125 transition-all duration-150 active:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            ))}
          </div>
          {/* Arrow */}
          <div className="flex justify-center">
            <div className="w-3 h-3 bg-[#1a1a35] border-r border-b border-white/10 rotate-45 -mt-1.5" />
          </div>
        </div>
      )}
    </>
  )
}

// Component to display incoming reactions from other users
export function RemoteEmojiReactions({ reactions }) {
  return (
    <>
      {reactions.map(r => (
        <div
          key={r.id}
          className="emoji-float fixed pointer-events-none z-50 text-3xl select-none"
          style={{
            bottom: '80px',
            left: `${10 + Math.random() * 80}%`,
            filter: 'drop-shadow(0 0 8px rgba(108,99,255,0.8))',
          }}
        >
          {r.emoji}
        </div>
      ))}
    </>
  )
}
