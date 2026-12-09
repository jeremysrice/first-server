import express from 'express';
import morgan from 'morgan';
import { loadConfig, connectDB } from './config/db.js';
import { requestTimer } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import tasksRouter from './routes/tasks.js';
import usersRouter from './routes/users.js';

const { port: PORT } = loadConfig();
connectDB();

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

app.use('/tasks', tasksRouter);
app.use('/users', usersRouter);

// Error handler: must stay after all routes
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
