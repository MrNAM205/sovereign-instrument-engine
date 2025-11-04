import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config({ path: './.env.local' });

const app = express();
let port = process.env.PORT || 3002;

function startServer() {
  app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying ${port + 1}...`);
      port++;
      startServer(); // Try again with the next port
    } else {
      console.error('Server startup error:', err);
    }
  });
}

startServer();