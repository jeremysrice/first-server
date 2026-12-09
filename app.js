import express from 'express';
import morgan from 'morgan';
import { requestTimer } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import tasksRouter from './routes/tasks.js';
import usersRouter from './routes/users.js';
import authRouter from './routes/auth.js';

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
app.use('/', authRouter);

// Error handler: must stay after all routes
app.use(errorHandler);

export default app;
