from flask import Blueprint, request, jsonify, current_app
from models.issue import Issue
from datetime import datetime, timedelta

bp = Blueprint('analytics', __name__)

@bp.route('/statistics', methods=['GET'])
def get_statistics():
    """Get overall statistics"""
    try:
        issue_model = Issue(current_app.db)
        stats = issue_model.get_statistics()
        
        return jsonify(stats), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/heatmap', methods=['GET'])
def get_heatmap_data():
    """Get heatmap data for visualization"""
    try:
        issue_model = Issue(current_app.db)
        
        # Get all issues with location data
        issues = issue_model.get_all_issues()
        
        # Format for heatmap
        heatmap_data = []
        for issue in issues:
            if 'location' in issue and 'coordinates' in issue['location']:
                coords = issue['location']['coordinates']
                heatmap_data.append({
                    'lat': coords[1],
                    'lng': coords[0],
                    'category': issue['category'],
                    'status': issue['status'],
                    'weight': issue.get('upvotes', 0) + 1
                })
        
        return jsonify({
            'heatmap_data': heatmap_data,
            'total_points': len(heatmap_data)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/trends', methods=['GET'])
def get_trends():
    """Get trend data for last 30 days"""
    try:
        issue_model = Issue(current_app.db)
        
        # Get issues from last 30 days
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        pipeline = [
            {
                '$match': {
                    'created_at': {'$gte': thirty_days_ago}
                }
            },
            {
                '$group': {
                    '_id': {
                        'date': {'$dateToString': {'format': '%Y-%m-%d', 'date': '$created_at'}},
                        'category': '$category'
                    },
                    'count': {'$sum': 1}
                }
            },
            {
                '$sort': {'_id.date': 1}
            }
        ]
        
        results = list(issue_model.collection.aggregate(pipeline))
        
        # Format data
        trends = {}
        for item in results:
            date = item['_id']['date']
            category = item['_id']['category']
            count = item['count']
            
            if date not in trends:
                trends[date] = {}
            trends[date][category] = count
        
        return jsonify({
            'trends': trends
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/category-distribution', methods=['GET'])
def get_category_distribution():
    """Get issue distribution by category"""
    try:
        issue_model = Issue(current_app.db)
        stats = issue_model.get_statistics()
        
        return jsonify({
            'distribution': stats['by_category']
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/resolution-time', methods=['GET'])
def get_resolution_time():
    """Get average resolution time by category"""
    try:
        issue_model = Issue(current_app.db)
        
        pipeline = [
            {
                '$match': {
                    'status': 'Resolved',
                    'resolved_at': {'$exists': True}
                }
            },
            {
                '$project': {
                    'category': 1,
                    'resolution_time': {
                        '$subtract': ['$resolved_at', '$created_at']
                    }
                }
            },
            {
                '$group': {
                    '_id': '$category',
                    'avg_resolution_time': {'$avg': '$resolution_time'},
                    'count': {'$sum': 1}
                }
            }
        ]
        
        results = list(issue_model.collection.aggregate(pipeline))
        
        # Convert milliseconds to days
        resolution_times = {}
        for item in results:
            category = item['_id']
            avg_time_ms = item['avg_resolution_time']
            avg_time_days = avg_time_ms / (1000 * 60 * 60 * 24)
            
            resolution_times[category] = {
                'days': round(avg_time_days, 2),
                'count': item['count']
            }
        
        return jsonify({
            'resolution_times': resolution_times
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500