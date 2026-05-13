import { useCallback } from 'react'
import {
  FiMic, FiMicOff, FiVideo, FiVideoOff, FiMonitor, FiCircle,
  FiPhoneOff, FiSmile, FiMessageSquare, FiGrid, FiMaximize2,
  FiSidebar, FiLayout,
} from 'react-icons/fi'
import useRoomStore from '../store/roomStore'
import useLayoutStore from '../store/layoutStore'

export default function Controls({
  onToggleVideo, onToggleAudio, onScreenShare, onLeave,
  onStartRecording, onStopRecording,
}) {
  const {
    videoEnabled, audioEnabled, isSharingScreen,
    isRecording, recordingStart,
  } = useRoomStore()
  const { layout, setLayout, toggleEmojiPicker, toggleChat, chatOpen } = useLayoutStore()

  const elapsedTime = isRecording && recordingStart
    ? Math.floor((Date.now() - recordingStart) / 1000)
    : 0

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const layouts = [
    { key: 'grid', icon: FiGrid, label: 'Grid' },
    { key: 'spotlight', icon: FiMaximize2, label: 'Spotlight' },
    { key: 'sidebar', icon: FiSidebar, label: 'Sidebar' },
    { key: 'gallery', icon: FiLayout, label: 'Gallery' },
  ]

  return (
    <div className="relative flex items-center justify-between px-6 py-4 bg-[#0d0d1a]/95 backdrop-blur-xl border-t border-white/10">
      {/* Left: recording indicator */}
      <div className="flex items-center gap-3 w-48">
        {isRecording && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/30">
            <span className="w-2 h-2 rounded-full bg-red-500 recording-pulse" />
            <span className="text-red-400 text-sm font-mono">{formatTime(elapsedTime)}</span>
          </div>
        )}
      </div>

      {/* Center: main controls */}
      <div className="flex items-center gap-3">
        {/* Audio */}
        <button
          onClick={onToggleAudio}
          title={audioEnabled ? 'Mute' : 'Unmute'}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
            ${audioEnabled
              ? 'bg-white/10 hover:bg-white/20 text-white'
              : 'bg-red-500 hover:bg-red-600 text-white'}`}
        >
          {audioEnabled ? <FiMic size={20} /> : <FiMicOff size={20} />}
        </button>

        {/* Video */}
        <button
          onClick={onToggleVideo}
          title={videoEnabled ? 'Stop video' : 'Start video'}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
            ${videoEnabled
              ? 'bg-white/10 hover:bg-white/20 text-white'
              : 'bg-red-500 hover:bg-red-600 text-white'}`}
        >
          {videoEnabled ? <FiVideo size={20} /> : <FiVideoOff size={20} />}
        </button>

        {/* Screen share */}
        <button
          onClick={onScreenShare}
          title={isSharingScreen ? 'Stop sharing' : 'Share screen'}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
            ${isSharingScreen
              ? 'bg-indigo-500 hover:bg-indigo-600 text-white'
              : 'bg-white/10 hover:bg-white/20 text-white'}`}
        >
          <FiMonitor size={20} />
        </button>

        {/* Emoji */}
        <button
          onClick={toggleEmojiPicker}
          title="React with emoji"
          className="w-12 h-12 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-all duration-200"
        >
          <FiSmile size={20} />
        </button>

        {/* Recording */}
        <button
          onClick={isRecording ? onStopRecording : onStartRecording}
          title={isRecording ? 'Stop recording' : 'Start recording'}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
            ${isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-white/10 hover:bg-white/20 text-white'}`}
        >
          <FiCircle size={isRecording ? 16 : 20} className={isRecording ? 'fill-current' : ''} />
        </button>

        {/* Chat */}
        <button
          onClick={toggleChat}
          title="Chat"
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
            ${chatOpen
              ? 'bg-indigo-500 text-white'
              : 'bg-white/10 hover:bg-white/20 text-white'}`}
        >
          <FiMessageSquare size={20} />
        </button>

        {/* Leave */}
        <button
          onClick={onLeave}
          title="Leave call"
          className="w-12 h-12 rounded-full flex items-center justify-center bg-red-500 hover:bg-red-600 text-white transition-all duration-200 ml-2"
        >
          <FiPhoneOff size={20} />
        </button>
      </div>

      {/* Right: layout picker */}
      <div className="flex items-center gap-1.5 w-48 justify-end">
        {layouts.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setLayout(key)}
            title={label}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200
              ${layout === key
                ? 'bg-indigo-600 text-white'
                : 'bg-white/5 hover:bg-white/15 text-white/50 hover:text-white'}`}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>
    </div>
  )
}
