const jwt = require('jsonwebtoken');

// Wires up Socket.io: client connects with their JWT (auth.token),
// server maps userId -> socketId so controllers can push live events.
const initSocket = (io) => {
  const userSocketMap = new Map(); // userId -> socketId

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication error: no token'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Authentication error: invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: user ${socket.userId} (${socket.id})`);
    userSocketMap.set(socket.userId, socket.id);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: user ${socket.userId}`);
      userSocketMap.delete(socket.userId);
    });
  });

  return userSocketMap;
};

module.exports = initSocket;
