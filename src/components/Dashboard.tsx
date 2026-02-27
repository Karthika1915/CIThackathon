import React, { useState, useEffect } from 'react';
import { BadgeCheck, Github, Linkedin, Star, GitFork, Award, LayoutGrid, Users, Loader2, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { UserProfile } from '../types';
import SkillBadge from './SkillBadge';
import { searchUsersBySkill } from '../services/githubService';

interface DashboardProps {
    user: UserProfile;
    onUserClick?: (username: string) => void;
    hideSuggestions?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onUserClick, hideSuggestions = false }) => {
    const [suggestions, setSuggestions] = useState<UserProfile[]>([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (user.verifiedSkills.length > 0) {
                setLoadingSuggestions(true);
                const sortedSkills = [...user.verifiedSkills].sort((a, b) => b.score - a.score);
                const topSkill = sortedSkills[0].name;
                const results = await searchUsersBySkill(topSkill, 4);
                setSuggestions(results.filter(u => u.username !== user.username).slice(0, 3));
                setLoadingSuggestions(false);
            }
        };
        fetchSuggestions();
    }, [user.username, user.verifiedSkills.length]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Profile Overview Card */}
            <div className="glass-panel p-6 sm:p-10 rounded-[48px] flex flex-col md:flex-row gap-10 items-center md:items-start group transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
                    <ShieldCheck className="w-56 h-56 text-blue-900" />
                </div>

                <div className="relative flex-shrink-0">
                    <img
                        src={user.avatarUrl}
                        alt={user.username}
                        className="w-32 h-32 sm:w-44 sm:h-44 rounded-[40px] object-cover border-4 border-white shadow-2xl transition-transform group-hover:scale-105"
                    />
                    <div className="absolute -bottom-3 -right-3 bg-blue-600 p-2.5 rounded-2xl border-4 border-white shadow-xl group-hover:scale-110 transition-transform">
                        <BadgeCheck className="w-6 h-6 text-white" />
                    </div>
                </div>

                <div className="flex-1 text-center md:text-left z-10">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-5 mb-4">
                        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tighter">{user.name}</h1>
                        <div className="flex items-center gap-2">
                            <span className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em] bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100 shadow-sm">@{user.username}</span>
                            {user.linkedinUrl && (
                                <a
                                    href={user.linkedinUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 bg-[#0077b5]/10 text-[#0077b5] rounded-full border border-[#0077b5]/20 hover:bg-[#0077b5]/20 transition-all"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Linkedin className="w-4 h-4" />
                                </a>
                            )}
                        </div>
                    </div>
                    <p className="text-slate-500 max-w-xl mb-10 leading-relaxed font-bold text-sm sm:text-base">{user.bio}</p>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                        {[
                            { label: 'Trust Score', val: user.competencyScore, color: 'text-blue-600', liquid: 'liquid-button' },
                            { label: 'Global Rank', val: `#${user.rank}`, color: 'text-purple-600', liquid: 'liquid-button-purple' },
                            { label: 'Impact', val: user.projects.length, color: 'text-emerald-600', liquid: 'liquid-button-mint' },
                            { label: 'Verified', val: user.verifiedSkills.length, color: 'text-orange-600', liquid: 'liquid-button-peach' }
                        ].map((stat, i) => (
                            <div key={i} className={`${stat.liquid} p-5 text-left border border-white/60 group/stat shadow-sm hover:bg-white/40 transition-all`}>
                                <span className="block text-slate-400 text-[10px] uppercase tracking-[0.2em] font-black mb-1 group-hover/stat:text-slate-600 transition-colors">{stat.label}</span>
                                <span className={`text-2xl font-black ${stat.color} tabular-nums drop-shadow-sm`}>{stat.val}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Verified Skills Column */}
                <div className="lg:col-span-2 space-y-10">
                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                                <Award className="w-6 h-6 text-blue-500" />
                                <span className="uppercase tracking-tighter">Verified Expertise</span>
                            </h2>
                            <div className="h-px flex-1 bg-slate-200 ml-8 hidden sm:block"></div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {user.verifiedSkills.map(skill => (
                                <SkillBadge key={skill.id} name={skill.name} score={skill.score} className="active:scale-[0.98] transition-all cursor-pointer" />
                            ))}
                        </div>
                    </section>

                    {/* Collaborative Suggestions */}
                    {!hideSuggestions && (
                        <section className="space-y-6">
                            <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                                <Zap className="w-6 h-6 text-purple-600" />
                                <span className="uppercase tracking-tighter">Rapid Collaboration</span>
                            </h2>

                            {loadingSuggestions ? (
                                <div className="flex items-center gap-3 py-10 justify-center glass-panel rounded-[32px] border-dashed border border-white/5 text-slate-500 italic text-sm">
                                    <Loader2 className="w-5 h-5 animate-spin text-purple-500" />
                                    Scanning global talent pool...
                                </div>
                            ) : suggestions.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {suggestions.map((s, idx) => (
                                        <div
                                            key={s.username}
                                            onClick={() => onUserClick?.(s.username)}
                                            className={`${idx % 3 === 0 ? 'liquid-button-purple' : idx % 3 === 1 ? 'liquid-button-mint' : 'liquid-button-peach'} p-5 group cursor-pointer border border-white shadow-lg overflow-hidden relative hover:bg-white/40 transition-all active:scale-[0.98]`}
                                        >
                                            <div className="absolute top-0 right-0 p-4 opacity-[0.2] group-hover:scale-110 transition-transform">
                                                <Users className={`w-12 h-12 ${idx % 3 === 0 ? 'text-purple-600' : idx % 3 === 1 ? 'text-emerald-600' : 'text-orange-600'}`} />
                                            </div>
                                            <div className="flex items-center gap-4 mb-5 relative z-10">
                                                <img src={s.avatarUrl} className="w-12 h-12 rounded-[14px] transition-transform group-hover:scale-105 shadow-md border border-white/40" alt={s.username} />
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <h4 className={`text-[13px] font-black uppercase tracking-tight ${idx % 3 === 0 ? 'text-purple-600' : idx % 3 === 1 ? 'text-emerald-600' : 'text-orange-600'}`}>{s.name}</h4>
                                                        {s.linkedinUrl && <Linkedin className="w-3 h-3 text-[#0077b5]" />}
                                                    </div>
                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">@{s.username}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-widest text-slate-600 relative z-10">
                                                <span>Trust Index: {s.competencyScore}</span>
                                                <ArrowRight className={`w-4 h-4 group-hover:translate-x-1 transition-transform ${idx % 3 === 0 ? 'text-purple-600' : idx % 3 === 1 ? 'text-emerald-600' : 'text-orange-600'}`} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-10 border border-white/5 rounded-[32px] bg-white/[0.01] text-center">
                                    <p className="text-xs text-slate-600 font-bold uppercase tracking-widest">More contributors available as you build your profile</p>
                                </div>
                            )}
                        </section>
                    )}
                </div>

                {/* Project History Column */}
                <aside className="space-y-6">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                        <LayoutGrid className="w-6 h-6 text-slate-400" />
                        <span className="uppercase tracking-tighter">Provenance</span>
                    </h2>
                    <div className="space-y-4">
                        {user.projects.slice(0, 5).map(project => (
                            <a
                                key={project.id}
                                href={project.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block p-6 rounded-[32px] bg-white border border-white shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all group overflow-hidden relative active:scale-[0.98]"
                            >
                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <Github className="w-12 h-12" />
                                </div>
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-widest text-[11px] truncate pr-8">{project.title}</h4>
                                    <BadgeCheck className="w-4 h-4 text-blue-500/50 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                                </div>
                                <p className="text-[11px] text-slate-500 line-clamp-2 mb-8 font-bold leading-relaxed group-hover:text-slate-600 transition-colors h-9">{project.description || "Experimental repository"}</p>
                                <div className="flex items-center gap-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                    <div className="flex items-center gap-1.5 group-hover:text-amber-500 transition-colors">
                                        <Star className="w-3.5 h-3.5" />
                                        {project.stars || 0}
                                    </div>
                                    <div className="flex items-center gap-1.5 group-hover:text-blue-500 transition-colors">
                                        <GitFork className="w-3.5 h-3.5" />
                                        {project.forks || 0}
                                    </div>
                                    <span className="text-[9px] font-black text-blue-600/60 group-hover:text-blue-600 ml-auto transition-colors px-2 py-0.5 bg-blue-50 rounded-lg">{project.role}</span>
                                </div>
                            </a>
                        ))}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Dashboard;
