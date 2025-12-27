const bcrypt = require('bcrypt');

async function createAdminHash() {
  const password = 'admin123';
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  console.log('Admin User Credentials:');
  console.log('Username: admin');
  console.log('Password: admin123');
  console.log('');
  console.log('Bcrypt Hash:', hash);
  console.log('');
  console.log('SQL Command:');
  console.log(`INSERT INTO users (username, password, role) VALUES ('admin', '${hash}', 'hrd_admin');`);
}

createAdminHash();