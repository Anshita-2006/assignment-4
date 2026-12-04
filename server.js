require("dotenv").config();
const http = require("http");
const express = require("express");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const { ObjectId } = require("mongodb");
const { connectDB } = require("./config/db");
const authRoutes = require("./routes/auth");
const noteRoutes = require("./routes/notes");
const adminRoutes = require("./routes/admin");
const activityEmitter = require("./events/activity");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.json());
app.get("/", (req, res) => res.json({ message: "Secure Connect API is running" }));
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/admin", adminRoutes);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Authentication token required"));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = { id: payload.userId };
    next();
  } catch {
    next(new Error("Invalid or expired token"));
  }
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("joinRoom", (roomName = "general") => {
    const room = String(roomName).trim().slice(0, 40) || "general";
    socket.join(room);
    socket.emit("joinedRoom", { room, message: `Joined ${room}` });
  });

  socket.on("chatMessage", async (data = {}) => {
    const message = String(data.message || "").trim();
    const room = String(data.room || "general").trim().slice(0, 40);
    if (!message || message.length > 1000) {
      return socket.emit("chatError", { message: "Message must contain 1–1000 characters" });
    }

    const chatMessage = {
      userId: new ObjectId(socket.user.id),
      username: String(data.username || "User").slice(0, 40),
      room: room || "general",
      message,
      sentAt: new Date()
    };
    io.to(chatMessage.room).emit("newMessage", chatMessage);
    activityEmitter.emit("chat:message", { username: chatMessage.username, room: chatMessage.room });
  });

  socket.on("disconnect", () => console.log(`Socket disconnected: ${socket.id}`));
});

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => server.listen(PORT, () => console.log(`Server listening at http://localhost:${PORT}`)))
  .catch((error) => {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  });
