from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.issue import Issue
from models.user import User
from models.notification import Notification

bp = Blueprint('admin', __name__)

def admin_required(fn):
    """Decorator to check if user is admin"""
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        user_model = User(current_app.db)
        user = user_model.find_by_id(user_id)
        
        if not user or user.get('role') != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        
        return fn(*args, **kwargs)
    
    wrapper.__name__ = fn.__name__
    return wrapper

@bp.route('/dashboard', methods=['GET'])
@admin_required
def get_dashboard():
    """Get admin dashboard data"""
    try:
        issue_model = Issue(current_app.db)
        stats = issue_model.get_statistics()
        
        # Get recent issues
        recent_issues = issue_model.get_all_issues(skip=0, limit=10)
        
        return jsonify({
            'statistics': stats,
            'recent_issues': recent_issues
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/issues/<issue_id>/status', methods=['PUT'])
@admin_required
def update_issue_status(issue_id):
    """Update issue status"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if 'status' not in data:
        return jsonify({'error': 'Status is required'}), 400
    
    if data['status'] not in current_app.config['ISSUE_STATUSES']:
        return jsonify({'error': 'Invalid status'}), 400
    
    try:
        issue_model = Issue(current_app.db)
        issue = issue_model.update_status(
            issue_id,
            data['status'],
            user_id,
            data.get('comment')
        )
        
        if not issue:
            return jsonify({'error': 'Issue not found'}), 404
        
        # Notify user
        notification_model = Notification(current_app.db)
        notification_model.create_notification({
            'user_id': issue['user_id'],
            'issue_id': issue_id,
            'title': 'Issue Status Updated',
            'message': f'Your issue "{issue["title"]}" is now {data["status"]}',
            'type': 'info'
        })
        
        # Send real-time notification
        current_app.notification_service.notify_status_update(issue)
        
        return jsonify({
            'message': 'Status updated successfully',
            'issue': issue
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/issues/<issue_id>/assign', methods=['PUT'])
@admin_required
def assign_issue(issue_id):
    """Assign issue to department"""
    data = request.get_json()
    
    if 'department' not in data:
        return jsonify({'error': 'Department is required'}), 400
    
    try:
        issue_model = Issue(current_app.db)
        issue = issue_model.assign_issue(
            issue_id,
            data.get('assigned_to'),
            data['department']
        )
        
        if not issue:
            return jsonify({'error': 'Issue not found'}), 404
        
        # Notify user
        notification_model = Notification(current_app.db)
        notification_model.create_notification({
            'user_id': issue['user_id'],
            'issue_id': issue_id,
            'title': 'Issue Assigned',
            'message': f'Your issue has been assigned to {data["department"]}',
            'type': 'info'
        })
        
        return jsonify({
            'message': 'Issue assigned successfully',
            'issue': issue
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/issues/<issue_id>', methods=['DELETE'])
@admin_required
def delete_issue(issue_id):
    """Delete an issue"""
    try:
        issue_model = Issue(current_app.db)
        
        # Get issue before deleting for notification
        issue = issue_model.get_issue_by_id(issue_id)
        if not issue:
            return jsonify({'error': 'Issue not found'}), 404
        
        # Delete issue
        success = issue_model.delete_issue(issue_id)
        
        if success:
            # Notify user
            notification_model = Notification(current_app.db)
            notification_model.create_notification({
                'user_id': issue['user_id'],
                'issue_id': issue_id,
                'title': 'Issue Removed',
                'message': f'Your issue "{issue["title"]}" has been removed by admin',
                'type': 'warning'
            })
            
            return jsonify({'message': 'Issue deleted successfully'}), 200
        else:
            return jsonify({'error': 'Failed to delete issue'}), 500
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    """Get all users"""
    try:
        role = request.args.get('role')
        skip = int(request.args.get('skip', 0))
        limit = int(request.args.get('limit', 50))
        
        user_model = User(current_app.db)
        users = user_model.get_all_users(role, skip, limit)
        
        return jsonify({
            'users': users,
            'count': len(users)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500