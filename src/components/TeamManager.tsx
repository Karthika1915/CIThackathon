import React, { useState, useEffect, useRef } from 'react';
import { Plus, Users, Shield, MessageSquare, Check, X, LayoutGrid, Award, Activity, Users2, ChevronRight, Send, Paperclip, MoreVertical, ShieldAlert } from 'lucide-react';
import { Team, UserProfile } from '../types';
import { calculateTeamTrustScore } from '../utils/rankingEngine';

interface Message {
    id: string;
    sender: string;
    text: string;
    time: string;
    isMe: boolean;
}

interface TeamManagerProps {
    teams: Team[];
    invitations: { id: string, teamName: string, from: string, type: 'incoming' | 'outgoing' }[];
    onCreateTeam: (name: string, description: string) => void;
    onAcceptInvite: (id: string) => void;
    currentUser: UserProfile;
}

const TeamManager: React.FC<TeamManagerProps> = ({ teams, invitations, onCreateTeam, onAcceptInvite, currentUser }) => {
    const [isCreating, setIsCreating] = useState(false);
    const [activeChatTeam, setActiveChatTeam] = useState<Team | null>(null);
    const [newName, setNewName] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [chatMessages, setChatMessages] = useState<Record<string, Message[]>>({});
    const [newMessage, setNewMessage] = useState('');
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (activeChatTeam) {
            scrollToBottom();
        }
    }, [chatMessages, activeChatTeam]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newName && newDesc) {
            onCreateTeam(newName, newDesc);
            setNewName('');
            setNewDesc('');
            setIsCreating(false);
        }
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChatTeam) return;

        const newMsg: Message = {
            id: Date.now().toString(),
            sender: currentUser.name,
            text: newMessage,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isMe: true
        };

        setChatMessages(prev => ({
            ...prev,
            [activeChatTeam.id]: [...(prev[activeChatTeam.id] || []), newMsg]
        }));
        setNewMessage('');

        // Simulate response
        setTimeout(() => {
            const response: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'Squad Intelligence',
                text: 'Transmission received. Coordinating with nodes.',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isMe: false
            };
            setChatMessages(prev => ({
                ...prev,
                [activeChatTeam.id]: [...(prev[activeChatTeam.id] || []), response]
            }));
        }, 1500);
    };

    const incomingInvites = invitations.filter(inv => inv.type === 'incoming');
    const outgoingInvites = invitations.filter(inv => inv.type === 'outgoing');

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="text-center md:text-left">
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 flex items-center justify-center md:justify-start gap-4 uppercase tracking-tighter">
                        <Users className="w-10 h-10 text-blue-500" />
                        <span>Team Collaboration</span>
                    </h2>
                    <p className="text-slate-500 mt-3 font-bold max-w-xl mx-auto md:mx-0 leading-relaxed">Manage your squads and pending invitations.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="w-full md:w-auto liquid-button-mint px-10 py-4 text-xs shadow-xl shadow-emerald-500/10 flex items-center justify-center gap-3 transition-transform active:scale-95"
                >
                    <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
                    Initialize New Team
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Active Teams */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Activity className="w-4 h-4 text-purple-500" />
                            Active Squads ({teams.length})
                        </h3>
                        {teams.length > 0 && <div className="h-px flex-1 bg-white/5 ml-4"></div>}
                    </div>

                    {teams.length === 0 ? (
                        <div className="p-12 border-2 border-dashed border-white/5 rounded-[40px] text-center bg-white/[0.01]">
                            <div className="bg-white/5 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                <Users className="w-8 h-8 text-slate-700" />
                            </div>
                            <h4 className="text-lg font-black text-white uppercase tracking-tight mb-2">The Roster is Clear</h4>
                            <p className="text-slate-500 text-sm font-medium mb-8 max-w-xs mx-auto leading-relaxed">You haven't joined any squads yet. Build your own or wait for invites.</p>
                            <button onClick={() => setIsCreating(true)} className="text-blue-500 font-black text-xs uppercase tracking-widest hover:text-blue-400 transition-colors flex items-center gap-2 mx-auto active:scale-95">
                                Start a team now <ChevronRight className="w-3 h-3" />
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6">
                            {teams.map(team => (
                                <div key={team.id} className="glass-panel p-8 sm:p-10 rounded-[48px] border border-white hover:shadow-2xl transition-all group overflow-hidden relative shadow-lg shadow-slate-200/50">
                                    <div className="absolute top-0 right-0 p-10 opacity-[0.05] group-hover:opacity-[0.08] transition-opacity">
                                        <Users2 className="w-40 h-40 text-blue-900" />
                                    </div>
                                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-10 relative z-10">
                                        <div className="min-w-0 flex-1">
                                            <h4 className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight truncate">{team.name}</h4>
                                            <p className="text-slate-500 text-sm font-bold mt-2 leading-relaxed max-w-lg">{team.description}</p>
                                        </div>
                                        <div className="bg-purple-50 px-5 py-2.5 rounded-2xl border border-purple-100 shadow-sm flex-shrink-0">
                                            <span className="text-purple-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 leading-none">
                                                <Award className="w-4 h-4" />
                                                Squad Trust: {calculateTeamTrustScore([currentUser])}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 sm:gap-8 pt-8 border-t border-slate-100 relative z-10">
                                        <div className="flex -space-x-3">
                                            <div className="w-11 h-11 rounded-2xl bg-purple-500/10 border-4 border-white flex items-center justify-center text-[12px] font-black text-purple-600 shadow-xl backdrop-blur-xl">
                                                {currentUser.name.charAt(0)}
                                            </div>
                                            <div className="w-11 h-11 rounded-2xl bg-slate-100/50 border-4 border-white flex items-center justify-center text-[12px] font-black text-slate-400 italic shadow-md backdrop-blur-xl">
                                                +
                                            </div>
                                        </div>
                                        <div className="hidden sm:block h-8 w-px bg-slate-100"></div>
                                        <button
                                            onClick={() => setActiveChatTeam(team)}
                                            className="text-[11px] font-black text-slate-400 hover:text-purple-600 uppercase tracking-widest transition-colors flex items-center gap-3 active:scale-95"
                                        >
                                            <MessageSquare className="w-4.5 h-4.5" />
                                            Communication
                                        </button>
                                        <button className="sm:ml-auto w-full sm:w-auto text-[11px] font-black text-purple-600 hover:text-purple-700 uppercase tracking-widest transition-colors active:scale-95 py-3 sm:py-0 bg-purple-500/5 sm:bg-transparent rounded-xl sm:rounded-none flex justify-center items-center px-6 sm:px-0">
                                            Manage Roster
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Sent Invitations */}
                    {outgoingInvites.length > 0 && (
                        <div className="pt-8 space-y-6">
                            <div className="flex items-center gap-4">
                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] whitespace-nowrap">Outgoing Transmissions ({outgoingInvites.length})</h4>
                                <div className="h-px flex-1 bg-white/5"></div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {outgoingInvites.map(inv => (
                                    <div key={inv.id} className="bg-white/40 border border-white/60 p-5 rounded-2xl flex items-center justify-between group hover:shadow-md transition-all shadow-sm">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center border border-orange-100">
                                                <Users className="w-5 h-5 text-orange-500" />
                                            </div>
                                            <div>
                                                <span className="block text-xs font-black text-slate-900 group-hover:text-orange-600 cursor-pointer transition-colors uppercase tracking-tight">@{inv.from}</span>
                                                <span className="block text-[9px] font-black text-orange-400 uppercase tracking-widest mt-0.5">Awaiting Sync</span>
                                            </div>
                                        </div>
                                        <button className="p-2 hover:bg-red-50 rounded-xl transition-all active:scale-90 group/cancel">
                                            <X className="w-4 h-4 text-slate-300 group-hover/cancel:text-red-500" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Invitations/Requests Column */}
                <div className="space-y-8">
                    <div className="flex items-center gap-4">
                        <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] whitespace-nowrap">
                            <Award className="w-4 h-4 mr-2 inline" />
                            Incoming ({incomingInvites.length})
                        </h3>
                        <div className="h-px flex-1 bg-white/5"></div>
                    </div>

                    <div className="space-y-4">
                        {incomingInvites.map(inv => (
                            <div key={inv.id} className="liquid-button p-6 border border-white group relative overflow-hidden shadow-md">
                                <div className="absolute top-0 right-0 p-6 opacity-[0.06] rotate-12 group-hover:scale-110 transition-transform">
                                    <Shield className="w-16 h-16 text-blue-900" />
                                </div>
                                <div className="flex items-center gap-4 mb-6 z-10 relative">
                                    <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 shadow-sm">
                                        <Shield className="w-5 h-5 text-blue-600" />
                                    </div>
                                    <div className="min-w-0">
                                        <h5 className="text-[15px] font-black text-slate-900 uppercase tracking-tight truncate pr-4 leading-none">{inv.teamName}</h5>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2 leading-none">Invited by <span className="text-blue-600">@{inv.from}</span></p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3 z-10 relative">
                                    <button
                                        onClick={() => onAcceptInvite(inv.id)}
                                        className="liquid-button-primary py-3 text-[10px] shadow-lg shadow-blue-500/10 transition-transform active:scale-95"
                                    >
                                        Accept
                                    </button>
                                    <button className="bg-slate-50/50 hover:bg-white/60 text-slate-400 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 border border-white/60 backdrop-blur-xl shadow-sm">
                                        Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                        {incomingInvites.length === 0 && (
                            <div className="p-10 border border-white/5 rounded-[32px] bg-white/[0.01] text-center border-dashed">
                                <p className="text-xs text-slate-700 font-black uppercase tracking-widest">No pending transmissions</p>
                            </div>
                        )}
                    </div>

                    {/* Stats Surface */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-white p-8 rounded-[40px] space-y-6 relative overflow-hidden group shadow-lg shadow-blue-500/5">
                        <div className="absolute -bottom-10 -right-10 p-10 opacity-[0.08] group-hover:scale-110 transition-transform">
                            <Activity className="w-32 h-32 text-blue-900" />
                        </div>
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] relative z-10">Network Intelligence</h4>
                        <div className="space-y-4 relative z-10">
                            {[
                                { label: 'Active Nodes', val: '1,240+', color: 'text-slate-900' },
                                { label: 'Network Gravity', val: '742 pts', color: 'text-blue-600' },
                                { label: 'Squad Velocity', val: '94%', color: 'text-indigo-600' }
                            ].map((stat, idx) => (
                                <div key={idx} className="flex justify-between items-center group/item cursor-default">
                                    <span className="text-[13px] font-bold text-slate-500 group-hover/item:text-slate-900 transition-colors uppercase tracking-tight">{stat.label}</span>
                                    <span className={`text-[15px] font-black ${stat.color} tabular-nums`}>{stat.val}</span>
                                </div>
                            ))}
                            <div className="h-2 bg-white/50 rounded-full overflow-hidden mt-8 shadow-inner border border-white">
                                <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 w-3/4 rounded-full shadow-[0_0_12px_rgba(37,99,235,0.3)]"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Team Modal - Re-tuned for mobile */}
            {isCreating && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-white/60 backdrop-blur-3xl animate-in fade-in duration-300">
                    <div className="glass-panel w-full max-w-lg p-10 rounded-[56px] border border-white shadow-[0_32px_128px_rgba(0,0,0,0.1)] animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h3 className="text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-2">Assemble Squad</h3>
                                <p className="text-slate-500 text-[13px] font-bold">Define your mission and recruit talent.</p>
                            </div>
                            <button onClick={() => setIsCreating(false)} className="p-4 bg-slate-50 hover:bg-slate-100 rounded-[24px] transition-all active:scale-90 flex-shrink-0 border border-slate-100">
                                <X className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-10">
                            <div className="space-y-4">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] pl-1">Tactical Name</label>
                                <input
                                    autoFocus
                                    type="text"
                                    value={newName}
                                    onChange={(e) => setNewName(e.target.value)}
                                    placeholder="e.g. Protocol 7"
                                    className="w-full liquid-input py-5 px-8 text-base font-black text-slate-900 transition-all placeholder:text-slate-200 shadow-inner"
                                />
                            </div>
                            <div className="space-y-4">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] pl-1">Mission Pitch</label>
                                <textarea
                                    value={newDesc}
                                    onChange={(e) => setNewDesc(e.target.value)}
                                    placeholder="Describe the objective and required expertise..."
                                    rows={4}
                                    className="w-full liquid-input py-6 px-8 text-base font-bold text-slate-900 transition-all resize-none placeholder:text-slate-200 shadow-inner"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full liquid-button-primary py-6 text-[13px] shadow-2xl shadow-blue-500/20 transition-all active:scale-[0.98]"
                            >
                                Deploy Squad
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Squad Communication Interface - Responsive Drawer/Modal */}
            {activeChatTeam && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-white/40 backdrop-blur-3xl animate-in fade-in duration-300">
                    <div className="bg-white sm:glass-panel w-full max-w-2xl h-[92vh] sm:h-[80vh] sm:rounded-[48px] border-t sm:border border-white flex flex-col overflow-hidden animate-in slide-in-from-bottom-12 duration-500 shadow-[0_32px_128px_rgba(0,0,0,0.15)]">
                        {/* Chat Header */}
                        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white relative z-10">
                            <div className="flex items-center gap-5">
                                <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 shadow-sm">
                                    <MessageSquare className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1.5">{activeChatTeam.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Comm Link</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setActiveChatTeam(null)} className="p-3 text-slate-300 hover:text-slate-900 transition-colors bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-100">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar bg-slate-50/30 backdrop-blur-inner">
                            {(chatMessages[activeChatTeam.id] || [
                                { id: '0', sender: 'System', text: `Welcome to ${activeChatTeam.name} communication channel. Secure link established.`, time: 'INITIAL', isMe: false }
                            ]).map((msg) => (
                                <div key={msg.id} className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                                    <div className={`flex items-center gap-2 mb-2 px-1 ${msg.isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{msg.sender}</span>
                                        <span className="text-[8px] font-bold text-slate-300 tracking-tighter">{msg.time}</span>
                                    </div>
                                    <div className={`max-w-[85%] px-6 py-4 rounded-[28px] text-[15px] font-bold leading-relaxed shadow-sm ${msg.isMe
                                        ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-500/10'
                                        : 'bg-white text-slate-700 border border-white rounded-tl-none shadow-lg shadow-slate-200/5'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-8 border-t border-slate-100 bg-white relative z-10">
                            <form onSubmit={handleSendMessage} className="relative flex items-center gap-4">
                                <button type="button" className="p-4 text-slate-300 hover:text-blue-600 transition-colors bg-slate-50 rounded-[20px] border border-slate-100">
                                    <Paperclip className="w-6 h-6" />
                                </button>
                                <div className="relative flex-1 group">
                                    <input
                                        type="text"
                                        autoFocus
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Transmit data to squad..."
                                        className="w-full liquid-input py-5 pl-8 pr-16 text-base font-bold text-slate-900 transition-all shadow-inner"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-3.5 liquid-button-primary shadow-xl shadow-blue-500/20 active:scale-95 disabled:opacity-30"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                            </form>
                            <div className="mt-6 flex items-center justify-center gap-8 opacity-40">
                                <div className="flex items-center gap-2">
                                    <ShieldAlert className="w-4 h-4 text-slate-400" />
                                    <span className="text-[9px] font-black uppercase tracking-widest">End-to-End Encrypted</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-slate-400" />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Low Latency Link</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeamManager;
