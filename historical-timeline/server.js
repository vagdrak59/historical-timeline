const express = require("express");
const multer = require("multer");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const SECRET_PASSWORD = process.env.SECRET_PASSWORD || "MYSECRET123";

// Database setup
const db = new sqlite3.Database("./database.db");
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT,
    title TEXT,
    place TEXT,
    description TEXT,
    file TEXT
  )`);
});

// Middleware
app.use(express.json());
app.use(express.static("public"));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Get all events
app.get("/api/events", (req, res) => {
  db.all("SELECT * FROM events ORDER BY date ASC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add new event (with password protection)
app.post("/api/events", upload.single("file"), (req, res) => {
  const { password, date, title, place, description } = req.body;
  if (password !== SECRET_PASSWORD) {
    return res.status(403).json({ error: "Unauthorized" });
  }
  const filePath = req.file ? "/uploads/" + req.file.filename : null;
  db.run(
    "INSERT INTO events (date, title, place, description, file) VALUES (?, ?, ?, ?, ?)",
    [date, title, place, description, filePath],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID });
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
