
import React, { useState, useEffect, useRef } from 'react';
import { User, UserRole } from '../types';
import { getGeneralSupport } from '../services/geminiService';
import { Send, Sparkles, User as UserIcon, HelpCircle, Terminal, Zap, FileText, ChevronRight, Mic, Briefcase, Code } from 'lucide-react';

interface SkillSyncSupportProps {
    user: User;
}

const SUGGESTED_PROMPTS = {
    [UserRole.BUSINESS]: [
        "How do I post a job?",
        "Explain the smart contract feature.",
        "How do I top up my wallet?",
        "Draft a project scope for a Fintech App.",
        "Best practices for hiring freelancers?"
    ],
    [UserRole.FREELANCER]: [
        "How do I verify my skills?",
        "Tips to improve my profile score.",
        "Draft a proposal for a React job.",
        "Where can I find my active licenses?",
        "Explain the platform fees."
    ],
    [UserRole.ADMIN]: [
        "Overview of user statistics.",
        "Platform health check.",
        "Recent transactions log."
    ],
    [UserRole.GUEST]: [
        "What is SkillSync?",
        "How do I sign up?"
    ]
};

const SkillSyncSupport: React.FC<SkillSyncSupportProps> = ({ user }) => {
    const [messages, setMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
        { role: 'ai', text: `Hello ${user.name}! I am SkillSync AI. I can help you navigate the platform, draft content, or answer technical questions. How can I assist you today?` }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (text: string = input) => {
        if (!text.trim()) return;

        // Add user message
        const newHistory = [...messages, { role: 'user' as const, text }];
        setMessages(newHistory);
        setInput('');
        setIsLoading(true);

        // Get AI Response
        const response = await getGeneralSupport(text, user, newHistory);
        
        setMessages(prev => [...prev, { role: 'ai', text: response }]);
        setIsLoading(false);
    };

    const handleVoiceInput = () => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert("Voice not supported.");
            return;
        }
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.start();
        
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
        };
    };

    return (
        <div className="h-full md:h-[calc(100vh-8rem)] flex gap-6">
            
            {/* Main Chat Interface */}
            <div className="flex-1 flex flex-col bg-skill-800 border border-skill-700 rounded-2xl overflow-hidden shadow-2xl relative">
                {/* Header */}
                <div className="p-4 border-b border-skill-700 bg-skill-900/80 backdrop-blur-sm flex justify-between items-center z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
                            <Sparkles className="text-white" size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">SkillSync Intelligence</h2>
                            <p className="text-xs text-skill-400">Powered by Gemini 2.5 Flash</p>
                        </div>
                    </div>
                    <div className="text-xs bg-skill-800 border border-skill-600 px-2 py-1 rounded text-skill-300">
                        {user.role} Mode
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar bg-skill-900/30">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex gap-3 max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1 ${msg.role === 'user' ? 'bg-skill-700' : 'bg-purple-900/50 border border-purple-500/30'}`}>
                                    {msg.role === 'user' ? <UserIcon size={14} className="text-skill-300"/> : <Sparkles size={14} className="text-purple-400"/>}
                                </div>
                                
                                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-md ${
                                    msg.role === 'user' 
                                    ? 'bg-skill-700 text-white rounded-tr-none' 
                                    : 'bg-[#1e293b] text-skill-100 rounded-tl-none border border-skill-700'
                                }`}>
                                    <div className="markdown-content" dangerouslySetInnerHTML={{ 
                                        __html: msg.text.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code class="bg-black/30 px-1 rounded font-mono text-xs">$1</code>') 
                                    }} />
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {isLoading && (
                        <div className="flex justify-start">
                             <div className="flex gap-3 max-w-[75%]">
                                <div className="w-8 h-8 rounded-full bg-purple-900/50 border border-purple-500/30 flex-shrink-0 flex items-center justify-center mt-1">
                                    <Sparkles size={14} className="text-purple-400 animate-pulse"/>
                                </div>
                                <div className="bg-[#1e293b] border border-skill-700 p-4 rounded-2xl rounded-tl-none flex gap-1 items-center h-10">
                                    <span className="w-1.5 h-1.5 bg-skill-500 rounded-full animate-bounce"></span>
                                    <span className="w-1.5 h-1.5 bg-skill-500 rounded-full animate-bounce delay-100"></span>
                                    <span className="w-1.5 h-1.5 bg-skill-500 rounded-full animate-bounce delay-200"></span>
                                </div>
                             </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-skill-800 border-t border-skill-700">
                    <div className="relative flex items-center gap-2">
                        <button onClick={handleVoiceInput} className="p-3 bg-skill-700 hover:bg-skill-600 text-white rounded-xl transition-colors">
                            <Mic size={20} />
                        </button>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Ask anything..."
                            className="flex-1 bg-skill-900 border border-skill-600 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 resize-none h-[50px] custom-scrollbar"
                        />
                        <button 
                            onClick={() => handleSend()} 
                            disabled={!input.trim() || isLoading}
                            className={`p-3 rounded-xl transition-all ${(!input.trim() || isLoading) ? 'bg-skill-700 text-skill-500 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20'}`}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                    <p className="text-[10px] text-center text-skill-500 mt-2">
                        SkillSync AI can make mistakes. Please verify critical information.
                    </p>
                </div>
            </div>

            {/* Sidebar: Quick Actions & Tips (Desktop) */}
            <div className="hidden lg:flex w-80 flex-col gap-4">
                
                {/* Quick Prompts */}
                <div className="bg-skill-800 border border-skill-700 rounded-2xl p-4">
                    <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                        <Zap size={16} className="text-yellow-500"/> Suggested Actions
                    </h3>
                    <div className="space-y-2">
                        {(SUGGESTED_PROMPTS[user.role] || SUGGESTED_PROMPTS[UserRole.GUEST]).map((prompt, i) => (
                            <button 
                                key={i}
                                onClick={() => handleSend(prompt)}
                                className="w-full text-left p-3 rounded-xl bg-skill-900/50 hover:bg-skill-700 border border-skill-700/50 hover:border-skill-500 transition-all text-xs text-skill-200 flex items-center justify-between group"
                            >
                                {prompt}
                                <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity text-skill-500"/>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Contextual Help */}
                <div className="bg-skill-800 border border-skill-700 rounded-2xl p-4 flex-1">
                    <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                        <HelpCircle size={16} className="text-blue-400"/> Platform Guide
                    </h3>
                    <div className="space-y-4">
                        <div className="flex gap-3 items-start p-2 hover:bg-skill-700/30 rounded-lg transition-colors cursor-pointer" onClick={() => handleSend("Tell me about the Coding Environment features.")}>
                            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                                <Code size={18} />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">Coding Environment</h4>
                                <p className="text-[10px] text-skill-400 mt-1">Multi-language IDE, AI Audit, and instant execution.</p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start p-2 hover:bg-skill-700/30 rounded-lg transition-colors cursor-pointer" onClick={() => handleSend("How does the Smart Contract system work?")}>
                            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                                <FileText size={18} />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">Smart Contracts</h4>
                                <p className="text-[10px] text-skill-400 mt-1">Auto-generated agreements with escrow protection.</p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start p-2 hover:bg-skill-700/30 rounded-lg transition-colors cursor-pointer" onClick={() => handleSend("Explain how to post a job effectively.")}>
                             <div className="p-2 bg-green-500/10 rounded-lg text-green-400">
                                <Briefcase size={18} />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">Marketplace</h4>
                                <p className="text-[10px] text-skill-400 mt-1">Hiring best practices and commission structure.</p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start p-2 hover:bg-skill-700/30 rounded-lg transition-colors cursor-pointer" onClick={() => handleSend("What can I do in the terminal?")}>
                             <div className="p-2 bg-orange-500/10 rounded-lg text-orange-400">
                                <Terminal size={18} />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold text-white">Terminal Commands</h4>
                                <p className="text-[10px] text-skill-400 mt-1">Supported shell commands and git integration.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SkillSyncSupport;
