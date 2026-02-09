import { useState, useRef, useEffect } from 'react';
import { assistantAPI } from '../services/api';
import { useFilters } from '../context/FilterContext';
import './ChatAssistant.css';

function ChatAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            content: "Hi! 👋 I'm your AI job search assistant. I can help you search jobs, apply filters, or answer questions about the app. Try saying:\n• \"Show remote React jobs\"\n• \"Only full-time positions\"\n• \"How does matching work?\""
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const { applyActions } = useFilters();

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setLoading(true);

        try {
            const conversationHistory = messages.map(m => ({
                role: m.role,
                content: m.content
            }));

            const response = await assistantAPI.chat(userMessage, conversationHistory);
            const { message, actions } = response.data;

            // Apply filter actions to UI
            if (actions && actions.length > 0) {
                applyActions(actions);
            }

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: message,
                actions: actions
            }]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.'
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Chat Bubble Button */}
            <button
                className={`chat-bubble ${isOpen ? 'open' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? '✕' : '🤖'}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="chat-window">
                    <div className="chat-header">
                        <span className="chat-title">🤖 AI Assistant</span>
                        <span className="chat-status">
                            {loading ? '⏳ Thinking...' : '🟢 Online'}
                        </span>
                    </div>

                    <div className="chat-messages">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`message ${msg.role}`}
                            >
                                <div className="message-content">
                                    {msg.content.split('\n').map((line, i) => (
                                        <p key={i}>{line}</p>
                                    ))}
                                    {msg.actions && msg.actions.length > 0 && (
                                        <div className="action-badge">
                                            ✓ Updated filters
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="message assistant">
                                <div className="message-content typing">
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="chat-input-form" onSubmit={handleSubmit}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask me anything..."
                            disabled={loading}
                        />
                        <button type="submit" disabled={loading || !input.trim()}>
                            ➤
                        </button>
                    </form>
                </div>
            )}
        </>
    );
}

export default ChatAssistant;
