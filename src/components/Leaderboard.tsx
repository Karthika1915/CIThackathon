import React from 'react';
import { Trophy, Medal, Star, Target, Crown, ChevronRight, Filter } from 'lucide-react';
import { UserProfile } from '../types';
import { getTopPerformers } from '../utils/rankingEngine';

interface LeaderboardProps {
    users: UserProfile[];
}

const Leaderboard: React.FC<LeaderboardProps> = ({ users }) => {
    const globalTop = [...users].sort((a, b) => b.competencyScore - a.competencyScore);
    const top3 = globalTop.slice(0, 3);
    const theRest = globalTop.slice(3);

    const categories = ['AI/ML', 'Web3', 'Backend', 'Frontend', 'Cybersecurity', 'Mobile'];

    if (users.length === 0) {
        return (
            <div className="py-24 text-center glass-panel rounded-[48px] border-dashed border-2 border-slate-200 animate-in fade-in zoom-in duration-500">
                <Trophy className="w-16 h-16 text-slate-300 mx-auto mb-6" />
                <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter">The Arena is Empty</h3>
                <p className="text-slate-500 max-w-sm mx-auto font-bold leading-relaxed">Search for users in the Talent Explorer to analyze their profiles and see them appear here.</p>
            </div>
        );
    }

    return (
        <div className="space-y-16 animate-in fade-in duration-700">
            {/* Top 3 Performers Hero Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-16 md:gap-x-8 items-end max-w-5xl mx-auto pt-16 px-4">
                {/* Purple - Rank 2 */}
                {top3[1] && (
                    <div className="order-2 md:order-1 liquid-button-purple p-8 rounded-[40px] text-center relative group hover:shadow-2xl transition-all cursor-pointer active:scale-95 shadow-xl shadow-purple-500/10 border border-white/40 hover:bg-white/40">
                        <div className="absolute -top-14 left-1/2 -translate-x-1/2">
                            <div className="relative">
                                <img src={top3[1].avatarUrl} className="w-28 h-28 rounded-[28px] border-4 border-white shadow-2xl group-hover:scale-105 transition-transform" alt="rank 2" />
                                <div className="absolute -bottom-2 -right-2 bg-purple-600 p-2.5 rounded-2xl border-4 border-white shadow-xl">
                                    <Medal className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </div>
                        <div className="mt-14">
                            <h3 className="text-xl font-black text-purple-600 group-hover:text-purple-700 transition-colors uppercase tracking-tight truncate px-2">{top3[1].name}</h3>
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1 mb-5 leading-none">@{top3[1].username}</p>
                            <div className="bg-purple-50/50 text-purple-600 py-3 rounded-2xl font-black text-xl border border-purple-100/50 tabular-nums shadow-inner backdrop-blur-sm">
                                {top3[1].competencyScore} PTS
                            </div>
                        </div>
                    </div>
                )}

                {/* Gold - Rank 1 */}
                {top3[0] && (
                    <div className="order-1 md:order-2 glass-panel p-12 rounded-[56px] text-center relative group transition-all md:scale-110 cursor-pointer active:scale-[1.05] z-10 shadow-2xl shadow-blue-500/10">
                        <div className="absolute -top-20 left-1/2 -translate-x-1/2">
                            <div className="relative">
                                <div className="absolute -top-12 left-1/2 -translate-x-1/2 animate-bounce-subtle">
                                    <Crown className="w-12 h-12 text-yellow-500 drop-shadow-[0_0_10px_rgba(234,179,8,0.4)]" />
                                </div>
                                <img src={top3[0].avatarUrl} className="w-36 h-36 rounded-[40px] border-4 border-yellow-400 shadow-2xl group-hover:scale-105 transition-transform" alt="rank 1" />
                                <div className="absolute -bottom-3 -right-3 bg-yellow-400 p-3 rounded-[20px] border-4 border-white shadow-xl">
                                    <Trophy className="w-6 h-6 text-white" />
                                </div>
                            </div>
                        </div>
                        <div className="mt-20">
                            <h3 className="text-2xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tighter truncate px-2">{top3[0].name}</h3>
                            <p className="text-slate-400 text-[11px] font-black uppercase tracking-widest mt-1 mb-8 leading-none">@{top3[0].username}</p>
                            <div className="liquid-button-primary py-5 rounded-3xl font-black text-4xl tabular-nums shadow-xl">
                                {top3[0].competencyScore}
                            </div>
                        </div>
                    </div>
                )}

                {/* Peach - Rank 3 */}
                {top3[2] && (
                    <div className="order-3 liquid-button-peach p-8 rounded-[40px] text-center relative group hover:shadow-2xl transition-all cursor-pointer active:scale-95 shadow-xl shadow-orange-500/10 border border-white/40 hover:bg-white/40">
                        <div className="absolute -top-14 left-1/2 -translate-x-1/2">
                            <div className="relative">
                                <img src={top3[2].avatarUrl} className="w-28 h-28 rounded-[28px] border-4 border-white shadow-2xl group-hover:scale-105 transition-transform" alt="rank 3" />
                                <div className="absolute -bottom-2 -right-2 bg-orange-600 p-2.5 rounded-2xl border-4 border-white shadow-xl">
                                    <Medal className="w-5 h-5 text-white" />
                                </div>
                            </div>
                        </div>
                        <div className="mt-14">
                            <h3 className="text-xl font-black text-orange-600 group-hover:text-orange-700 transition-colors uppercase tracking-tight truncate px-2">{top3[2].name}</h3>
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1 mb-5 leading-none">@{top3[2].username}</p>
                            <div className="bg-orange-50/50 text-orange-600 py-3 rounded-2xl font-black text-xl border border-orange-100/50 tabular-nums shadow-inner backdrop-blur-sm">
                                {top3[2].competencyScore} PTS
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
                {/* Domain Rankings */}
                <div className="lg:col-span-2 space-y-8">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                        <Target className="w-6 h-6 text-blue-500" />
                        Domain Experts
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {categories.map(category => {
                            const topInCategory = getTopPerformers(users, category, 1)[0];
                            return (
                                <div key={category} className="liquid-button-mint p-6 group cursor-pointer border border-white/40 shadow-md relative overflow-hidden hover:bg-white/40 transition-all">
                                    <div className="absolute top-0 right-0 p-4 opacity-[0.2] group-hover:scale-110 transition-transform">
                                        <Star className="w-16 h-16 text-emerald-600" />
                                    </div>
                                    <div className="flex justify-between items-start mb-6 uppercase tracking-widest relative z-10">
                                        <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 text-[9px] font-black border border-emerald-100 shadow-sm backdrop-blur-md">
                                            {category}
                                        </span>
                                        <Star className="w-4 h-4 text-emerald-600/40 group-hover:text-emerald-600 group-hover:scale-110 transition-all" />
                                    </div>
                                    {topInCategory ? (
                                        <div className="flex items-center gap-4 relative z-10">
                                            <img src={topInCategory.avatarUrl} className="w-12 h-12 rounded-[14px] border-2 border-white shadow-md group-hover:scale-105 transition-transform" alt="top" />
                                            <div className="min-w-0 flex-1">
                                                <h4 className="text-emerald-600 font-black leading-none mb-1.5 group-hover:text-emerald-700 transition-colors truncate uppercase tracking-tight text-[13px]">{topInCategory.name}</h4>
                                                <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest tabular-nums leading-none">{topInCategory.competencyScore} POINTS</p>
                                            </div>
                                            <ChevronRight className="w-4 h-4 text-emerald-600/50 ml-auto group-hover:text-emerald-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
                                        </div>
                                    ) : (
                                        <p className="text-slate-400 text-[9px] font-black italic uppercase tracking-[0.2em] flex items-center gap-2 mt-2">
                                            <Filter className="w-3 h-3" />
                                            Scanning for nodes...
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Global List */}
                <div className="space-y-8">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                        <Medal className="w-6 h-6 text-purple-600" />
                        Network Standing
                    </h2>
                    <div className="space-y-3">
                        {theRest.length > 0 ? theRest.slice(0, 8).map((participant, idx) => (
                            <div key={participant.id} className="flex items-center gap-4 p-4 rounded-[20px] bg-white/40 border border-white/60 hover:shadow-lg transition-all cursor-pointer active:scale-[0.98] group shadow-sm">
                                <span className="text-slate-300 font-black text-xs w-6 group-hover:text-purple-600 transition-colors tabular-nums">#{idx + 4}</span>
                                <img src={participant.avatarUrl} className="w-11 h-11 rounded-2xl transition-transform group-hover:scale-105 shadow-md border-2 border-white" alt="user" />
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-slate-900 font-black text-sm truncate group-hover:text-blue-600 transition-colors uppercase tracking-tight">{participant.name}</h4>
                                    <p className="text-slate-400 text-[9px] font-black uppercase tracking-widest mt-0.5 leading-none">{participant.verifiedSkills[0]?.category || 'Developer'}</p>
                                </div>
                                <div className="text-right flex-shrink-0 pl-3">
                                    <span className="block text-slate-900 font-black text-sm tabular-nums leading-none mb-1">{participant.competencyScore}</span>
                                    <span className="block text-[8px] font-black text-blue-500 uppercase tracking-widest">VERIFIED</span>
                                </div>
                            </div>
                        )) : (
                            <div className="p-16 border border-slate-100 rounded-[48px] bg-white text-center border-dashed">
                                <p className="text-[10px] text-slate-300 font-black uppercase tracking-[0.3em]">Expansion in progress</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
