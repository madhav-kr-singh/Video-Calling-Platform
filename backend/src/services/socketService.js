// In-memory store for active room state (complements the DB)
const activeRooms = new Map(); // roomId → { participants: Map<socketId, userInfo> }

function getOrCreateRoom(roomId) {
  if (!activeRooms.has(roomId)) {
    activeRooms.set(roomId, { participants: new Map() });
  }
  return activeRooms.get(roomId);
}

function addParticipant(roomId, socketId, userInfo) {
  const room = getOrCreateRoom(roomId);
  room.participants.set(socketId, { ...userInfo, socketId, joinedAt: Date.now() });
}

function removeParticipant(roomId, socketId) {
  const room = activeRooms.get(roomId);
  if (room) {
    room.participants.delete(socketId);
    if (room.participants.size === 0) {
      activeRooms.delete(roomId);
    }
  }
}

function getRoomParticipants(roomId) {
  const room = activeRooms.get(roomId);
  return room ? Array.from(room.participants.values()) : [];
}

function findSocketByUserId(roomId, userId) {
  const room = activeRooms.get(roomId);
  if (!room) return null;
  for (const [socketId, info] of room.participants) {
    if (info.userId === userId) return socketId;
  }
  return null;
}

function setupSocketService(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join a room
    socket.on('join', ({ userId, userName, roomId, avatar }) => {
      socket.join(roomId);
      socket.data.userId = userId;
      socket.data.userName = userName;
      socket.data.roomId = roomId;

      addParticipant(roomId, socket.id, { userId, userName, avatar });

      // Notify existing participants about the new user
      socket.to(roomId).emit('user-joined', {
        userId,
        userName,
        avatar,
        socketId: socket.id
      });

      // Send existing participants list to the new joiner
      const existing = getRoomParticipants(roomId).filter(p => p.socketId !== socket.id);
      socket.emit('existing-participants', existing);

      console.log(`👤 ${userName} joined room ${roomId} (${getRoomParticipants(roomId).length} total)`);
    });

    // WebRTC Signaling
    socket.on('peer-offer', ({ to, from, offer }) => {
      io.to(to).emit('peer-offer', { to, from, offer, fromSocketId: socket.id });
    });

    socket.on('peer-answer', ({ to, from, answer }) => {
      io.to(to).emit('peer-answer', { to, from, answer, fromSocketId: socket.id });
    });

    socket.on('ice-candidate', ({ to, from, candidate }) => {
      io.to(to).emit('ice-candidate', { to, from, candidate, fromSocketId: socket.id });
    });

    // Emoji Reactions
    socket.on('emoji-reaction', ({ userId, userName, emoji, roomId: rId }) => {
      const room = rId || socket.data.roomId;
      // Broadcast to all in room (including sender for animation consistency)
      io.in(room).emit('emoji-reaction', {
        userId,
        userName,
        emoji,
        timestamp: Date.now()
      });
    });

    // Screen Share events
    socket.on('screen-share-start', ({ userId }) => {
      const room = socket.data.roomId;
      socket.to(room).emit('screen-share-start', { userId, socketId: socket.id });
    });

    socket.on('screen-share-stop', ({ userId }) => {
      const room = socket.data.roomId;
      socket.to(room).emit('screen-share-stop', { userId, socketId: socket.id });
    });

    // Media state changes
    socket.on('media-state', ({ userId, video, audio }) => {
      const room = socket.data.roomId;
      socket.to(room).emit('media-state', { userId, video, audio, socketId: socket.id });
    });

    // Chat messages
    socket.on('chat-message', ({ userId, userName, content, roomId: rId }) => {
      const room = rId || socket.data.roomId;
      io.in(room).emit('chat-message', {
        id: `msg_${Date.now()}`,
        userId,
        userName,
        content,
        timestamp: Date.now()
      });
    });

    // Disconnect
    socket.on('disconnect', () => {
      const { userId, userName, roomId } = socket.data;
      if (roomId) {
        removeParticipant(roomId, socket.id);
        socket.to(roomId).emit('user-left', {
          userId,
          userName,
          socketId: socket.id
        });
        console.log(`👋 ${userName || 'Unknown'} left room ${roomId}`);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
}

module.exports = { setupSocketService, activeRooms, getRoomParticipants };
