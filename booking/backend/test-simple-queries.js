import { pool } from './src/config/database.js';

async function testQueries() {
  try {
    // Test 1: WHERE clause only
    console.log('\n=== Test 1: WHERE clause only ===');
    const query1 = 'SELECT r.*, u.name as owner_name FROM rooms r JOIN users u ON r.owner_id = u.id WHERE r.owner_id = ?';
    console.log('Query:', query1);
    console.log('Params:', [6]);
    const [rooms1] = await pool.execute(query1, [6]);
    console.log('Success! Got', rooms1.length, 'rows');

    // Test 2: WHERE and LIMIT only
    console.log('\n=== Test 2: WHERE and LIMIT only ===');
    const query2 = 'SELECT r.*, u.name as owner_name FROM rooms r JOIN users u ON r.owner_id = u.id WHERE r.owner_id = ? LIMIT ?';
    console.log('Query:', query2);
    console.log('Params:', [6, 20]);
    const [rooms2] = await pool.execute(query2, [6, 20]);
    console.log('Success! Got', rooms2.length, 'rows');

    // Test 3: WHERE, LIMIT, and OFFSET
    console.log('\n=== Test 3: WHERE, LIMIT, and OFFSET ===');
    const query3 = 'SELECT r.*, u.name as owner_name FROM rooms r JOIN users u ON r.owner_id = u.id WHERE r.owner_id = ? LIMIT ? OFFSET ?';
    console.log('Query:', query3);
    console.log('Params:', [6, 20, 0]);
    const [rooms3] = await pool.execute(query3, [6, 20, 0]);
    console.log('Success! Got', rooms3.length, 'rows');
  } catch (error) {
    console.error('Error:', error.message);
    console.error('Code:', error.code);
  } finally {
    await pool.end();
    process.exit(0);
  }
}

testQueries();
