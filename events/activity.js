const EventEmitter = require("events");
const activityEmitter = new EventEmitter();

activityEmitter.on("user:registered", ({ username, email }) => {
  console.log(`[EVENT] New user registered: ${username} (${email})`);
});

activityEmitter.on("note:created", ({ userId, title }) => {
  console.log(`[EVENT] Note created by ${userId}: ${title}`);
});

activityEmitter.on("chat:message", ({ username, room }) => {
  console.log(`[EVENT] ${username} sent a message in ${room}`);
});

module.exports = activityEmitter;
