import { pool } from './src/config/database.js';
import Room from './src/models/Room.js';

async function testRoomQuery() {
  try {
    console.log('\n=== Testing Room.getAll() with ownerId ===\n');
    const result = await Room.getAll({
      ownerId: 6,
      page: 1,
      limit: 20
    });
    console.log('Result:', result);
  } catch (error) {
    console.error('Error:', error.message);
    console.error('SQL:', error.sql);
    console.error('Stack:', error.stack);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

testRoomQuery();
