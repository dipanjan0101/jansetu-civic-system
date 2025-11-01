# JanSetu API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Endpoints

### Authentication

#### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "citizen"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "citizen"
  },
  "access_token": "jwt_token",
  "refresh_token": "refresh_token"
}
```

#### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "citizen"
  },
  "access_token": "jwt_token",
  "refresh_token": "refresh_token"
}
```

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer <token>
```

**Response:**
```json
{
  "user": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "citizen",
    "phone": "1234567890"
  }
}
```

---

### Issues

#### Create Issue
```http
POST /issues/
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- title: string (required)
- description: string (required)
- category: string (optional)
- latitude: string (required)
- longitude: string (required)
- address: string (optional)
- images: file[] (optional, max 5 files)

**Response:**
```json
{
  "message": "Issue created successfully",
  "issue": {
    "_id": "issue_id",
    "title": "Large pothole on main road",
    "description": "Detailed description",
    "category": "Pothole",
    "status": "Reported",
    "location": {
      "type": "Point",
      "coordinates": [88.3639, 22.5726],
      "address": "Kolkata"
    },
    "images": ["image1.jpg"],
    "user_id": "user_id",
    "user_name": "John Doe",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

#### Get All Issues
```http
GET /issues/?category=Pothole&status=Reported&skip=0&limit=20
```

**Query Parameters:**
- category: string (optional)
- status: string (optional)
- user_id: string (optional)
- skip: number (default: 0)
- limit: number (default: 50)

**Response:**
```json
{
  "issues": [...],
  "count": 10
}
```

#### Get Issue by ID
```http
GET /issues/:id
```

**Response:**
```json
{
  "issue": {
    "_id": "issue_id",
    "title": "Issue title",
    ...
  }
}
```

#### Get My Issues
```http
GET /issues/my-issues
Authorization: Bearer <token>
```

**Response:**
```json
{
  "issues": [...],
  "count": 5
}
```

#### Upvote Issue
```http
POST /issues/:id/upvote
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Upvote recorded",
  "issue": {
    "_id": "issue_id",
    "upvotes": 5,
    "upvoted_by": ["user_id1", "user_id2"]
  }
}
```

#### Add Comment
```http
POST /issues/:id/comment
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "comment": "This is a comment"
}
```

**Response:**
```json
{
  "message": "Comment added",
  "issue": {
    "_id": "issue_id",
    "comments": [...]
  }
}
```

---

### Admin

#### Get Dashboard
```http
GET /admin/dashboard
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "statistics": {
    "total": 100,
    "by_status": {
      "Reported": 20,
      "Assigned": 30,
      "In Progress": 25,
      "Resolved": 25
    },
    "by_category": {
      "Pothole": 40,
      "Garbage": 30,
      "Streetlight": 20,
      "Water Leakage": 10
    }
  },
  "recent_issues": [...]
}
```

#### Update Issue Status
```http
PUT /admin/issues/:id/status
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "status": "In Progress",
  "comment": "Work has started"
}
```

**Response:**
```json
{
  "message": "Status updated successfully",
  "issue": {
    "_id": "issue_id",
    "status": "In Progress",
    "status_history": [...]
  }
}
```

#### Assign Issue
```http
PUT /admin/issues/:id/assign
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "assigned_to": "John Smith",
  "department": "Road Maintenance"
}
```

#### Delete Issue
```http
DELETE /admin/issues/:id
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "message": "Issue deleted successfully"
}
```

---

### Analytics

#### Get Statistics
```http
GET /analytics/statistics
```

**Response:**
```json
{
  "total": 100,
  "by_status": {...},
  "by_category": {...}
}
```

#### Get Heatmap Data
```http
GET /analytics/heatmap
```

**Response:**
```json
{
  "heatmap_data": [
    {
      "lat": 22.5726,
      "lng": 88.3639,
      "category": "Pothole",
      "status": "Reported",
      "weight": 3
    },
    ...
  ],
  "total_points": 50
}
```

#### Get Trends
```http
GET /analytics/trends
```

**Response:**
```json
{
  "trends": {
    "2024-01-01": {
      "Pothole": 5,
      "Garbage": 3
    },
    ...
  }
}
```

---

## Error Responses

All endpoints may return error responses in the following format:
```json
{
  "error": "Error message"
}
```

### Common HTTP Status Codes
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error