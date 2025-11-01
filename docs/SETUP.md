# JanSetu Setup Guide

## Prerequisites

### Required Software
- **Python 3.10+**
- **Node.js 18+**
- **MongoDB 6.0+**
- **Git**

### Optional
- Docker & Docker Compose (for containerized deployment)

---

## Local Development Setup

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/jansetu.git
cd jansetu
```

### 2. Backend Setup

#### 2.1 Create Virtual Environment
```bash
cd backend
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

#### 2.2 Install Dependencies
```bash
pip install -r requirements.txt
```

#### 2.3 Setup Environment Variables
Create `.env` file in backend directory:
```env
# Flask Configuration
SECRET_KEY=your-secret-key-here
DEBUG=True
FLASK_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/jansetu

# JWT
JWT_SECRET_KEY=your-jwt-secret-key-here

# Google Maps (Optional)
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# Firebase (Optional - for push notifications)
FIREBASE_CREDENTIALS=path/to/firebase-key.json

# Twilio (Optional - for SMS notifications)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=your-twilio-phone
```

#### 2.4 Setup MongoDB
```bash
# Start MongoDB
mongod --dbpath=/path/to/data

# Import seed data (optional)
mongosh jansetu < database/seed_data.js
```

#### 2.5 Train AI Model (Optional)
```bash
cd ml_models
python train_model.py
```

#### 2.6 Run Backend Server
```bash
python app.py
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

#### 3.1 Install Dependencies
```bash
cd frontend
npm install
```

#### 3.2 Setup Environment Variables
Create `.env` file in frontend directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

#### 3.3 Run Frontend Server
```bash
npm start
```

Frontend will run on `http://localhost:3000`

---

## Docker Deployment

### 1. Build and Run with Docker Compose
```bash
cd docker
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- Backend on port 5000
- Frontend on port 80

### 2. View Logs
```bash
docker-compose logs -f
```

### 3. Stop Services
```bash
docker-compose down
```

---

## Production Deployment

### 1. Backend Production Setup

#### 1.1 Update Environment Variables
```env
DEBUG=False
FLASK_ENV=production
SECRET_KEY=generate-strong-secret-key
JWT_SECRET_KEY=generate-strong-jwt-key
MONGO_URI=mongodb://username:password@host:port/database
```

#### 1.2 Run with Gunicorn
```bash
gunicorn --bind 0.0.0.0:5000 --workers 4 app:app
```

### 2. Frontend Production Build

#### 2.1 Build for Production
```bash
cd frontend
npm run build
```

#### 2.2 Serve with Nginx
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/frontend/build;
    
    location / {
        try_files $uri /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
    }
}
```

---

## Testing

### Backend Tests
```bash
cd backend
pytest tests/
```

### Frontend Tests
```bash
cd frontend
npm test
```

---

## Common Issues & Solutions

### Issue: MongoDB Connection Error
**Solution:** Ensure MongoDB is running and connection string is correct

### Issue: Port Already in Use
**Solution:** 
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Issue: Module Not Found
**Solution:** Ensure all dependencies are installed
```bash
pip install -r requirements.txt  # Backend
npm install                       # Frontend
```

### Issue: CORS Error
**Solution:** Check CORS_ORIGINS in backend/config.py

---

## Additional Configuration

### Email Notifications
Setup SMTP in backend:
```env
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### Google Maps Integration
Get API key from Google Cloud Console:
1. Enable Maps JavaScript API
2. Enable Geocoding API
3. Add API key to environment variables

---

## Development Workflow

### 1. Create Feature Branch
```bash
git checkout -b feature/your-feature-name
```

### 2. Make Changes and Test
```bash
# Run tests
pytest                    # Backend
npm test                 # Frontend
```

### 3. Commit and Push
```bash
git add .
git commit -m "Description of changes"
git push origin feature/your-feature-name
```

### 4. Create Pull Request
Submit PR for review

---

## Support

For issues and questions:
- Email: support@jansetu.com
- GitHub Issues: https://github.com/yourusername/jansetu/issues