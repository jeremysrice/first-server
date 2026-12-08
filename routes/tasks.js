import express from 'express';
import Task from '../models/Task.js';

const router = express.Router();

// In-memory data store; resets every time the server restarts
let tasks = [
  { id: 1, title: 'Buy groceries', done: false },
  { id: 2, title: 'Walk the dog', done: true },
  { id: 3, title: 'Finish Express homework', done: false },
];

// List all tasks
router.get('/', async (req, res) => {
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
router.get('/:id', async (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

// Create a task from the request body
router.post('/', async (req, res) => {
  const { title, done = false } = req.body ?? {};
  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }
  const task = { id: Date.now(), title, done };
  tasks.push(task);
  res.status(201).json(task);
});

// Update a task by id
router.put('/:id', async (req, res) => {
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
router.delete('/:id', async (req, res) => {
  const task = tasks.find((t) => t.id === Number(req.params.id));
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  tasks = tasks.filter((t) => t.id !== task.id);
  res.json({ message: 'Task deleted', task });
});

export default router;
