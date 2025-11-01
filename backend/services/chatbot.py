import random

class Chatbot:
    def __init__(self):
        self.responses = {
            'greetings': [
                'Hello! How can I help you with civic issues today?',
                'Hi there! I\'m here to assist you with JanSetu.',
                'Welcome to JanSetu! What can I help you with?'
            ],
            'report_issue': [
                'To report an issue, click on "Report Issue" and fill in the details with photos and location. Our AI will automatically categorize it!',
                'You can easily report issues by providing a title, description, location, and photos. I\'ll help categorize it for you!'
            ],
            'track_issue': [
                'You can track your reported issues in the "Track Issues" section. You\'ll see real-time updates on the status.',
                'All your issues are tracked in real-time. Check the tracking section to see progress updates!'
            ],
            'status_info': [
                'Issues go through these stages: Reported → Assigned → In Progress → Resolved. You\'ll receive notifications at each stage.',
                'Your issue moves from Reported to Assigned, then In Progress, and finally Resolved. We keep you updated throughout!'
            ],
            'default': [
                'I can help you with reporting issues, tracking complaints, or understanding the system. What would you like to know?',
                'I\'m here to assist with JanSetu. You can ask about reporting, tracking, or how the system works.'
            ]
        }
        
        self.keywords = {
            'greetings': ['hi', 'hello', 'hey', 'greetings'],
            'report_issue': ['report', 'submit', 'file', 'issue', 'complaint'],
            'track_issue': ['track', 'status', 'check', 'progress'],
            'status_info': ['status', 'stages', 'process', 'workflow']
        }
    
    def get_response(self, message):
        """Get chatbot response based on user message"""
        message = message.lower()
        
        # Check for keywords
        for intent, keywords in self.keywords.items():
            if any(keyword in message for keyword in keywords):
                return random.choice(self.responses[intent])
        
        # Default response
        return random.choice(self.responses['default'])
    
    def get_intent(self, message):
        """Determine user intent"""
        message = message.lower()
        
        for intent, keywords in self.keywords.items():
            if any(keyword in message for keyword in keywords):
                return intent
        
        return 'default'