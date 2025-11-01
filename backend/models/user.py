from datetime import datetime
from bson import ObjectId
import bcrypt

class User:
    def __init__(self, db):
        self.collection = db.users
        self._ensure_indexes()
    
    def _ensure_indexes(self):
        self.collection.create_index('email', unique=True)
        self.collection.create_index('phone', unique=True, sparse=True)
    
    def create_user(self, data):
        """Create a new user"""
        user = {
            'name': data['name'],
            'email': data['email'],
            'password': self._hash_password(data['password']),
            'phone': data.get('phone'),
            'role': data.get('role', 'citizen'),  # citizen or admin
            'location': data.get('location', {}),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow(),
            'is_active': True,
            'profile_image': data.get('profile_image'),
            'verified': False,
            'notifications_enabled': True
        }
        
        result = self.collection.insert_one(user)
        user['_id'] = str(result.inserted_id)
        return user
    
    def find_by_email(self, email):
        """Find user by email"""
        user = self.collection.find_one({'email': email})
        if user:
            user['_id'] = str(user['_id'])
        return user
    
    def find_by_id(self, user_id):
        """Find user by ID"""
        try:
            user = self.collection.find_one({'_id': ObjectId(user_id)})
            if user:
                user['_id'] = str(user['_id'])
            return user
        except:
            return None
    
    def verify_password(self, email, password):
        """Verify user password"""
        user = self.find_by_email(email)
        if not user:
            return False
        
        return bcrypt.checkpw(
            password.encode('utf-8'),
            user['password'].encode('utf-8')
        )
    
    def update_user(self, user_id, data):
        """Update user information"""
        data['updated_at'] = datetime.utcnow()
        self.collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': data}
        )
        return self.find_by_id(user_id)
    
    def _hash_password(self, password):
        """Hash password using bcrypt"""
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
        return hashed.decode('utf-8')
    
    def get_all_users(self, role=None, skip=0, limit=50):
        """Get all users with optional role filter"""
        query = {}
        if role:
            query['role'] = role
        
        users = list(self.collection.find(query).skip(skip).limit(limit))
        for user in users:
            user['_id'] = str(user['_id'])
            user.pop('password', None)  # Remove password from response
        
        return users