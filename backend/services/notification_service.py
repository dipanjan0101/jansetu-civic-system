from flask_socketio import emit

class NotificationService:
    def __init__(self, app, socketio):
        self.app = app
        self.socketio = socketio
    
    def notify_new_issue(self, issue):
        """Notify admin about new issue"""
        with self.app.app_context():
            self.socketio.emit('new_issue', {
                'issue_id': issue['_id'],
                'title': issue['title'],
                'category': issue['category'],
                'user_name': issue['user_name']
            }, room='admin', namespace='/')
    
    def notify_status_update(self, issue):
        """Notify user about status update"""
        with self.app.app_context():
            self.socketio.emit('status_update', {
                'issue_id': issue['_id'],
                'status': issue['status'],
                'title': issue['title']
            }, room=f"user_{issue['user_id']}", namespace='/')
    
    def send_push_notification(self, user_id, notification):
        """Send push notification to user"""
        # Implement Firebase Cloud Messaging or other push service
        pass