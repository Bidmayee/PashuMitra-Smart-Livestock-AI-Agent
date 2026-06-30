import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from './config/env';
import chatRoutes from './routes/chatRoutes';
import animalRoutes from './routes/animalRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

const app = express();

// Enable CORS with configured origin
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));

// Body parser middleware
app.use(express.json());

// API routes
app.use('/api', chatRoutes);
app.use('/api', animalRoutes);
app.use('/api', dashboardRoutes);


// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Centralized error handling middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    error: config.nodeEnv === 'production' ? 'Internal server error' : err.message,
  });
});

export default app;
