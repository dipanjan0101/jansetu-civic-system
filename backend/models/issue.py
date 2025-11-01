from datetime import datetime
from bson import ObjectId

class Issue:
    def __init__(self, db):
        self.collection = db.issues
        self._ensure_indexes()
    
    def _ensure_indexes(self):
        self.collection.create_index([('location', '2dsphere')])
        self.collection.create_index('user_id')
        self.collection.create_index('category')
        self.collection.create_index('status')
        self.collection.create_index('created_at')
    
    def create_issue(self, data):
        """Create a new issue"""
        issue = {
            'title': data['title'],
            'description': data['description'],
            'category': data['category'],
            'location': {
                'type': 'Point',
                'coordinates': [data['longitude'], data['latitude']],
                'address': data.get('address', '')
            },
            'images': data.get('images', []),
            'videos': data.get('videos', []),
            'user_id': data['user_id'],
            'user_name': data.get('user_name', 'Anonymous'),
            'status': 'Reported',
            'priority': data.get('priority', 'Medium'),
            'assigned_to': None,
            'department': None,
            'upvotes': 0,
            'upvoted_by': [],
            'comments': [],
            'status_history': [{
                'status': 'Reported',
                'timestamp': datetime.utcnow(),
                'updated_by': data['user_id']
            }],
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow(),
            'resolved_at': None,
            'ai_confidence': data.get('ai_confidence', 0.0),
            'is_verified': False,
            'verification_count': 0
        }
        
        result = self.collection.insert_one(issue)
        issue['_id'] = str(result.inserted_id)
        return issue
    
    def get_issue_by_id(self, issue_id):
        """Get issue by ID"""
        try:
            issue = self.collection.find_one({'_id': ObjectId(issue_id)})
            if issue:
                issue['_id'] = str(issue['_id'])
            return issue
        except:
            return None
    
    def get_all_issues(self, filters=None, skip=0, limit=50):
        """Get all issues with optional filters"""
        query = filters or {}
        
        issues = list(
            self.collection
            .find(query)
            .sort('created_at', -1)
            .skip(skip)
            .limit(limit)
        )
        
        for issue in issues:
            issue['_id'] = str(issue['_id'])
        
        return issues
    
    def get_user_issues(self, user_id, skip=0, limit=50):
        """Get issues reported by a specific user"""
        return self.get_all_issues(
            filters={'user_id': user_id},
            skip=skip,
            limit=limit
        )
    
    def update_status(self, issue_id, status, updated_by, comment=None):
        """Update issue status"""
        issue = self.get_issue_by_id(issue_id)
        if not issue:
            return None
        
        status_update = {
            'status': status,
            'timestamp': datetime.utcnow(),
            'updated_by': updated_by,
            'comment': comment
        }
        
        update_data = {
            'status': status,
            'updated_at': datetime.utcnow(),
            '$push': {'status_history': status_update}
        }
        
        if status == 'Resolved':
            update_data['resolved_at'] = datetime.utcnow()
        
        self.collection.update_one(
            {'_id': ObjectId(issue_id)},
            {'$set': update_data}
        )
        
        return self.get_issue_by_id(issue_id)
    
    def assign_issue(self, issue_id, assigned_to, department):
        """Assign issue to department/person"""
        self.collection.update_one(
            {'_id': ObjectId(issue_id)},
            {'$set': {
                'assigned_to': assigned_to,
                'department': department,
                'status': 'Assigned',
                'updated_at': datetime.utcnow()
            }}
        )
        
        return self.get_issue_by_id(issue_id)
    
    def upvote_issue(self, issue_id, user_id):
        """Upvote an issue"""
        issue = self.get_issue_by_id(issue_id)
        if not issue:
            return None
        
        if user_id in issue.get('upvoted_by', []):
            # Remove upvote
            self.collection.update_one(
                {'_id': ObjectId(issue_id)},
                {
                    '$pull': {'upvoted_by': user_id},
                    '$inc': {'upvotes': -1}
                }
            )
        else:
            # Add upvote
            self.collection.update_one(
                {'_id': ObjectId(issue_id)},
                {
                    '$push': {'upvoted_by': user_id},
                    '$inc': {'upvotes': 1}
                }
            )
        
        return self.get_issue_by_id(issue_id)
    
    def add_comment(self, issue_id, user_id, user_name, comment):
        """Add comment to issue"""
        comment_data = {
            'user_id': user_id,
            'user_name': user_name,
            'comment': comment,
            'timestamp': datetime.utcnow()
        }
        
        self.collection.update_one(
            {'_id': ObjectId(issue_id)},
            {'$push': {'comments': comment_data}}
        )
        
        return self.get_issue_by_id(issue_id)
    
    def delete_issue(self, issue_id):
        """Delete an issue"""
        result = self.collection.delete_one({'_id': ObjectId(issue_id)})
        return result.deleted_count > 0
    
    def get_nearby_issues(self, longitude, latitude, max_distance=5000):
        """Get issues near a location (distance in meters)"""
        issues = list(self.collection.find({
            'location': {
                '$near': {
                    '$geometry': {
                        'type': 'Point',
                        'coordinates': [longitude, latitude]
                    },
                    '$maxDistance': max_distance
                }
            }
        }))
        
        for issue in issues:
            issue['_id'] = str(issue['_id'])
        
        return issues
    
    def get_statistics(self):
        """Get issue statistics"""
        pipeline = [
            {
                '$group': {
                    '_id': '$status',
                    'count': {'$sum': 1}
                }
            }
        ]
        
        status_stats = list(self.collection.aggregate(pipeline))
        
        category_pipeline = [
            {
                '$group': {
                    '_id': '$category',
                    'count': {'$sum': 1}
                }
            }
        ]
        
        category_stats = list(self.collection.aggregate(category_pipeline))
        
        return {
            'by_status': {item['_id']: item['count'] for item in status_stats},
            'by_category': {item['_id']: item['count'] for item in category_stats},
            'total': self.collection.count_documents({})
        }