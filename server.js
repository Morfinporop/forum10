import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));
app.use(express.static(path.join(__dirname, 'dist')));

// Data file path
const DATA_FILE = path.join(__dirname, 'forum_data.json');
const ONLINE_FILE = path.join(__dirname, 'online_users.json');

// Owner SteamIDs
const OWNER_STEAM_IDS = ['76561199556222968', '76561198850783312'];

// Initialize data
function initData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({
      categories: [],
      channels: [],
      posts: [],
      users: {},
      roles: [
        { id: 'owner', name: 'Владелец', color: '#f59e0b', icon: 'ph:crown-fill', permissions: ['all'], priority: 100 },
        { id: 'admin', name: 'Администратор', color: '#ef4444', icon: 'ph:shield-star-fill', permissions: ['manage_categories', 'manage_posts', 'manage_users', 'manage_roles'], priority: 80 },
        { id: 'moderator', name: 'Модератор', color: '#3b82f6', icon: 'ph:shield-check-fill', permissions: ['manage_posts', 'set_labels'], priority: 60 },
        { id: 'user', name: 'Игрок', color: '#22c55e', icon: 'ph:user-fill', permissions: ['create_posts', 'reply'], priority: 20 },
        { id: 'guest', name: 'Гость', color: '#6b7280', icon: 'ph:user-fill', permissions: [], priority: 0 }
      ],
      labels: [
        { id: '1', name: 'Одобрено', color: '#22c55e', icon: 'ph:check-circle-fill' },
        { id: '2', name: 'Отклонено', color: '#ef4444', icon: 'ph:x-circle-fill' },
        { id: '3', name: 'На рассмотрении', color: '#f59e0b', icon: 'ph:clock-fill' },
        { id: '4', name: 'Важно', color: '#8b5cf6', icon: 'ph:star-fill' }
      ],
      notifications: {}
    }, null, 2));
  }
  if (!fs.existsSync(ONLINE_FILE)) {
    fs.writeFileSync(ONLINE_FILE, JSON.stringify({}, null, 2));
  }
}

initData();

// Read data
function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    initData();
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  }
}

