require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');

const app = require('./src/app');
const connectDB = require('./src/config/db');
const initSocket = require('./src/sockets/notificationSocket');

const PORT = process.env.PORT || 5000;

connectDB();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    credentials: true,
  },
});

const userSocketMap = initSocket(io);

// Make io and the socket map available to controllers via req.app.get(...)
app.set('io', io);
app.set('userSocketMap', userSocketMap);

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
