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

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const DATA_DIR = path.join(__dirname, 'data');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');
const STUDENTS_FILE = path.join(DATA_DIR, 'students.json');
const CANDIDATES_FILE = path.join(DATA_DIR, 'candidates.json');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const DEFAULT_ADMIN_USER = process.env.ADMIN_USER || 'admin';
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASS || 'admin';

// Ensure data files exist
function ensureFile(file, initialContent) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(initialContent, null, 2));
  }
}
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
ensureFile(STUDENTS_FILE, []);
ensureFile(CANDIDATES_FILE, []);

// Initialize admin store: if not present, create with default (force change on first login)
if (!fs.existsSync(ADMIN_FILE)) {
  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(DEFAULT_ADMIN_PASS, salt);
  const admin = {
    username: DEFAULT_ADMIN_USER,
    passwordHash: hash,
    mustChangePassword: true
  };
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admin, null, 2));
}

function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Multer for images
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, path.join(__dirname, 'uploads')); },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});
const upload = multer({ storage });

// Auth middleware
function auth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ========== ROUTES ==========

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Admin login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const admin = readJSON(ADMIN_FILE);
  if (username !== admin.username) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = bcrypt.compareSync(password, admin.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ role: 'admin', username }, JWT_SECRET, { expiresIn: '2h' });
  return res.json({ token, mustChangePassword: !!admin.mustChangePassword });
});

// Change admin password
app.post('/api/admin/change-password', auth, (req, res) => {
  const { oldPassword, newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  const admin = readJSON(ADMIN_FILE);
  const ok = bcrypt.compareSync(oldPassword, admin.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Old password incorrect' });

  const salt = bcrypt.genSaltSync(10);
  admin.passwordHash = bcrypt.hashSync(newPassword, salt);
  admin.mustChangePassword = false;
  writeJSON(ADMIN_FILE, admin);
  return res.json({ success: true });
});

// Students
app.post('/api/students', auth, (req, res) => {
  const { indexNumber, name, phone } = req.body || {};
  if (!indexNumber || !name) return res.status(400).json({ error: 'indexNumber and name required' });
  const list = readJSON(STUDENTS_FILE);
  if (list.find(s => s.indexNumber === indexNumber)) {
    return res.status(409).json({ error: 'Student already exists' });
  }
  list.push({ indexNumber, name, phone, otp: '123456' }); // dev-mode OTP
  writeJSON(STUDENTS_FILE, list);
  res.json({ success: true });
});

// Candidates
app.post('/api/candidates', auth, upload.single('photo'), (req, res) => {
  const { name, position } = req.body || {};
  const photo = req.file ? `/uploads/${req.file.filename}` : '';
  if (!name || !position) return res.status(400).json({ error: 'name and position required' });
  const list = readJSON(CANDIDATES_FILE);
  const id = list.length ? (Math.max(...list.map(c => c.id)) + 1) : 1;
  const candidate = { id, name, position, photo, votes: 0 };
  list.push(candidate);
  writeJSON(CANDIDATES_FILE, list);
  res.json({ success: true, candidate });
});

// Cast vote (off-chain demo version)
app.post('/api/vote', (req, res) => {
  const { indexNumber, otp, candidateId } = req.body || {};
  if (!indexNumber || !otp || !candidateId) return res.status(400).json({ error: 'Missing fields' });
  const students = readJSON(STUDENTS_FILE);
  const student = students.find(s => s.indexNumber === indexNumber);
  if (!student || student.otp !== otp) return res.status(401).json({ error: 'Invalid OTP' });
  const candidates = readJSON(CANDIDATES_FILE);
  const cand = candidates.find(c => c.id === Number(candidateId));
  if (!cand) return res.status(404).json({ error: 'Candidate not found' });
  cand.votes += 1;
  writeJSON(CANDIDATES_FILE, candidates);
  res.json({ success: true });
});

// Votes results grouped by position
app.get('/api/admin/votes-results', auth, (req, res) => {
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
  for (const k of Object.keys(grouped)) {
    grouped[k].sort((a, b) => b.votes - a.votes);
  }
  res.json({ results: grouped });
});

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Backend running on port', PORT));
