// Generate self-signed certificates for HTTPS dev server
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const certDir = path.join(__dirname, '.certs')
const certFile = path.join(certDir, 'cert.pem')
const keyFile = path.join(certDir, 'key.pem')

// Create .certs directory if it doesn't exist
if (!fs.existsSync(certDir)) {
  fs.mkdirSync(certDir, { recursive: true })
}

// Check if certs already exist
if (fs.existsSync(certFile) && fs.existsSync(keyFile)) {
  console.log('✅ SSL certificates already exist in .certs/')
  process.exit(0)
}

console.log('📜 Generating self-signed SSL certificates...')

try {
  // Generate self-signed certificate using OpenSSL (standard on most systems)
  const cmd = `openssl req -x509 -newkey rsa:2048 -keyout "${keyFile}" -out "${certFile}" -days 365 -nodes -subj "/CN=localhost"`
  execSync(cmd, { stdio: 'pipe' })
  console.log('✅ SSL certificates generated successfully!')
  console.log(`📁 Location: ${certDir}/`)
  console.log('🚀 Next: Run "npm run dev" to start HTTPS dev server')
} catch (err) {
  console.error('❌ Failed to generate certificates.')
  console.error('Make sure OpenSSL is installed on your system.')
  console.error('On Windows, you can install it via: choco install openssl or winget install OpenSSL.Light')
  process.exit(1)
}
