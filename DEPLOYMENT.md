# Maintenix Deployment Guide

## 🚀 Production Deployment

### Prerequisites

- Node.js 16+ and npm
- MongoDB 5.0+
- PM2 (for process management)
- Nginx (for reverse proxy)
- SSL certificate (recommended)

### Backend Deployment

1. **Environment Setup**
```bash
cd backend
cp .env.production .env
# Edit .env with your production values
```

2. **Install Dependencies**
```bash
npm ci --only=production
```

3. **Database Setup**
```bash
# Seed production database
node scripts/seedCompleteData.js
```

4. **Start with PM2**
```bash
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Frontend Deployment

1. **Environment Setup**
```bash
cd frontend
cp .env.production .env
# Edit .env with your production API URL
```

2. **Build for Production**
```bash
npm ci
npm run build
```

3. **Serve with Nginx**
```bash
# Copy build files to web server
cp -r dist/* /var/www/maintenix/
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # Frontend
    location / {
        root /var/www/maintenix;
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### PM2 Ecosystem Configuration

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'maintenix-api',
    script: 'server.js',
    cwd: './backend',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
```

## 🔧 Development Setup

### Quick Start

1. **Clone Repository**
```bash
git clone <repository-url>
cd Maintenix
```

2. **Backend Setup**
```bash
cd backend
npm install
cp .env.example .env
npm start
```

3. **Frontend Setup**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

4. **Database Seeding**
```bash
cd backend/scripts
node seedCompleteData.js
```

### Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@maintenix.com | admin123 |
| Manager | john.manager@maintenix.com | manager123 |
| Technician | mike.technician@maintenix.com | tech123 |
| Employee | alice.johnson@maintenix.com | emp123 |

## 📊 Monitoring & Maintenance

### Health Checks

- Backend: `GET /api/health`
- Database: Monitor MongoDB connection
- Frontend: Check application loading

### Log Management

```bash
# PM2 logs
pm2 logs maintenix-api

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Backup Strategy

```bash
# Database backup
mongodump --db maintenix --out /backup/$(date +%Y%m%d)

# Application backup
tar -czf maintenix-backup-$(date +%Y%m%d).tar.gz /var/www/maintenix
```

## 🔒 Security Considerations

### Production Checklist

- [ ] Change default JWT secret
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Configure firewall rules
- [ ] Set up rate limiting
- [ ] Enable MongoDB authentication
- [ ] Regular security updates
- [ ] Monitor application logs
- [ ] Set up automated backups

### Environment Variables

Ensure all sensitive data is stored in environment variables:
- Database connection strings
- JWT secrets
- API keys
- Third-party service credentials

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MongoDB service status
   - Verify connection string
   - Check network connectivity

2. **Authentication Errors**
   - Verify JWT secret consistency
   - Check token expiration settings
   - Validate user credentials

3. **CORS Issues**
   - Update FRONTEND_URL in backend .env
   - Check Nginx proxy configuration
   - Verify allowed origins

4. **Build Failures**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility
   - Verify environment variables

### Support

For technical support:
1. Check application logs
2. Verify environment configuration
3. Test API endpoints individually
4. Review database connectivity

## 📈 Performance Optimization

### Backend

- Enable MongoDB indexing
- Implement caching strategies
- Use PM2 cluster mode
- Monitor memory usage

### Frontend

- Enable gzip compression
- Implement lazy loading
- Optimize bundle size
- Use CDN for static assets

### Database

- Create appropriate indexes
- Monitor query performance
- Regular maintenance tasks
- Implement connection pooling