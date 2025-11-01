# JanSetu System Architecture

## Overview

JanSetu is a full-stack civic issue reporting and management system built with modern technologies and AI-powered features.

## Technology Stack

### Frontend
- **React 18.2** - UI framework
- **React Router 6** - Client-side routing
- **Axios** - HTTP client
- **Socket.io Client** - Real-time communication
- **Leaflet** - Interactive maps
- **Chart.js & Recharts** - Data visualization
- **TailwindCSS** - Utility-first styling
- **Framer Motion** - Animations

### Backend
- **Flask 3.0** - Python web framework
- **Flask-SocketIO** - WebSocket support
- **Flask-JWT-Extended** - Authentication
- **MongoDB** - NoSQL database
- **PyMongo** - MongoDB driver

### AI/ML
- **TensorFlow 2.15** - Deep learning
- **Transformers** - NLP models
- **OpenCV** - Image processing
- **DistilBERT** - Text classification

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy & static file serving
- **Gunicorn** - WSGI server

---

## System Architecture Diagram
```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  React   │  │  Router  │  │ Context  │  │ Socket.io│   │
│  │Components│  │          │  │   API    │  │  Client  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       API GATEWAY                            │
│                    (Nginx / Flask)                           │
└─────────────────────────────────────────────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────┐
│  Authentication  │ │    Issues    │ │   Analytics  │
│     Service      │ │   Service    │ │   Service    │
└──────────────────┘ └──────────────┘ └──────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
┌──────────────────┐ ┌──────────────┐ ┌──────────────┐
│   AI/ML Service  │ │  Notification│ │   Storage    │
│  - Categorize    │ │   Service    │ │   Service    │
│  - Image Process │ │  - WebSocket │ │  - Files     │
└──────────────────┘ └──────────────┘ └──────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         DATABASE                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Users   │  │  Issues  │  │Notifications│ │Analytics│   │
│  │Collection│  │Collection│  │ Collection  │ │Collection│   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                        MongoDB                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Architecture

### Frontend Components
```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.js
│   │   └── Register.js
│   ├── Citizen/
│   │   ├── CitizenDashboard.js
│   │   ├── ReportIssue.js
│   │   ├── TrackIssues.js
│   │   └── IssueDetails.js
│   ├── Admin/
│   │   ├── AdminDashboard.js
│   │   ├── IssueManagement.js
│   │   ├── Analytics.js
│   │   └── Heatmap.js
│   ├── Shared/
│   │   ├── Navbar.js
│   │   ├── Sidebar.js
│   │   ├── Chatbot.js
│   │   └── Notification.js
│   └── Maps/
│       ├── HeatmapView.js
│       └── LocationPicker.js
├── context/
│   ├── AuthContext.js
│   └── NotificationContext.js
├── services/
│   ├── api.js
│   ├── auth.js
│   └── socket.js
└── utils/
    ├── constants.js
    └── helpers.js
```

### Backend Structure
```
backend/
├── app.py                    # Main application
├── config.py                 # Configuration
├── models/
│   ├── user.py
│   ├── issue.py
│   └── notification.py
├── routes/
│   ├── auth.py
│   ├── issues.py
│   ├── admin.py
│   └── analytics.py
├── services/
│   ├── ai_categorization.py
│   ├── image_processing.py
│   ├── chatbot.py
│   └── notification_service.py
└── utils/
    ├── validators.py
    └── helpers.py
```

---

## Data Flow

### Issue Reporting Flow
```
1. User uploads issue with photo
   ↓
2. Frontend validates & compresses image
   ↓
3. API receives multipart/form-data
   ↓
4. AI Service categorizes issue
   ↓
5. Image features extracted
   ↓
6. Issue saved to MongoDB
   ↓
7. Notification sent to admin (WebSocket)
   ↓
8. User receives confirmation
```

### Real-time Notification Flow
```
1. Admin updates issue status
   ↓
2. Status saved to database
   ↓
3. WebSocket event emitted
   ↓
4. User's browser receives event
   ↓
5. UI updates automatically
   ↓
6. Toast notification shown
```

---

## Security Architecture

### Authentication
- JWT-based authentication
- Tokens stored in localStorage
- Auto-refresh mechanism
- Role-based access control (RBAC)

### Authorization
```
Citizen:
- Report issues
- Track own issues
- Comment on issues
- Upvote issues

Admin:
- All citizen permissions
- Update issue status
- Assign to departments
- Delete issues
- View analytics
```

### Data Security
- Password hashing (bcrypt)
- HTTPS in production
- CORS configuration
- Input validation
- SQL injection prevention (NoSQL)
- XSS protection

---

## AI/ML Pipeline

### Issue Categorization
```
Text Input
   ↓
Tokenization (DistilBERT)
   ↓
Feature Extraction
   ↓
Classification Model
   ↓
Category + Confidence Score
```

### Image Processing
```
Image Upload
   ↓
Resize & Normalize
   ↓
Feature Extraction (MobileNetV2)
   ↓
Pattern Recognition
   ↓
Category Suggestion
```

---

## Scalability Considerations

### Horizontal Scaling
- Stateless backend (multiple instances)
- Load balancer distribution
- Session management via JWT
- MongoDB replica sets

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Image CDN for media files
- Caching frequently accessed data

### Performance Optimization
- Database indexing
- API response pagination
- Image compression
- Lazy loading components
- Code splitting
- CDN for static assets

---

## Monitoring & Logging

### Application Logs
- Request/Response logging
- Error tracking
- User activity logs
- Performance metrics

### System Metrics
- API response times
- Database query performance
- Server resource usage
- WebSocket connections

---

## Future Enhancements

1. **Mobile Apps** - Native iOS/Android apps
2. **Voice Input** - Voice-based issue reporting
3. **Offline Mode** - PWA with service workers
4. **Advanced Analytics** - Predictive analytics
5. **Integration** - Third-party integrations
6. **Multi-language** - Internationalization support

---

## API Rate Limiting

- 100 requests per hour per user
- 1000 requests per hour for admins
- File upload: 5 files max per request
- WebSocket: 50 concurrent connections per user

---

## Backup & Recovery

### Database Backups
- Daily automated backups
- Point-in-time recovery
- Geo-redundant storage

### Disaster Recovery
- RPO: 1 hour
- RTO: 4 hours
- Multi-region deployment ready