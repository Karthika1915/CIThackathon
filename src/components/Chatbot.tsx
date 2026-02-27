import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Sparkles, Shield } from 'lucide-react';
import { getGroqChatResponse } from '../services/groqService';

const Chatbot: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ id: string; text: string; sender: 'ai' | 'user'; time: string }[]>([
        {
            id: '1',
            text: "Welcome to TRACE. I am your AI tactical assistant. How can I help you navigate the gravity of the technical network today?",
            sender: 'ai',
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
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

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = {
            id: Date.now().toString(),
            text: input.trim(),
            sender: 'user' as const,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        const aiResponse = await getGroqChatResponse(userMsg.text);

        const aiMsg = {
            id: (Date.now() + 1).toString(),
            text: aiResponse,
            sender: 'ai' as const,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, aiMsg]);
        setIsLoading(false);
    };

    return (
        <div className="fixed bottom-6 right-6 z-[200]">
            {/* Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="group relative p-5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 rounded-[28px] shadow-2xl shadow-purple-500/20 transition-all active:scale-95 animate-bounce-subtle border border-white/60 backdrop-blur-2xl"
                >
                    <div className="absolute inset-0 rounded-[28px] bg-purple-400 animate-ping opacity-10 group-hover:opacity-20 transition-opacity"></div>
                    <MessageSquare className="w-7 h-7 relative z-10" />
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-white"></div>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="glass-panel w-[90vw] sm:w-[420px] h-[550px] sm:h-[650px] rounded-[56px] border border-white shadow-[0_32px_128px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden animate-in slide-in-from-bottom-12 fade-in duration-500">
                    {/* Header */}
                    <div className="p-8 bg-white border-b border-slate-100 flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-50 rounded-2xl border border-purple-100 shadow-sm">
                                <Bot className="w-6 h-6 text-purple-600" />
                            </div>
                            <div>
                                <h3 className="text-[15px] font-black text-slate-900 uppercase tracking-tighter leading-none mb-1.5">TRACE AI</h3>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Comm Link</span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-3 text-slate-300 hover:text-slate-900 transition-colors bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-100"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-slate-50/30 backdrop-blur-inner group/msg">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                                <div className={`flex items-center gap-2 mb-2 px-1 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                    {msg.sender === 'ai' && <Sparkles className="w-3.5 h-3.5 text-blue-400" />}
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                        {msg.sender === 'ai' ? 'Tactical Assistant' : 'Operator'}
                                    </span>
                                    <span className="text-[8px] font-bold text-slate-300 tracking-tighter">{msg.time}</span>
                                </div>
                                <div className={`max-w-[85%] px-6 py-4 rounded-[28px] text-[15px] font-bold leading-relaxed shadow-sm ${msg.sender === 'user'
                                    ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-500/10'
                                    : 'bg-white text-slate-700 border border-white rounded-tl-none shadow-lg shadow-slate-200/5'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex flex-col items-start animate-pulse">
                                <div className="flex items-center gap-2 mb-2 px-1">
                                    <Bot className="w-3.5 h-3.5 text-blue-400" />
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Synthesizing...</span>
                                </div>
                                <div className="bg-white border border-white px-8 py-4 rounded-[28px] rounded-tl-none flex items-center gap-3 shadow-lg shadow-slate-200/5">
                                    <Loader2 className="w-4.5 h-4.5 text-blue-500 animate-spin" />
                                    <span className="text-[13px] text-slate-400 font-bold italic">Processing transmission...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-8 border-t border-slate-100 bg-white relative z-10">
                        <form onSubmit={handleSend} className="relative flex items-center gap-4">
                            <div className="relative flex-1 group">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Enter transmission..."
                                    className="w-full liquid-input py-5 pl-8 pr-16 text-base font-bold text-slate-900 transition-all shadow-inner"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || isLoading}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-3.5 liquid-button-purple shadow-xl shadow-purple-500/20 active:scale-95 disabled:opacity-30"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </form>
                        <div className="mt-6 flex items-center justify-between px-1">
                            <div className="flex items-center gap-2.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                <Shield className="w-3.5 h-3.5 text-blue-500/30" />
                                <span>End-to-End Encryption</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                <span>Secure Link</span>
                                <Sparkles className="w-3.5 h-3.5 text-purple-500/30" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chatbot;
