import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('No DATABASE_URL found');
  process.exit(1);
}

const conn = await mysql.createConnection(DATABASE_URL);

// List current staff
const [rows] = await conn.query('SELECT id, name, email, role, isActive, lastLoginAt FROM staff_accounts ORDER BY id');
console.log('\n=== Current Staff Accounts ===');
console.table(rows);

// Check if Elizabeth already exists
const [existing] = await conn.query("SELECT id, name, email, role, isActive FROM staff_accounts WHERE email LIKE '%elizabeth%' OR name LIKE '%elizabeth%' OR name LIKE '%Elizabeth%'");
console.log('\n=== Elizabeth search results ===');
console.table(existing);

await conn.end();
