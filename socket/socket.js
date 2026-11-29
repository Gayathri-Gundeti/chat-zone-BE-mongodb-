const jwt = require("jsonwebtoken");

const onlineUsers = new Map();

let ioInstance;

function initializeSocket(io) {
  ioInstance = io;

  io.use((socket, next) => {
    try {
      // Read token from URL query
      const token = socket.handshake.query.token; // read token from query params
    // const token = socket.handshake.auth.token;  // frontend sends in auth in postman select socket.io

      if (!token) {
        return next(new Error("Token Required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      socket.user = decoded;

      next();
    } catch (err) {
      next(new Error("Invalid Token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Connected:", socket.user);

    onlineUsers.set(socket.user.id, socket.id);

    console.log(onlineUsers);

    socket.on("disconnect", (reason) => {
      onlineUsers.delete(socket.user.id);
      console.log("Disconnected",reason);
    });
  });
}

function getIO() {
  return ioInstance;
}

module.exports = {
  initializeSocket,
  getIO,
  onlineUsers,
};