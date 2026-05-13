import VideoTile from './VideoTile'
import useRoomStore from '../store/roomStore'
import useLayoutStore from '../store/layoutStore'
import { FiArrowLeft } from 'react-icons/fi'

function getGridCols(count) {
  if (count <= 1) return 'grid-cols-1'
  if (count <= 2) return 'grid-cols-2'
  if (count <= 4) return 'grid-cols-2'
  if (count <= 6) return 'grid-cols-3'
  if (count <= 9) return 'grid-cols-3'
  return 'grid-cols-4'
}

function getGridRows(count) {
  if (count <= 2) return 'grid-rows-1'
  if (count <= 4) return 'grid-rows-2'
  if (count <= 9) return 'grid-rows-3'
  return 'grid-rows-4'
}

export default function VideoGrid() {
  const { localStream, userId, userName, participants, videoEnabled, audioEnabled } = useRoomStore()
  const { layout, spotlightId, clearSpotlight } = useLayoutStore()

  const localParticipant = {
    socketId: 'local',
    userId,
    userName,
    stream: localStream,
    videoEnabled,
    audioEnabled,
  }

  const remoteParticipants = Array.from(participants.values())
  const allParticipants = [localParticipant, ...remoteParticipants]
  const total = allParticipants.length

  // ── Spotlight layout ──
  if (layout === 'spotlight' && spotlightId) {
    const main = spotlightId === 'local'
      ? localParticipant
      : participants.get(spotlightId)
    const thumbs = allParticipants.filter(p => p.socketId !== spotlightId)

    return (
      <div className="flex h-full gap-3 p-3">
        {/* Main spotlight */}
        <div className="flex-1 min-w-0">
          <div className="relative w-full h-full">
            <VideoTile
              participant={main}
              isLocal={spotlightId === 'local'}
              spotlight
            />
            <button
              onClick={clearSpotlight}
              className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                bg-black/60 backdrop-blur-sm text-white/80 text-sm hover:bg-indigo-600 hover:text-white transition-all"
            >
              <FiArrowLeft size={13} /> Back to grid
            </button>
          </div>
        </div>
        {/* Thumbnails */}
        <div className="w-44 flex flex-col gap-2 overflow-y-auto">
          {thumbs.map(p => (
            <div key={p.socketId} className="h-28 flex-shrink-0">
              <VideoTile participant={p} isLocal={p.socketId === 'local'} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── Sidebar layout ──
  if (layout === 'sidebar') {
    const [main, ...rest] = allParticipants
    return (
      <div className="flex h-full gap-3 p-3">
        <div className="flex-1 min-w-0">
          <VideoTile participant={main} isLocal={main.socketId === 'local'} spotlight />
        </div>
        <div className="w-44 flex flex-col gap-2 overflow-y-auto">
          {rest.map(p => (
            <div key={p.socketId} className="h-28 flex-shrink-0">
              <VideoTile participant={p} isLocal={p.socketId === 'local'} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── Gallery / Grid layout (default) ──
  const colClass = getGridCols(total)
  const rowClass = getGridRows(total)

  return (
    <div className={`grid ${colClass} ${rowClass} gap-3 p-3 h-full w-full`}>
      {allParticipants.map(p => (
        <VideoTile
          key={p.socketId}
          participant={p}
          isLocal={p.socketId === 'local'}
        />
      ))}
    </div>
  )
}
