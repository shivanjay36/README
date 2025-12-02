import React, { useState, useRef, useEffect } from 'react';
import { ragQuery } from '../api';
import './ChatAssistant.css';

function ChatAssistant({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm your Ocean Intelligence Assistant. Ask me anything about ocean parameters, fish habitats, Argo floats, or water quality!",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await ragQuery(input);
      const assistantMessage = {
        role: 'assistant',
        content: response.answer || 'I apologize, but I could not find relevant information.',
        context: response.context || [],
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please make sure the backend is running and try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="chat-assistant">
      <div className="chat-header">
        <div className="chat-title">
          <span className="chat-icon">🤖</span>
          <h3>Ocean Intelligence Assistant</h3>
        </div>
        <button className="chat-close-btn" onClick={onClose}>×</button>
      </div>

      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`chat-message ${msg.role}`}>
            <div className="message-content">
              {msg.role === 'assistant' && (
                <span className="message-avatar">🤖</span>
              )}
              <div className="message-bubble">
                <p>{msg.content}</p>
                {msg.context && msg.context.length > 0 && (
                  <details className="message-context">
                    <summary>View sources ({msg.context.length})</summary>
                    {msg.context.map((ctx, i) => (
                      <div key={i} className="context-item">
                        {ctx}
                      </div>
                    ))}
                  </details>
                )}
                <span className="message-time">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="chat-message assistant">
            <div className="message-content">
              <span className="message-avatar">🤖</span>
              <div className="message-bubble loading">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSend}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about ocean parameters, fish habitats, or Argo floats..."
          className="chat-input"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()} className="chat-send-btn">
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}

export default ChatAssistant;