// Write data
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Read online users
function readOnline() {
  try {
    return JSON.parse(fs.readFileSync(ONLINE_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

// Write online users
function writeOnline(data) {
  fs.writeFileSync(ONLINE_FILE, JSON.stringify(data, null, 2));
}

// Clean old online users (inactive for more than 2 minutes)
function cleanOnline() {
  const online = readOnline();
  const now = Date.now();
  const cleaned = {};
  for (const [id, time] of Object.entries(online)) {
    if (now - time < 120000) {
      cleaned[id] = time;
    }
  }
  writeOnline(cleaned);
  return cleaned;
}

// API Routes

// Get all data
app.get('/api/data', (req, res) => {
  const data = readData();
  const online = cleanOnline();
  res.json({ ...data, onlineCount: Object.keys(online).length });
});

// Update online status
app.post('/api/online', (req, res) => {
  const { odSteamI, odSesssiI } = req.body;
  const odOnline = readOnline();
  const odId = odSteamI || odSesssiI || `guest_${Date.now()}`;
  odOnline[odId] = Date.now();
  writeOnline(odOnline);
  cleanOnline();
  res.json({ onlineCount: Object.keys(readOnline()).length });
});

// Get online count
app.get('/api/online', (req, res) => {
  const online = cleanOnline();
  res.json({ onlineCount: Object.keys(online).length });
});

// Categories
app.post('/api/categories', (req, res) => {
  const data = readData();
  const category = { ...req.body, id: Date.now().toString() };
  data.categories.push(category);
  writeData(data);
  res.json(category);
});

app.delete('/api/categories/:id', (req, res) => {
  const data = readData();
  data.categories = data.categories.filter(c => c.id !== req.params.id);
  data.channels = data.channels.filter(c => c.categoryId !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

// Channels
app.post('/api/channels', (req, res) => {
  const data = readData();
  const channel = { ...req.body, id: Date.now().toString() };
  data.channels.push(channel);
  writeData(data);
  res.json(channel);
});

app.delete('/api/channels/:id', (req, res) => {
  const data = readData();
  data.channels = data.channels.filter(c => c.id !== req.params.id);
  data.posts = data.posts.filter(p => p.channelId !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

// Posts
app.post('/api/posts', (req, res) => {
  const data = readData();
  const post = { ...req.body, id: Date.now().toString(), createdAt: new Date().toISOString() };
  data.posts.push(post);
  writeData(data);
  res.json(post);
});

app.put('/api/posts/:id', (req, res) => {
  const data = readData();
  const index = data.posts.findIndex(p => p.id === req.params.id);
  if (index !== -1) {
    data.posts[index] = { ...data.posts[index], ...req.body };
    writeData(data);
    res.json(data.posts[index]);
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

app.delete('/api/posts/:id', (req, res) => {
  const data = readData();
  data.posts = data.posts.filter(p => p.id !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

// Add reply to post
app.post('/api/posts/:id/replies', (req, res) => {
  const data = readData();
  const post = data.posts.find(p => p.id === req.params.id);
  if (post) {
    const reply = { ...req.body, id: Date.now().toString(), createdAt: new Date().toISOString() };
    if (!post.replies) post.replies = [];
    post.replies.push(reply);
    writeData(data);
    res.json(reply);
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

// Delete reply
app.delete('/api/posts/:postId/replies/:replyId', (req, res) => {
  const data = readData();
  const post = data.posts.find(p => p.id === req.params.postId);
  if (post && post.replies) {
    post.replies = post.replies.filter(r => r.id !== req.params.replyId);
    writeData(data);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: 'Post or reply not found' });
  }
});

// Set label on reply
app.put('/api/posts/:postId/replies/:replyId/label', (req, res) => {
  const data = readData();
  const post = data.posts.find(p => p.id === req.params.postId);
  if (post && post.replies) {
    const reply = post.replies.find(r => r.id === req.params.replyId);
    if (reply) {
      reply.label = req.body.label;
      writeData(data);
      res.json(reply);
    } else {
      res.status(404).json({ error: 'Reply not found' });
    }
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

// Like post
app.post('/api/posts/:id/like', (req, res) => {
  const data = readData();
  const post = data.posts.find(p => p.id === req.params.id);
  if (post) {
    const { odUserI } = req.body;
    if (!post.likedBy) post.likedBy = [];
    const index = post.likedBy.indexOf(odUserI);
    if (index === -1) {
      post.likedBy.push(odUserI);
      post.likes = (post.likes || 0) + 1;
    } else {
      post.likedBy.splice(index, 1);
      post.likes = Math.max(0, (post.likes || 1) - 1);
    }
    writeData(data);
    res.json({ likes: post.likes, likedBy: post.likedBy });
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

// Like reply
app.post('/api/posts/:postId/replies/:replyId/like', (req, res) => {
  const data = readData();
  const post = data.posts.find(p => p.id === req.params.postId);
  if (post && post.replies) {
    const reply = post.replies.find(r => r.id === req.params.replyId);
    if (reply) {
      const { odUserI } = req.body;
      if (!reply.likedBy) reply.likedBy = [];
      const index = reply.likedBy.indexOf(odUserI);
      if (index === -1) {
        reply.likedBy.push(odUserI);
        reply.likes = (reply.likes || 0) + 1;
      } else {
        reply.likedBy.splice(index, 1);
        reply.likes = Math.max(0, (reply.likes || 1) - 1);
      }
      writeData(data);
      res.json({ likes: reply.likes, likedBy: reply.likedBy });
    } else {
      res.status(404).json({ error: 'Reply not found' });
    }
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

// View post
app.post('/api/posts/:id/view', (req, res) => {
  const data = readData();
  const post = data.posts.find(p => p.id === req.params.id);
  if (post) {
    const { odUserI } = req.body;
    if (!post.viewedBy) post.viewedBy = [];
    if (!post.viewedBy.includes(odUserI)) {
      post.viewedBy.push(odUserI);
      post.views = (post.views || 0) + 1;
      writeData(data);
    }
    res.json({ views: post.views });
  } else {
    res.status(404).json({ error: 'Post not found' });
  }
});

// Users
app.post('/api/users', (req, res) => {
  const data = readData();
  const { steamId64 } = req.body;
  
  // Check if owner
  let role = 'user';
  if (OWNER_STEAM_IDS.includes(steamId64)) {
    role = 'owner';
  }
  
  if (!data.users[steamId64]) {
    data.users[steamId64] = { ...req.body, role, createdAt: new Date().toISOString() };
  } else {
    // Update existing user but keep role if already set
    const existingRole = data.users[steamId64].role;
    data.users[steamId64] = { ...data.users[steamId64], ...req.body };
    if (OWNER_STEAM_IDS.includes(steamId64)) {
      data.users[steamId64].role = 'owner';
    } else if (existingRole && existingRole !== 'user') {
      data.users[steamId64].role = existingRole;
    }
  }
  
  writeData(data);
  res.json(data.users[steamId64]);
});

app.get('/api/users/:steamId', (req, res) => {
  const data = readData();
  const user = data.users[req.params.steamId];
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

app.put('/api/users/:steamId', (req, res) => {
  const data = readData();
  if (data.users[req.params.steamId]) {
    data.users[req.params.steamId] = { ...data.users[req.params.steamId], ...req.body };
    writeData(data);
    res.json(data.users[req.params.steamId]);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// Get all users (for admin)
app.get('/api/users', (req, res) => {
  const data = readData();
  res.json(Object.values(data.users));
});

// Set user role
app.put('/api/users/:steamId/role', (req, res) => {
  const data = readData();
  if (data.users[req.params.steamId]) {
    // Don't allow changing owner role for owner steamids
    if (OWNER_STEAM_IDS.includes(req.params.steamId)) {
      data.users[req.params.steamId].role = 'owner';
    } else {
      data.users[req.params.steamId].role = req.body.role;
    }
    writeData(data);
    res.json(data.users[req.params.steamId]);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// Roles
app.get('/api/roles', (req, res) => {
  const data = readData();
  res.json(data.roles);
});

app.post('/api/roles', (req, res) => {
  const data = readData();
  const role = { ...req.body, id: Date.now().toString() };
  data.roles.push(role);
  writeData(data);
  res.json(role);
});

app.put('/api/roles/:id', (req, res) => {
  const data = readData();
  const index = data.roles.findIndex(r => r.id === req.params.id);
  if (index !== -1) {
    data.roles[index] = { ...data.roles[index], ...req.body };
    writeData(data);
    res.json(data.roles[index]);
  } else {
    res.status(404).json({ error: 'Role not found' });
  }
});

app.delete('/api/roles/:id', (req, res) => {
  const data = readData();
  // Don't delete default roles
  const defaultRoles = ['owner', 'admin', 'moderator', 'user', 'guest'];
  if (defaultRoles.includes(req.params.id)) {
    return res.status(400).json({ error: 'Cannot delete default role' });
  }
  data.roles = data.roles.filter(r => r.id !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

// Labels
app.get('/api/labels', (req, res) => {
  const data = readData();
  res.json(data.labels);
});

app.post('/api/labels', (req, res) => {
  const data = readData();
  const label = { ...req.body, id: Date.now().toString() };
  data.labels.push(label);
  writeData(data);
  res.json(label);
});

app.delete('/api/labels/:id', (req, res) => {
  const data = readData();
  data.labels = data.labels.filter(l => l.id !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

// Notifications
app.get('/api/notifications/:odUserI', (req, res) => {
  const data = readData();
  const notifications = data.notifications[req.params.odUserI] || [];
  res.json(notifications);
});

app.post('/api/notifications/:odUserI', (req, res) => {
  const data = readData();
  if (!data.notifications[req.params.odUserI]) {
    data.notifications[req.params.odUserI] = [];
  }
  const notification = { ...req.body, id: Date.now().toString(), createdAt: new Date().toISOString() };
  data.notifications[req.params.odUserI].push(notification);
  writeData(data);
  res.json(notification);
});

app.put('/api/notifications/:odUserI/read', (req, res) => {
  const data = readData();
  if (data.notifications[req.params.odUserI]) {
    data.notifications[req.params.odUserI] = data.notifications[req.params.odUserI].map(n => ({ ...n, read: true }));
    writeData(data);
  }
  res.json({ success: true });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`LostRP Forum server running on port ${PORT}`);
});
