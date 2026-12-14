module.exports = {
  apps: [
    {
      name: 'armorynet-api',
      script: 'server.js',
      cwd: '/app/backend',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
