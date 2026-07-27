import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error('No DATABASE_URL'); process.exit(1); }

const email = 'elizabeth.l.morfin@gmail.com';
const newPassword = process.argv[2];
if (!newPassword) { console.error('Usage: node reset-password.mjs <newPassword>'); process.exit(1); }

const conn = await mysql.createConnection(DATABASE_URL);

const hash = await bcrypt.hash(newPassword, 12);
const [result] = await conn.execute(
  'UPDATE staff_accounts SET passwordHash = ?, updatedAt = NOW() WHERE email = ?',
  [hash, email]
);

if (result.affectedRows === 1) {
  console.log(`✅ Password updated for ${email}`);
} else {
  console.error(`❌ No account found for ${email}`);
}

await conn.end();
