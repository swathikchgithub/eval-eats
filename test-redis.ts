import * as dotenv from 'dotenv';
dotenv.config({ path: ['.env.local', '.env'] });
import Redis from 'ioredis';

console.log("URL:", process.env.REDIS_URL?.replace(/:[^:]*@/, ':***@'));
const connection = new Redis(process.env.REDIS_URL!, { maxRetriesPerRequest: null });

connection.on('connect', () => console.log('Connected!'));
connection.on('error', (err) => console.error('Error:', err));

async function run() {
  console.log("Pinging...");
  try {
    const res = await connection.ping();
    console.log("Ping:", res);
    connection.quit();
  } catch (err) {
    console.error("Ping Error:", err);
  }
}
run();
