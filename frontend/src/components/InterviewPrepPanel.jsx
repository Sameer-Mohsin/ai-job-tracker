import { useState } from 'react';
import { assistantAPI } from '../services/api';
import './InterviewPrepPanel.css';

function InterviewPrepPanel({ job, onClose }) {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeQuestion, setActiveQuestion] = useState(null);

    const generateQuestions = async () => {
        setLoading(true);

        try {
            const response = await assistantAPI.chat(
                `Generate interview preparation questions for this position:
                
Job Title: ${job.title}
Company: ${job.company}
Description: ${job.description || 'Software developer position'}

Please provide:
1. 5 Technical/skill-based questions relevant to the role
2. 3 Behavioral questions (STAR format)
3. 2 Questions the candidate should ask the interviewer

Format as JSON array with objects containing: 
{
  "question": "The question text",
  "type": "technical" | "behavioral" | "ask-them",
  "tips": "Brief tips for answering"
}`
            );

            // Try to parse AI response as JSON
            try {
                const parsed = JSON.parse(response.data.response);
                setQuestions(parsed);
            } catch {
                // Fallback questions if AI doesn't return proper JSON
                setQuestions(getDefaultQuestions(job));
            }
        } catch {
            setQuestions(getDefaultQuestions(job));
        } finally {
            setLoading(false);
        }
    };

    const getDefaultQuestions = (job) => [
        { question: `Tell me about your experience with technologies relevant to ${job.title}`, type: 'technical', tips: 'Focus on specific projects and measurable outcomes' },
        { question: 'Describe a challenging technical problem you solved', type: 'technical', tips: 'Use the STAR method: Situation, Task, Action, Result' },
        { question: 'How do you stay updated with new technologies?', type: 'technical', tips: 'Mention specific resources, communities, or learning habits' },
        { question: 'Walk me through your approach to debugging complex issues', type: 'technical', tips: 'Demonstrate systematic thinking and tool usage' },
        { question: 'How do you handle code reviews?', type: 'technical', tips: 'Show you value feedback and collaboration' },
        { question: 'Tell me about a time you had to meet a tight deadline', type: 'behavioral', tips: 'Emphasize prioritization and communication' },
        { question: 'Describe a conflict with a team member and how you resolved it', type: 'behavioral', tips: 'Focus on professional resolution and learning' },
        { question: 'Give an example of when you took initiative', type: 'behavioral', tips: 'Show proactivity and leadership' },
        { question: `What does a typical day look like for this ${job.title} role?`, type: 'ask-them', tips: 'Shows interest in day-to-day responsibilities' },
        { question: `What are the biggest challenges facing the ${job.company} team right now?`, type: 'ask-them', tips: 'Demonstrates strategic thinking' }
    ];

    const getTypeIcon = (type) => {
        switch (type) {
            case 'technical': return '💻';
            case 'behavioral': return '🤝';
            case 'ask-them': return '❓';
            default: return '📝';
        }
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case 'technical': return 'Technical';
            case 'behavioral': return 'Behavioral';
            case 'ask-them': return 'Ask Interviewer';
            default: return 'Question';
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="interview-prep-panel" onClick={e => e.stopPropagation()}>
                <div className="panel-header">
                    <div>
                        <h3>🎯 Interview Preparation</h3>
                        <p>{job.title} at {job.company}</p>
                    </div>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="panel-body">
                    {questions.length === 0 && !loading && (
                        <div className="generate-prompt">
                            <div className="prompt-icon">🎤</div>
                            <h4>Prepare for Your Interview</h4>
                            <p>Generate personalized interview questions and tips based on this job.</p>
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={generateQuestions}
                            >
                                ✨ Generate Questions
                            </button>
                        </div>
                    )}

                    {loading && (
                        <div className="generating">
                            <div className="spinner"></div>
                            <p>Preparing your interview questions...</p>
                        </div>
                    )}

                    {questions.length > 0 && (
                        <div className="questions-list">
                            {['technical', 'behavioral', 'ask-them'].map(type => (
                                <div key={type} className="question-category">
                                    <h4>
                                        {getTypeIcon(type)} {getTypeLabel(type)} Questions
                                    </h4>
                                    {questions.filter(q => q.type === type).map((q, idx) => (
                                        <div
                                            key={idx}
                                            className={`question-item ${activeQuestion === `${type}-${idx}` ? 'expanded' : ''}`}
                                            onClick={() => setActiveQuestion(activeQuestion === `${type}-${idx}` ? null : `${type}-${idx}`)}
                                        >
                                            <div className="question-header">
                                                <span className="question-text">{q.question}</span>
                                                <span className="expand-icon">{activeQuestion === `${type}-${idx}` ? '−' : '+'}</span>
                                            </div>
                                            {activeQuestion === `${type}-${idx}` && (
                                                <div className="question-tips">
                                                    <strong>💡 Tips:</strong> {q.tips}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {questions.length > 0 && (
                    <div className="panel-footer">
                        <button
                            className="btn btn-secondary"
                            onClick={() => { setQuestions([]); generateQuestions(); }}
                        >
                            🔄 Regenerate
                        </button>
                        <div className="practice-tip">
                            💡 Click each question to see tips
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default InterviewPrepPanel;
