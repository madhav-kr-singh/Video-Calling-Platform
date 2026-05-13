import { useRef, useEffect } from 'react'
import { FiMicOff, FiVideoOff, FiMaximize2 } from 'react-icons/fi'
import useLayoutStore from '../store/layoutStore'

function Avatar({ name, size = 'lg' }) {
  const colors = [
    'bg-violet-600','bg-indigo-600','bg-sky-600','bg-teal-600',
    'bg-emerald-600','bg-amber-600','bg-rose-600','bg-pink-600',
  ]
  const idx = name ? name.charCodeAt(0) % colors.length : 0
  const sizeMap = { sm: 'w-10 h-10 text-sm', lg: 'w-16 h-16 text-xl', xl: 'w-24 h-24 text-3xl' }
  return (
    <div className={`${colors[idx]} ${sizeMap[size]} rounded-full flex items-center justify-center font-bold text-white select-none`}>
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  )
}

export default function VideoTile({ participant, isLocal = false, spotlight = false }) {
  const videoRef = useRef(null)
  const { setSpotlight } = useLayoutStore()

  const { stream, userName, videoEnabled = true, audioEnabled = true } = participant

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  const hasVideo = stream && videoEnabled && stream.getVideoTracks().length > 0

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-[#111128] border border-white/10 flex items-center justify-center group
        ${spotlight ? 'w-full h-full' : 'w-full h-full'}`}
    >
      {/* Video element */}
      {hasVideo ? (
        <video
          ref={videoRef}
          autoPlay
          muted={isLocal}
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center gap-3">
          <Avatar name={userName} size={spotlight ? 'xl' : 'lg'} />
          <span className="text-white/40 text-sm">{videoEnabled ? 'No video' : 'Camera off'}</span>
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />

      {/* Bottom info bar */}
      <div className="absolute bottom-0 left-0 right-0 px-3 py-2 flex items-center justify-between">
        <span className="text-white text-sm font-medium truncate flex items-center gap-1.5">
          {isLocal && <span className="text-xs text-indigo-400 font-semibold">(You)</span>}
          {userName}
        </span>
        <div className="flex items-center gap-1">
          {!audioEnabled && (
            <span className="w-5 h-5 rounded-full bg-red-500/90 flex items-center justify-center">
              <FiMicOff size={10} className="text-white" />
            </span>
          )}
          {!videoEnabled && (
            <span className="w-5 h-5 rounded-full bg-red-500/90 flex items-center justify-center">
              <FiVideoOff size={10} className="text-white" />
            </span>
          )}
        </div>
      </div>

      {/* Spotlight button on hover */}
      {!isLocal && !spotlight && (
        <button
          onClick={() => setSpotlight(participant.socketId)}
          className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/50 backdrop-blur-sm flex items-center justify-center
            opacity-0 group-hover:opacity-100 transition-opacity hover:bg-indigo-600"
        >
          <FiMaximize2 size={13} className="text-white" />
        </button>
      )}

      {/* Local badge */}
      {isLocal && (
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-indigo-600/80 backdrop-blur-sm text-xs text-white font-semibold">
          You
        </div>
      )}
    </div>
  )
}
