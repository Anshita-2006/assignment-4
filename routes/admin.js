const express = require("express");
const { getDB } = require("../config/db");
const { authenticateToken, allowRoles } = require("../middleware/auth");

const router = express.Router();
router.get("/users", authenticateToken, allowRoles("admin"), async (req, res) => {
  const users = await getDB().collection("users")
    .find({}, { projection: { password: 0 } }).toArray();
  res.json({ count: users.length, users });
});

module.exports = router;
