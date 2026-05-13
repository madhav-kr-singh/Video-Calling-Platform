const { v4: uuidv4 } = require('uuid');
const { supabase } = require('../config/db');
const { startRecording, stopRecording, isRecording } = require('../services/recordingService');

const recordingController = {
  async start(req, res) {
    const { roomId } = req.params;

    const { data: room, error } = await supabase
      .from('rooms')
      .select('id')
      .eq('id', roomId)
      .single();
    if (error || !room) return res.status(404).json({ error: 'Room not found' });
    if (isRecording(roomId)) return res.status(409).json({ error: 'Recording already in progress' });

    const result = startRecording(roomId);
    if (result.error) return res.status(500).json(result);
    res.json({ success: true, startTime: result.startTime });
  },

  async stop(req, res) {
    const { roomId } = req.params;
    const result = stopRecording(roomId);
    if (result.error) return res.status(400).json(result);

    const { error } = await supabase.from('recordings').insert({
      id: uuidv4(),
      room_id: roomId,
      file_path: result.filePath,
      duration: result.duration,
      url: result.url,
    });
    if (error) return res.status(500).json({ error: error.message });

    res.json({ success: true, url: result.url, duration: result.duration });
  },

  async list(req, res) {
    const { data: recordings, error } = await supabase
      .from('recordings')
      .select('*')
      .eq('room_id', req.params.roomId)
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(recordings);
  },
};

module.exports = recordingController;
