// for connecting to mongodb atlas
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const result = require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const connectDB = require("./config/database");

const http = require("http");
const { Server } = require("socket.io"); //npm install socket.io



const server = http.createServer(app);

const io = new Server(server, {
//    path: "/chat-socket",
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});
const { initializeSocket } = require("./socket/socket");

initializeSocket(io);

// we can also use express server instead of node js server method of http.createServer
// 1. Start the Express server normally and save the instance it returns
// const expressServer = app.listen(process.env.PORT, () => {
//     console.log(`Server Running on port ${process.env.PORT}`);
// });

// 2. Pass that Express server instance directly into Socket.IO
// const io = new Server(expressServer, {
//    path: "/chat-socket",
//     cors: {
//         origin: "*",
//         methods: ["GET", "POST"]
//     }
// });

// 3. Initialize your socket logic
// initializeSocket(io);

const userAuthRoute = require("./routes/userAuthRoute");
const chatRoute = require("./routes/chatRoute");


app.use("/user",userAuthRoute);
app.use("/chat",chatRoute);

// app.listen(process.env.PORT, () => {
//   console.log(`Server running on port ${process.env.PORT}`);
// });
// server.listen(process.env.PORT, "0.0.0.0",() => {
//     console.log("Server Running");
// });

// MongoDB connects before the server starts:
const startServer = async () => {
    await connectDB();

    server.listen(process.env.PORT, "0.0.0.0", () => {
        console.log("Server Running");
    });
};

startServer();