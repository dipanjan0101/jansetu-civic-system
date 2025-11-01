-- JanSetu Database Schema
-- MongoDB collections represented as SQL for reference

-- Users Collection
-- db.users
{
  "_id": ObjectId,
  "name": String,
  "email": String (unique),
  "password": String (hashed),
  "phone": String (unique, optional),
  "role": String, -- 'citizen' or 'admin'
  "location": {
    "type": "Point",
    "coordinates": [longitude, latitude],
    "address": String
  },
  "profile_image": String,
  "created_at": ISODate,
  "updated_at": ISODate,
  "is_active": Boolean,
  "verified": Boolean,
  "notifications_enabled": Boolean,
  "fcm_token": String -- for push notifications
}

-- Issues Collection
-- db.issues
{
  "_id": ObjectId,
  "title": String,
  "description": String,
  "category": String, -- 'Pothole', 'Garbage', 'Streetlight', 'Water Leakage', 'Other'
  "location": {
    "type": "Point",
    "coordinates": [longitude, latitude],
    "address": String
  },
  "images": [String], -- array of image filenames
  "videos": [String], -- array of video filenames
  "user_id": String,
  "user_name": String,
  "status": String, -- 'Reported', 'Assigned', 'In Progress', 'Resolved'
  "priority": String, -- 'Low', 'Medium', 'High', 'Critical'
  "assigned_to": String,
  "department": String,
  "upvotes": Number,
  "upvoted_by": [String], -- array of user IDs
  "comments": [
    {
      "user_id": String,
      "user_name": String,
      "comment": String,
      "timestamp": ISODate
    }
  ],
  "status_history": [
    {
      "status": String,
      "timestamp": ISODate,
      "updated_by": String,
      "comment": String
    }
  ],
  "created_at": ISODate,
  "updated_at": ISODate,
  "resolved_at": ISODate,
  "ai_confidence": Number, -- 0.0 to 1.0
  "is_verified": Boolean,
  "verification_count": Number,
  "tags": [String]
}

-- Notifications Collection
-- db.notifications
{
  "_id": ObjectId,
  "user_id": String,
  "issue_id": String,
  "title": String,
  "message": String,
  "type": String, -- 'info', 'success', 'warning', 'error'
  "read": Boolean,
  "created_at": ISODate,
  "action_url": String
}

-- Analytics Collection (for caching)
-- db.analytics
{
  "_id": ObjectId,
  "date": ISODate,
  "total_issues": Number,
  "by_status": {
    "Reported": Number,
    "Assigned": Number,
    "In Progress": Number,
    "Resolved": Number
  },
  "by_category": {
    "Pothole": Number,
    "Garbage": Number,
    "Streetlight": Number,
    "Water Leakage": Number,
    "Other": Number
  },
  "resolution_time_avg": Number, -- in milliseconds
  "user_engagement": Number,
  "created_at": ISODate
}

-- Departments Collection
-- db.departments
{
  "_id": ObjectId,
  "name": String,
  "description": String,
  "contact_email": String,
  "contact_phone": String,
  "categories": [String], -- categories this department handles
  "head": String,
  "members": [String], -- array of user IDs
  "created_at": ISODate,
  "updated_at": ISODate
}

-- Indexes
-- Users
db.users.createIndex({ "email": 1 }, { unique: true })
db.users.createIndex({ "phone": 1 }, { unique: true, sparse: true })
db.users.createIndex({ "role": 1 })

-- Issues
db.issues.createIndex({ "location": "2dsphere" })
db.issues.createIndex({ "user_id": 1 })
db.issues.createIndex({ "category": 1 })
db.issues.createIndex({ "status": 1 })
db.issues.createIndex({ "created_at": -1 })
db.issues.createIndex({ "priority": 1, "status": 1 })

-- Notifications
db.notifications.createIndex({ "user_id": 1 })
db.notifications.createIndex({ "created_at": -1 })
db.notifications.createIndex({ "read": 1 })