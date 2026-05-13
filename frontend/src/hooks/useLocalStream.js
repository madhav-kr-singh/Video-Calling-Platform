import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'

const VIDEO_CONSTRAINTS = {
  width: { ideal: 1280, max: 1920 },
  height: { ideal: 720, max: 1080 },
  frameRate: { ideal: 30, max: 60 },
}

export function useLocalStream() {
  const [stream, setStream] = useState(null)
  const [error, setError] = useState(null)
  const [permissionState, setPermissionState] = useState('prompt') // 'granted'|'denied'|'prompt'
  const streamRef = useRef(null)

  const startStream = useCallback(async (video = true, audio = true) => {
    try {
      const constraints = {
        video: video ? VIDEO_CONSTRAINTS : false,
        audio: audio,
      }
      const s = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = s
      setStream(s)
      setPermissionState('granted')
      setError(null)
      return s
    } catch (err) {
      console.error('getUserMedia error:', err)
      setPermissionState('denied')

      if (err.name === 'NotAllowedError') {
        setError('Camera/mic permission denied. Please allow access and refresh.')
        toast.error('Camera/microphone access denied')
        // Try audio-only fallback
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
          streamRef.current = audioOnly
          setStream(audioOnly)
          toast('📻 Audio-only mode (camera denied)', { icon: '⚠️' })
          return audioOnly
        } catch (_) {}
      } else if (err.name === 'NotFoundError') {
        setError('No camera or microphone found.')
        toast.error('No camera/microphone found')
      } else {
        setError(err.message)
        toast.error('Could not access media devices')
      }
      return null
    }
  }, [])

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
      setStream(null)
    }
  }, [])

  const toggleVideo = useCallback((stream) => {
    if (!stream) return false
    const tracks = stream.getVideoTracks()
    tracks.forEach(t => { t.enabled = !t.enabled })
    return tracks[0]?.enabled ?? false
  }, [])

  const toggleAudio = useCallback((stream) => {
    if (!stream) return false
    const tracks = stream.getAudioTracks()
    tracks.forEach(t => { t.enabled = !t.enabled })
    return tracks[0]?.enabled ?? false
  }, [])

  const startScreenShare = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' },
        audio: true,
      })
      return s
    } catch (err) {
      if (err.name !== 'NotAllowedError') {
        toast.error('Screen share failed: ' + err.message)
      }
      return null
    }
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  return { stream, error, permissionState, startStream, stopStream, toggleVideo, toggleAudio, startScreenShare }
}
