const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Environment Configuration...\n');

// Check .env file exists
const envPath = path.resolve(process.cwd(), '.env');
console.log('Looking for .env at:', envPath);

if (!fs.existsSync(envPath)) {
  console.error('❌ .env file not found!');
  console.log('📁 Current directory:', process.cwd());
  console.log('📁 Files in current directory:');
  fs.readdirSync(process.cwd()).forEach(file => console.log('  -', file));
  process.exit(1);
}

console.log('✅ .env file found\n');

// Read and parse .env
const envContent = fs.readFileSync(envPath, 'utf8');
const envLines = envContent.split('\n').filter(line => line.trim() && !line.startsWith('#'));

console.log('📋 Environment Variables:');
envLines.forEach(line => {
  const [key, ...valueParts] = line.split('=');
  const value = valueParts.join('=').trim();

  if (key.includes('PASSWORD') || key.includes('SECRET')) {
    console.log(`  ${key.trim()}: ${value ? '***SET***' : 'EMPTY'}`);
  } else {
    console.log(`  ${key.trim()}: ${value || 'EMPTY'}`);
  }
});

console.log('\n🔍 Critical Variables Check:');
const critical = ['DB_HOST', 'DB_USERNAME', 'DB_NAME', 'JWT_SECRET'];
let allSet = true;

critical.forEach(key => {
  const line = envLines.find(l => l.startsWith(key));
  if (line) {
    const value = line.split('=')[1]?.trim();
    if (value) {
      console.log(`  ✅ ${key} is set`);
    } else {
      console.log(`  ⚠️  ${key} is empty`);
      if (key === 'DB_PASSWORD') {
        console.log('     (Empty password is OK if MySQL has no password)');
      } else {
        allSet = false;
      }
    }
  } else {
    console.log(`  ❌ ${key} is missing`);
    allSet = false;
  }
});

console.log('\n' + (allSet ? '✅ All critical variables are set!' : '❌ Some variables are missing!'));

// Test loading with dotenv
console.log('\n🧪 Testing dotenv loading...');
require('dotenv').config({ path: envPath });

console.log('After dotenv.config():');
console.log('  DB_HOST:', process.env.DB_HOST || 'NOT LOADED');
console.log('  DB_USERNAME:', process.env.DB_USERNAME || 'NOT LOADED');
console.log('  DB_NAME:', process.env.DB_NAME || 'NOT LOADED');
console.log('  JWT_SECRET:', process.env.JWT_SECRET ? '***SET***' : 'NOT LOADED');