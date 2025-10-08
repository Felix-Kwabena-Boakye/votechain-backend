import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const express = require('express');
const cors = require('cors');
const app = express();

dotenv.config();

app.use(cors({
  origin: 'https://votechainapi.netlify.app',
  credentials: true // optional, if you're using cookies or sessions
}));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// === File Paths ===
const DATA_DIR = path.join(__dirname, 'data');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const STUDENTS_FILE = path.join(DATA_DIR, 'students.json');
const CANDIDATES_FILE = path.join(DATA_DIR, 'candidates.json');
const VOTES_FILE = path.join(DATA_DIR, 'votes.json');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const DEFAULT_ADMIN_USER = process.env.ADMIN_USER || 'admin';
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASS || 'admin';

// === Ensure Data Files Exist ===
function ensureFile(file, initialContent) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(initialContent, null, 2));
  }
}
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
ensureFile(STUDENTS_FILE, []);
ensureFile(CANDIDATES_FILE, []);
ensureFile(VOTES_FILE, []);
ensureFile(ADMIN_FILE, null);

// === Initialize Admin ===
if (!fs.existsSync(ADMIN_FILE)) {
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(DEFAULT_ADMIN_PASS, salt);
  const admin = {
    username: DEFAULT_ADMIN_USER,
    passwordHash: hash,
    mustChangePassword: false
  };
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admin, null, 2));
}

// === Utility Functions ===
function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// === Multer Setup ===
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (_, file, cb) => cb(null, uuidv4() + path.extname(file.originalname))
});
const upload = multer({ storage });

// === Auth Middleware ===
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    console.error("❌ Token verification failed:", err.message);
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// === Routes ===

// Health Check
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const admin = readJSON(ADMIN_FILE);
  if (username !== admin.username) return res.status(401).json({ error: 'Invalid credentials' });

  const valid = bcrypt.compareSync(password, admin.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ role: 'admin', username }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, mustChangePassword: !!admin.mustChangePassword });
});

// Change Admin Password
app.post('/api/admin/change-password', auth, (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }

  const admin = readJSON(ADMIN_FILE);
  const valid = bcrypt.compareSync(oldPassword, admin.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Old password incorrect' });

  const salt = bcrypt.genSaltSync(10);
  admin.passwordHash = bcrypt.hashSync(newPassword, salt);
  admin.mustChangePassword = false;
  writeJSON(ADMIN_FILE, admin);
  res.json({ success: true });
});

// Add Student
app.post('/api/students', auth, (req, res) => {
  const { indexNumber = '', name = '', phone = '' } = req.body || {};

  const trimmedIndex = indexNumber.trim();
  const trimmedName = name.trim();

  if (!trimmedIndex || !trimmedName) {
    return res.status(400).json({ error: 'indexNumber and name are required' });
  }

  const students = readJSON(STUDENTS_FILE);
  const exists = students.some(s => s.indexNumber.trim() === trimmedIndex);

  if (exists) {
    return res.status(409).json({ error: `Student with ID ${trimmedIndex} already exists` });
  }

  const newStudent = {
    indexNumber: trimmedIndex,
    name: trimmedName,
    phone: phone.trim()
  };

  students.push(newStudent);
  writeJSON(STUDENTS_FILE, students);

  res.json({ success: true, student: newStudent });
});

// Add Candidate
app.post('/api/candidates', auth, upload.single('photo'), (req, res) => {
  const { name, position } = req.body || {};
  const photo = req.file ? `/uploads/${req.file.filename}` : '';
  if (!name || !position) return res.status(400).json({ error: 'name and position required' });

  const candidates = readJSON(CANDIDATES_FILE);
  const id = candidates.length ? Math.max(...candidates.map(c => c.id)) + 1 : 1;
  const candidate = { id, name, position, photo, votes: 0 };
  candidates.push(candidate);
  writeJSON(CANDIDATES_FILE, candidates);
  res.json({ success: true, candidate });
});

// Get All Candidates (Public)
app.get('/api/candidates', (_, res) => {
  const candidates = readJSON(CANDIDATES_FILE);
  res.json(candidates);
});

// Cast Vote
app.post('/api/vote', (req, res) => {
  const { indexNumber, candidateId } = req.body || {};
  if (!indexNumber || !candidateId) return res.status(400).json({ error: 'Missing fields' });

  const students = readJSON(STUDENTS_FILE);
  const student = students.find(s => s.indexNumber === indexNumber);
  if (!student) return res.status(401).json({ error: 'Student not found' });

  const candidates = readJSON(CANDIDATES_FILE);
  const candidate = candidates.find(c => c.id === Number(candidateId));
  if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

  const votes = readJSON(VOTES_FILE);
  const alreadyVoted = votes.find(v => v.indexNumber === indexNumber && v.position === candidate.position);
  if (alreadyVoted) return res.status(409).json({ error: 'Already voted for this position' });

  candidate.votes += 1;
  writeJSON(CANDIDATES_FILE, candidates);

  votes.push({
    indexNumber,
    candidateId,
    position: candidate.position,
    timestamp: new Date().toISOString()
  });
  writeJSON(VOTES_FILE, votes);

  res.json({ success: true });
});

// Get Vote Results (Admin)
app.get('/api/admin/votes-results', auth, (_, res) => {
  const candidates = readJSON(CANDIDATES_FILE);
  const grouped = {};

  for (const c of candidates) {
    if (!grouped[c.position]) grouped[c.position] = [];
    grouped[c.position].push({
      id: c.id,
      name: c.name,
      photo: c.photo,
      position: c.position,
      votes: c.votes
    });
  }

  for (const position in grouped) {
    grouped[position].sort((a, b) => b.votes - a.votes);
  }

  res.json({ results: grouped });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
