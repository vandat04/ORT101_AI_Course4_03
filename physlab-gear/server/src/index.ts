import 'dotenv/config';
import { app } from './app.js';

if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET) {
    console.error('Missing required environment variable: JWT_SECRET');
    process.exit(1);
  }
}

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(
    JSON.stringify({
      level: 30,
      message: `PhysLab Gear (NoSQL) listening on ${PORT}`,
    })
  );
});
