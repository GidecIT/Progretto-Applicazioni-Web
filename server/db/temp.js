import crypto from 'crypto';

const users = [
  { username: 'mario', password: 'password123' },
  { username: 'luigi', password: 'password123' },
  { username: 'peach', password: 'password123' },
];

for (const user of users) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(user.password, salt, 16).toString('hex');
  console.log(`username: ${user.username}`);
  console.log(`password: ${hash}`);
  console.log(`salt: ${salt}`);
  console.log('---');
}