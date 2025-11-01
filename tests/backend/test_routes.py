import pytest
import json
from app import app, db

@pytest.fixture
def client():
    app.config['TESTING'] = True
    app.config['MONGO_URI'] = 'mongodb://localhost:27017/jansetu_test'
    
    with app.test_client() as client:
        yield client
    
    # Cleanup
    db.users.delete_many({})
    db.issues.delete_many({})

def test_health_check(client):
    """Test health check endpoint"""
    response = client.get('/api/health')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['status'] == 'healthy'

def test_register_user(client):
    """Test user registration"""
    response = client.post('/api/auth/register', 
        json={
            'name': 'Test User',
            'email': 'test@example.com',
            'password': 'password123',
            'phone': '1234567890'
        })
    assert response.status_code == 201
    data = json.loads(response.data)
    assert 'access_token' in data
    assert data['user']['email'] == 'test@example.com'

def test_login_user(client):
    """Test user login"""
    # Register first
    client.post('/api/auth/register',
        json={
            'name': 'Test User',
            'email': 'test@example.com',
            'password': 'password123'
        })
    
    # Login
    response = client.post('/api/auth/login',
        json={
            'email': 'test@example.com',
            'password': 'password123'
        })
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'access_token' in data

def test_create_issue(client):
    """Test issue creation"""
    # Register and login
    register_response = client.post('/api/auth/register',
        json={
            'name': 'Test User',
            'email': 'test@example.com',
            'password': 'password123'
        })
    token = json.loads(register_response.data)['access_token']
    
    # Create issue
    response = client.post('/api/issues/',
        data={
            'title': 'Test Issue',
            'description': 'Test description',
            'category': 'Pothole',
            'latitude': '22.5726',
            'longitude': '88.3639',
            'address': 'Test Address'
        },
        headers={'Authorization': f'Bearer {token}'})
    
    assert response.status_code == 201
    data = json.loads(response.data)
    assert data['issue']['title'] == 'Test Issue'

def test_get_issues(client):
    """Test getting all issues"""
    response = client.get('/api/issues/')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert 'issues' in data

def test_unauthorized_access(client):
    """Test unauthorized access to protected routes"""
    response = client.get('/api/issues/my-issues')
    assert response.status_code == 401