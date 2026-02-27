import React from 'react';
import { BadgeCheck, Github, Linkedin, Star, ArrowRight, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface CompactUserCardProps {
    user: UserProfile;
}

const CompactUserCard: React.FC<CompactUserCardProps> = ({ user }) => {
    return (
        <div className="glass-panel p-6 rounded-[32px] group transition-all relative overflow-hidden h-full flex flex-col hover:scale-[1.02] cursor-pointer active:scale-95">
            <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity">
                <ShieldCheck className="w-24 h-24 text-blue-900" />
            </div>

            <div className="flex items-start gap-4 mb-6 relative z-10">
                <div className="relative flex-shrink-0">
                    <img
                        src={user.avatarUrl}
                        alt={user.username}
                        className="w-20 h-20 rounded-[24px] object-cover border-2 border-white shadow-lg transition-transform group-hover:scale-105"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-blue-600 p-1.5 rounded-xl border-2 border-white shadow-md group-hover:scale-110 transition-transform">
                        <BadgeCheck className="w-4 h-4 text-white" />
                    </div>
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="text-xl font-black text-slate-900 truncate group-hover:text-blue-600 transition-colors uppercase tracking-tight leading-tight">{user.name}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">@{user.username}</span>
                        {user.linkedinUrl && (
                            <div className="p-1 bg-[#0077b5]/10 text-[#0077b5] rounded-full border border-[#0077b5]/20">
                                <Linkedin className="w-3 h-3" />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <p className="text-slate-500 text-xs font-bold line-clamp-2 mb-6 leading-relaxed relative z-10 flex-grow">
                {user.bio || "Technical contributor in the discovery network with verified provenance."}
            </p>

            <div className="grid grid-cols-2 gap-3 relative z-10 mt-auto">
                <div className="liquid-button p-3 text-left bg-white/40">
                    <span className="block text-slate-400 text-[8px] uppercase tracking-[0.3em] font-black mb-0.5">Trust Score</span>
                    <span className="text-sm font-black text-blue-600 tabular-nums">{user.competencyScore}</span>
                </div>
                <div className="liquid-button p-3 text-left bg-white/40">
                    <span className="block text-slate-400 text-[8px] uppercase tracking-[0.3em] font-black mb-0.5">Impact</span>
                    <span className="text-sm font-black text-emerald-600 tabular-nums">{user.projects?.length || 0}</span>
                </div>
            </div>

            <div className="mt-5 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-t border-slate-100/50 pt-4">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-amber-500/80">
                        <Star className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{user.totalStars || 0}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-500/80">
                        <Github className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{user.projects?.length || 0}</span>
                    </div>
                </div>
                <div className="flex items-center gap-2 text-blue-600 group-hover:translate-x-1 transition-transform">
                    <span className="text-[8px]">View Node</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                </div>
            </div>
        </div>
    );
};

export default CompactUserCard;
