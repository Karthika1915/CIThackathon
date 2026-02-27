import React, { useState } from 'react';
import { Trophy, Filter, Plus, Search, CheckCircle2, ChevronRight, Loader2, Users, Send, BookOpen, Star, GitFork, ExternalLink, Activity, Target, Github } from 'lucide-react';
import { DomainCategory, UserProfile } from '../types';
import { searchUsersBySkill, searchRepositoriesByTopic, searchUsersByQuery } from '../services/githubService';
import { calculateCompetencyScore } from '../utils/rankingEngine';

interface TeamBuilderProps {
    availableUsers: UserProfile[];
    onInvite: (user: UserProfile) => void;
}

export const TeamBuilder: React.FC<TeamBuilderProps> = ({ availableUsers: initialUsers, onInvite }) => {
    const [viewMode, setViewMode] = useState<'contributors' | 'repositories'>('contributors');
    const [selectedCategory, setSelectedCategory] = useState<DomainCategory | 'All'>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [searching, setSearching] = useState(false);
    const [userResults, setUserResults] = useState<UserProfile[]>(initialUsers);
    const [repoResults, setRepoResults] = useState<any[]>([]);
    const [viewedUsers, setViewedUsers] = useState<string[]>([]);

    const handleRealTimeSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;

        setSearching(true);
        try {
            if (viewMode === 'contributors') {
                // Try specific search first
                let results = await searchUsersByQuery(searchQuery.trim());

                // If not many results, try skill search too
                if (results.length < 2) {
                    const skillResults = await searchUsersBySkill(searchQuery.trim());
                    results = [...results, ...skillResults];
                }

                const combined = [...results, ...initialUsers].reduce((acc: UserProfile[], curr) => {
                    if (!acc.find(u => u.username === curr.username)) {
                        // Ensure score is calculated for new results
                        if (curr.competencyScore === 0) {
                            curr.competencyScore = calculateCompetencyScore(curr);
                        }
                        acc.push(curr);
                    }
                    return acc;
                }, []);
                setUserResults(combined);
            } else {
                const repos = await searchRepositoriesByTopic(searchQuery.trim());
                setRepoResults(repos);
            }
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setSearching(false);
        }
    };

    const handleViewClick = (user: UserProfile) => {
        onInvite(user);
        setViewedUsers([...viewedUsers, user.username]);
        window.open(`https://github.com/${user.username}`, '_blank');
    };

    const categories: (DomainCategory | 'All')[] = ['All', 'AI/ML', 'Web3', 'Backend', 'Frontend', 'Cybersecurity', 'Mobile', 'Data Science'];

    const filteredUsers = userResults.filter(user => {
        const matchesCategory = selectedCategory === 'All' ||
            user.verifiedSkills.some(skill => skill.category === selectedCategory);
        return matchesCategory;
    });

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header section with Search */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="text-center md:text-left">
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 flex items-center justify-center md:justify-start gap-4 uppercase tracking-tighter">
                        {viewMode === 'contributors' ? <Users className="w-10 h-10 text-emerald-500" /> : <BookOpen className="w-10 h-10 text-orange-500" />}
                        <span>{viewMode === 'contributors' ? "Talent Explorer" : "Domain Explorer"}</span>
                    </h2>
                    <p className="text-slate-500 mt-3 font-bold max-w-xl mx-auto md:mx-0 leading-relaxed">
                        {viewMode === 'contributors' ? "Discover real-time verified contributors and find partners by username or expertise." : "Explore high-impact public repositories for research and collaboration."}
                    </p>
                </div>

                <div className="flex flex-col items-center md:items-end gap-6">
                    <div className="flex bg-white/40 p-1.5 rounded-[22px] border border-white/60 shadow-inner">
                        <button
                            onClick={() => setViewMode('contributors')}
                            className={`px-6 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${viewMode === 'contributors' ? 'bg-emerald-500/10 text-emerald-600 shadow-md border border-white backdrop-blur-xl' : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            Contributors
                        </button>
                        <button
                            onClick={() => setViewMode('repositories')}
                            className={`px-6 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${viewMode === 'repositories' ? 'bg-orange-500/10 text-orange-600 shadow-md border border-white backdrop-blur-xl' : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            Repositories
                        </button>
                    </div>
                    <form onSubmit={handleRealTimeSearch} className="relative w-full max-w-md group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={viewMode === 'contributors' ? "User, skill, or expertise..." : "Topic or research area..."}
                            className="w-full liquid-input py-4 pl-12 pr-36 text-sm font-black text-slate-900 transition-all placeholder:text-slate-300 shadow-inner"
                        />
                        <button
                            type="submit"
                            disabled={searching || !searchQuery.trim()}
                            className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${viewMode === 'contributors' ? 'liquid-button-mint' : 'liquid-button-peach'} active:scale-95 disabled:opacity-50 px-6 py-2.5 rounded-[18px] text-[10px] font-black transition-all uppercase tracking-widest shadow-xl`}
                        >
                            {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Verify list"}
                        </button>
                    </form>
                </div>
            </div>

            {viewMode === 'contributors' && (
                <>
                    {/* Filter Chips - Horizontally scrollable on mobile */}
                    <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-3 -mx-4 px-4 mask-fade-edges">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`flex-shrink-0 px-6 py-2.5 rounded-2xl text-[10px] font-black transition-all border uppercase tracking-[0.2em] active:scale-95 ${selectedCategory === cat
                                    ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20'
                                    : 'bg-white border-white text-slate-500 hover:text-slate-900 shadow-sm'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Users Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredUsers.map(user => (
                            <div key={user.username} className="glass-panel p-6 rounded-[32px] border border-white/5 hover:border-blue-500/30 transition-all group relative overflow-hidden active:scale-[0.98]">
                                <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity rotate-12">
                                    <Target className="w-32 h-32" />
                                </div>

                                <div className="flex items-center gap-5 mb-10 relative z-10">
                                    <img src={user.avatarUrl} className="w-16 h-16 rounded-[24px] object-cover border-4 border-white shadow-xl transition-transform group-hover:scale-105" alt={user.name} />
                                    <div className="min-w-0 flex-1">
                                        <h4 className="font-black text-lg text-slate-900 leading-tight group-hover:text-emerald-600 transition-colors uppercase tracking-tight truncate">{user.name}</h4>
                                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none">@{user.username}</span>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <span className="block text-2xl font-black text-slate-900 leading-none mb-1 tabular-nums group-hover:text-blue-600 transition-colors">{user.competencyScore}</span>
                                        <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">Trust Index</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2.5 mb-10 relative z-10">
                                    {user.verifiedSkills.slice(0, 3).map(skill => (
                                        <span key={skill.id} className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:border-blue-200 group-hover:bg-blue-50/50 transition-all shadow-sm">
                                            {skill.name}
                                        </span>
                                    ))}
                                    {user.verifiedSkills.length > 3 && (
                                        <span className="px-2 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest italic leading-none">
                                            +{user.verifiedSkills.length - 3} more
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-slate-100 relative z-10">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="w-4.5 h-4.5 text-blue-500/40 group-hover:text-blue-500 transition-colors" />
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Verified Hub</span>
                                    </div>
                                    <button
                                        onClick={() => handleViewClick(user)}
                                        disabled={viewedUsers.includes(user.username)}
                                        className={`flex items-center gap-2.5 px-6 py-2.5 rounded-2xl text-[10px] font-black transition-all uppercase tracking-widest group/btn active:scale-95 disabled:scale-100 ${viewedUsers.includes(user.username)
                                            ? 'bg-emerald-50 text-emerald-500 border border-emerald-100 cursor-default'
                                            : 'liquid-button group-hover:text-blue-600'
                                            }`}
                                    >
                                        {viewedUsers.includes(user.username) ? (
                                            <>Viewed <CheckCircle2 className="w-3.5 h-3.5" /></>
                                        ) : (
                                            <>View <Github className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" /></>
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {viewMode === 'repositories' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {repoResults.map(repo => (
                        <a
                            key={repo.id}
                            href={repo.url}
                            target="_blank"
                            rel="noreferrer"
                            className="glass-panel p-8 rounded-[40px] border border-white/5 hover:border-indigo-500/30 transition-all group relative overflow-hidden block active:scale-[0.98]"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div className="min-w-0 flex-1 pr-4">
                                    <h4 className="text-xl font-black text-white group-hover:text-indigo-400 transition-colors uppercase tracking-tight truncate">{repo.title}</h4>
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1 block">by @{repo.owner}</span>
                                </div>
                                <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/10 flex-shrink-0">
                                    <BookOpen className="w-5 h-5 text-indigo-400" />
                                </div>
                            </div>

                            <p className="text-sm text-slate-500 mb-8 line-clamp-2 leading-relaxed h-10 font-medium">{repo.description || "Experimental technical repository."}</p>

                            <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                <div className="flex items-center gap-5">
                                    <div className="flex items-center gap-2 font-black text-[11px] text-slate-400">
                                        <Star className="w-4 h-4 text-yellow-500/80 group-hover:text-yellow-500 transition-colors" />
                                        {repo.stars.toLocaleString()}
                                    </div>
                                    <div className="flex items-center gap-2 font-black text-[11px] text-slate-400">
                                        <GitFork className="w-4 h-4 text-blue-500/80 group-hover:text-blue-500 transition-colors" />
                                        {repo.forks.toLocaleString()}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-1.5 bg-indigo-500/10 rounded-xl border border-indigo-500/10">
                                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{repo.language || "Native"}</span>
                                    <ExternalLink className="w-3 h-3 text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                </div>
                            </div>
                        </a>
                    ))}
                    {repoResults.length === 0 && !searching && (
                        <div className="col-span-full py-24 text-center glass-panel rounded-[48px] border-dashed border-2 border-white/5">
                            <Activity className="w-16 h-16 text-slate-800 mx-auto mb-6" />
                            <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Begin Research</h3>
                            <p className="text-slate-500 text-sm font-medium max-w-xs mx-auto leading-relaxed">Search for technical domains to discover high-gravity open source projects.</p>
                        </div>
                    )}
                </div>
            )}

            {(viewMode === 'contributors' ? filteredUsers.length : repoResults.length) === 0 && !searching && searchQuery && (
                <div className="py-24 text-center glass-panel rounded-[48px] border-dashed border-2 border-white/5">
                    <Filter className="w-16 h-16 text-slate-800 mx-auto mb-6" />
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">No nodes found</h3>
                    <p className="text-slate-500 text-sm font-medium">Try a broader term or check your spelling for "{searchQuery}".</p>
                </div>
            )}
        </div>
    );
};

export default TeamBuilder;
