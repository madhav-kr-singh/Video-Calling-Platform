const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const RECORDINGS_PATH = process.env.RECORDINGS_PATH || './recordings';

// Active recording processes: roomId → { process, startTime, filePath }
const activeRecordings = new Map();

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Start a recording session. 
 * In a real setup this would tap into the media server stream.
 * For MVP we create a placeholder and track the session.
 */
function startRecording(roomId) {
  if (activeRecordings.has(roomId)) {
    return { error: 'Recording already in progress' };
  }

  const dir = path.join(RECORDINGS_PATH, roomId);
  ensureDir(dir);

  const timestamp = Date.now();
  const filename = `${timestamp}.mp4`;
  const filePath = path.join(dir, filename);

  // Store recording state
  activeRecordings.set(roomId, {
    startTime: timestamp,
    filePath,
    filename,
    roomId
  });

  console.log(`🔴 Recording started for room ${roomId}: ${filePath}`);
  return { success: true, filePath, startTime: timestamp };
}

function stopRecording(roomId) {
  const recording = activeRecordings.get(roomId);
  if (!recording) {
    return { error: 'No active recording' };
  }

  const endTime = Date.now();
  const duration = Math.round((endTime - recording.startTime) / 1000);

  activeRecordings.delete(roomId);

  console.log(`⏹️ Recording stopped for room ${roomId}, duration: ${duration}s`);

  return {
    success: true,
    filePath: recording.filePath,
    filename: recording.filename,
    duration,
    url: `/recordings/${roomId}/${recording.filename}`
  };
}

function isRecording(roomId) {
  return activeRecordings.has(roomId);
}

function getRecordingInfo(roomId) {
  return activeRecordings.get(roomId) || null;
}

module.exports = { startRecording, stopRecording, isRecording, getRecordingInfo };
