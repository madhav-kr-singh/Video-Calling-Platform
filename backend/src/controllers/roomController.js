const { v4: uuidv4 } = require('uuid');
const { supabase } = require('../config/db');
const { getRoomParticipants } = require('../services/socketService');

const roomController = {
  async createRoom(req, res) {
    try {
      const { name, hostName, hostId } = req.body;
      if (!name) return res.status(400).json({ error: 'Room name is required' });

      const roomId = uuidv4().slice(0, 8);
      const userId = hostId || uuidv4();

      // Upsert user
      if (hostName) {
        const { error: uErr } = await supabase
          .from('users')
          .upsert({ id: userId, name: hostName }, { onConflict: 'id', ignoreDuplicates: true });
        if (uErr) throw uErr;
      }

      // Insert room
      const { error: rErr } = await supabase
        .from('rooms')
        .insert({ id: roomId, name, host_id: userId });
      if (rErr) throw rErr;

      res.status(201).json({ roomId, name, hostId: userId });
    } catch (err) {
      console.error('createRoom error:', err);
      res.status(500).json({ error: err.message });
    }
  },

  async getRoom(req, res) {
    try {
      const { data: room, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', req.params.id)
        .single();
      if (error || !room) return res.status(404).json({ error: 'Room not found' });

      const activeParticipants = getRoomParticipants(req.params.id);
      res.json({ ...room, participants: activeParticipants });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async joinRoom(req, res) {
    try {
      const { userId, userName, avatar } = req.body;
      const roomId = req.params.id;

      const { data: room, error: rErr } = await supabase
        .from('rooms')
        .select('id')
        .eq('id', roomId)
        .single();
      if (rErr || !room) return res.status(404).json({ error: 'Room not found' });

      const uid = userId || uuidv4();

      const { error: uErr } = await supabase
        .from('users')
        .upsert(
          { id: uid, name: userName || 'Guest', avatar_url: avatar || null },
          { onConflict: 'id', ignoreDuplicates: true }
        );
      if (uErr) throw uErr;

      const { error: pErr } = await supabase
        .from('participants')
        .insert({ id: uuidv4(), room_id: roomId, user_id: uid });
      if (pErr) throw pErr;

      res.json({ success: true, userId: uid, roomId });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async leaveRoom(req, res) {
    try {
      const { userId } = req.body;
      const roomId = req.params.id;

      const { error } = await supabase
        .from('participants')
        .update({ left_at: new Date().toISOString() })
        .eq('room_id', roomId)
        .eq('user_id', userId)
        .is('left_at', null);
      if (error) throw error;

      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async listRooms(req, res) {
    try {
      const { data: rooms, error } = await supabase
        .from('rooms')
        .select('*')
        .is('ended_at', null)
        .order('created_at', { ascending: false });
      if (error) throw error;

      res.json(rooms);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = roomController;
