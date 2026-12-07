import express from 'express';
import morgan from 'morgan';
import { loadConfig } from './config/db.js';

const { port: PORT } = loadConfig();

// Logs each incoming request as: [timestamp] METHOD path
function requestTimer(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
}

const app = express();
app.use(morgan('dev'));
app.use(requestTimer);
app.use(express.json());

app.get('/api/hello', (req, res) => {
  res.json({ message: 'hello' });
});

app.get('/api/time', (req, res) => {
  res.json({ now: new Date().toISOString() });
});

// In-memory data store; resets every time the server restarts
let tasks = [
  { id: 1, title: 'Buy groceries', done: false },
  { id: 2, title: 'Walk the dog', done: true },
  { id: 3, title: 'Finish Express homework', done: false },
];

// List all tasks
app.get('/tasks', (req, res) => {
  const { done } = req.query;
  if (done === undefined) {
    return res.json(tasks);
  }
  if (done !== 'true' && done !== 'false') {
    return res.status(400).json({ error: "done must be 'true' or 'false'" });
  }
  res.json(tasks.filter((t) => t.done === (done === 'true')));
});

// Get one task by id
app.get('/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

// Create a task from the request body
app.post('/tasks', (req, res) => {
  const { title, done = false } = req.body ?? {};
  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }
  const task = { id: Date.now(), title, done };
  tasks.push(task);
  res.status(201).json(task);
});

// Update a task by id
app.put('/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  const { title, done } = req.body ?? {};
  if (title !== undefined) task.title = title;
  if (done !== undefined) task.done = done;
  res.json(task);
});

// Delete a task by id
app.delete('/tasks/:id', (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  tasks = tasks.filter((t) => t.id !== task.id);
  res.json({ message: 'Task deleted', task });
});

// Error handler: must stay after all routes. Logs the full error
// on the server but sends the caller only a generic message.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again later.' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
