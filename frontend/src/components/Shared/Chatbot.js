import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Minimize2 } from 'lucide-react';
import './Shared.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: 'Hi! I\'m your JanSetu assistant. How can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getBotResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('report') || lowerMessage.includes('issue')) {
      return 'To report an issue, click on "Report Issue" in the navigation menu. You can add photos, location, and description. Our AI will automatically categorize it for you!';
    } else if (lowerMessage.includes('track')) {
      return 'You can track all your reported issues in the "Track Issues" section. You\'ll see real-time updates as your issue moves through different stages: Reported → Assigned → In Progress → Resolved.';
    } else if (lowerMessage.includes('status') || lowerMessage.includes('stage')) {
      return 'Issues go through 4 stages:\n1. Reported - Your issue is logged\n2. Assigned - Sent to the appropriate department\n3. In Progress - Work is being done\n4. Resolved - Issue is fixed!\n\nYou\'ll receive notifications at each stage.';
    } else if (lowerMessage.includes('category') || lowerMessage.includes('type')) {
      return 'We handle these categories:\n• Potholes - Road damage\n• Garbage - Waste management\n• Streetlights - Lighting issues\n• Water Leakage - Pipe/drainage problems\n• Other - Miscellaneous issues\n\nOur AI can auto-categorize based on your description!';
    } else if (lowerMessage.includes('upvote') || lowerMessage.includes('vote')) {
      return 'You can upvote issues to show they affect you too! This helps prioritize which problems to solve first. Just click the upvote button on any issue.';
    } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Hello! Welcome to JanSetu. I can help you with:\n• Reporting issues\n• Tracking status\n• Understanding the system\n• General questions\n\nWhat would you like to know?';
    } else if (lowerMessage.includes('help')) {
      return 'I can assist you with:\n• How to report an issue\n• Tracking your issues\n• Understanding issue statuses\n• Categories and types\n• Upvoting issues\n\nWhat specific help do you need?';
    } else {
      return 'I\'m here to help! You can ask me about:\n• Reporting issues\n• Tracking complaints\n• Status updates\n• Issue categories\n• How the system works\n\nWhat would you like to know?';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = {
      type: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = {
        type: 'bot',
        text: getBotResponse(input),
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const quickActions = [
    'How to report an issue?',
    'Track my issues',
    'Issue categories',
    'What are the statuses?'
  ];

  const handleQuickAction = (action) => {
    setInput(action);
  };

  return (
    <>
      {/* Chatbot Button */}
      {!isOpen && (
        <button className="chatbot-button" onClick={() => setIsOpen(true)}>
          <MessageSquare size={24} />
          <span className="chatbot-badge">AI</span>
        </button>
      )}

      {/* Chatbot Window */}
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <MessageSquare size={20} />
              <div>
                <h3>JanSetu Assistant</h3>
                <span className="chatbot-status">Online</span>
              </div>
            </div>
            <div className="chatbot-header-actions">
              <button onClick={() => setIsOpen(false)} className="chatbot-action-btn">
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((message, index) => (
              <div key={index} className={`chat-message ${message.type}`}>
                <div className="message-content">
                  <p className="message-text">{message.text}</p>
                  <span className="message-time">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="chat-message bot">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="chatbot-quick-actions">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  className="quick-action-btn"
                  onClick={() => handleQuickAction(action)}
                >
                  {action}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="chatbot-input-form">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="chatbot-input"
            />
            <button type="submit" className="chatbot-send-btn" disabled={!input.trim()}>
              <Send size={20} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;