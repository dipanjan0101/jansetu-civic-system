from datetime import datetime
from bson import ObjectId

class Notification:
    def __init__(self, db):
        self.collection = db.notifications
        self._ensure_indexes()
    
    def _ensure_indexes(self):
        self.collection.create_index('user_id')
        self.collection.create_index('created_at')
        self.collection.create_index('read')
    
    def create_notification(self, data):
        """Create a new notification"""
        notification = {
            'user_id': data['user_id'],
            'issue_id': data.get('issue_id'),
            'title': data['title'],
            'message': data['message'],
            'type': data.get('type', 'info'),  # info, success, warning, error
            'read': False,
            'created_at': datetime.utcnow(),
            'action_url': data.get('action_url')
        }
        
        result = self.collection.insert_one(notification)
        notification['_id'] = str(result.inserted_id)
        return notification
    
    def get_user_notifications(self, user_id, unread_only=False, skip=0, limit=50):
        """Get notifications for a user"""
        query = {'user_id': user_id}
        if unread_only:
            query['read'] = False
        
        notifications = list(
            self.collection
            .find(query)
            .sort('created_at', -1)
            .skip(skip)
            .limit(limit)
        )
        
        for notif in notifications:
            notif['_id'] = str(notif['_id'])
        
        return notifications
    
    def mark_as_read(self, notification_id):
        """Mark notification as read"""
        self.collection.update_one(
            {'_id': ObjectId(notification_id)},
            {'$set': {'read': True}}
        )
    
    def mark_all_as_read(self, user_id):
        """Mark all user notifications as read"""
        self.collection.update_many(
            {'user_id': user_id, 'read': False},
            {'$set': {'read': True}}
        )
    
    def delete_notification(self, notification_id):
        """Delete a notification"""
        result = self.collection.delete_one({'_id': ObjectId(notification_id)})
        return result.deleted_count > 0
    
    def get_unread_count(self, user_id):
        """Get count of unread notifications"""
        return self.collection.count_documents({
            'user_id': user_id,
            'read': False
        })