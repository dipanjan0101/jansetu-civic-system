from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from models.issue import Issue
from models.user import User
from models.notification import Notification
from services.ai_categorization import AICategorization
from services.image_processing import ImageProcessor
import os

bp = Blueprint('issues', __name__)

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in current_app.config['ALLOWED_EXTENSIONS']

@bp.route('/', methods=['POST'])
@jwt_required()
def create_issue():
    """Create a new issue"""
    user_id = get_jwt_identity()
    
    # Handle multipart form data
    title = request.form.get('title')
    description = request.form.get('description')
    category = request.form.get('category')
    latitude = request.form.get('latitude')
    longitude = request.form.get('longitude')
    address = request.form.get('address', '')
    
    if not all([title, description, latitude, longitude]):
        return jsonify({'error': 'Missing required fields'}), 400
    
    try:
        # Get user info
        user_model = User(current_app.db)
        user = user_model.find_by_id(user_id)
        
        # Handle file uploads
        images = []
        if 'images' in request.files:
            files = request.files.getlist('images')
            for file in files:
                if file and allowed_file(file.filename):
                    filename = secure_filename(file.filename)
                    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
                    file.save(filepath)
                    images.append(filename
            images.append(filename)
        
        # AI Categorization if category not provided
        if not category:
            ai_service = AICategorization()
            category, confidence = ai_service.categorize(title, description, images)
        else:
            confidence = 1.0
        
        # Create issue data
        issue_data = {
            'title': title,
            'description': description,
            'category': category,
            'latitude': float(latitude),
            'longitude': float(longitude),
            'address': address,
            'images': images,
            'user_id': user_id,
            'user_name': user.get('name', 'Anonymous'),
            'ai_confidence': confidence
        }
        
        # Save issue
        issue_model = Issue(current_app.db)
        issue = issue_model.create_issue(issue_data)
        
        # Create notification for user
        notification_model = Notification(current_app.db)
        notification_model.create_notification({
            'user_id': user_id,
            'issue_id': issue['_id'],
            'title': 'Issue Reported',
            'message': f'Your issue "{title}" has been successfully reported.',
            'type': 'success'
        })
        
        # Notify admin via WebSocket
        current_app.notification_service.notify_new_issue(issue)
        
        return jsonify({
            'message': 'Issue created successfully',
            'issue': issue
        }), 201
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/', methods=['GET'])
def get_issues():
    """Get all issues with optional filters"""
    try:
        # Get query parameters
        category = request.args.get('category')
        status = request.args.get('status')
        user_id = request.args.get('user_id')
        skip = int(request.args.get('skip', 0))
        limit = int(request.args.get('limit', 50))
        
        # Build filters
        filters = {}
        if category and category != 'all':
            filters['category'] = category
        if status and status != 'all':
            filters['status'] = status
        if user_id:
            filters['user_id'] = user_id
        
        issue_model = Issue(current_app.db)
        issues = issue_model.get_all_issues(filters, skip, limit)
        
        return jsonify({
            'issues': issues,
            'count': len(issues)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<issue_id>', methods=['GET'])
def get_issue(issue_id):
    """Get single issue by ID"""
    try:
        issue_model = Issue(current_app.db)
        issue = issue_model.get_issue_by_id(issue_id)
        
        if not issue:
            return jsonify({'error': 'Issue not found'}), 404
        
        return jsonify({'issue': issue}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/my-issues', methods=['GET'])
@jwt_required()
def get_my_issues():
    """Get issues reported by current user"""
    user_id = get_jwt_identity()
    
    try:
        skip = int(request.args.get('skip', 0))
        limit = int(request.args.get('limit', 50))
        
        issue_model = Issue(current_app.db)
        issues = issue_model.get_user_issues(user_id, skip, limit)
        
        return jsonify({
            'issues': issues,
            'count': len(issues)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<issue_id>/upvote', methods=['POST'])
@jwt_required()
def upvote_issue(issue_id):
    """Upvote an issue"""
    user_id = get_jwt_identity()
    
    try:
        issue_model = Issue(current_app.db)
        issue = issue_model.upvote_issue(issue_id, user_id)
        
        if not issue:
            return jsonify({'error': 'Issue not found'}), 404
        
        return jsonify({
            'message': 'Upvote recorded',
            'issue': issue
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<issue_id>/comment', methods=['POST'])
@jwt_required()
def add_comment(issue_id):
    """Add comment to issue"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if 'comment' not in data:
        return jsonify({'error': 'Comment is required'}), 400
    
    try:
        user_model = User(current_app.db)
        user = user_model.find_by_id(user_id)
        
        issue_model = Issue(current_app.db)
        issue = issue_model.add_comment(
            issue_id,
            user_id,
            user.get('name', 'Anonymous'),
            data['comment']
        )
        
        if not issue:
            return jsonify({'error': 'Issue not found'}), 404
        
        return jsonify({
            'message': 'Comment added',
            'issue': issue
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/nearby', methods=['GET'])
def get_nearby_issues():
    """Get issues near a location"""
    try:
        latitude = float(request.args.get('latitude'))
        longitude = float(request.args.get('longitude'))
        max_distance = int(request.args.get('max_distance', 5000))
        
        issue_model = Issue(current_app.db)
        issues = issue_model.get_nearby_issues(longitude, latitude, max_distance)
        
        return jsonify({
            'issues': issues,
            'count': len(issues)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500