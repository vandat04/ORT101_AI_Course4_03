import 'dotenv/config';
import { app } from './app.js';

if (process.env.NODE_ENV === 'production') {
  for (const key of ['DATABASE_URL', 'JWT_SECRET']) {
    if (!process.env[key]) {
      console.error(`Missing required environment variable: ${key}`);
      process.exit(1);
    }
  }
}

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(
    JSON.stringify({ level: 30, message: `PhysLab Gear listening on ${PORT}` })
  );
});
