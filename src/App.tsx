import { useState, useEffect } from 'react'
import { Trophy, Users, LayoutDashboard, Search, Globe, Loader2, AlertCircle, Medal, Group, Menu, X as CloseIcon } from 'lucide-react'
import Dashboard from './components/Dashboard'
import TeamBuilder from './components/TeamBuilder'
import Leaderboard from './components/Leaderboard'
import TeamManager from './components/TeamManager'
import { fetchGithubStats, searchUsersByDomain } from './services/githubService'
import { dbService } from './services/dbService'
import { calculateCompetencyScore } from './utils/rankingEngine'
import { UserProfile, Team } from './types'
import { VerifiedResume } from './components/VerifiedResume'
import Chatbot from './components/Chatbot'
import CompactUserCard from './components/CompactUserCard'
import Auth from './components/Auth'
import Landing from './components/Landing'
import { ArrowLeft, LogOut } from 'lucide-react'
import { searchHistoryService } from './utils/searchHistory'

function App() {
    const [activeTab, setActiveTab] = useState<'dashboard' | 'teambuilder' | 'leaderboard' | 'teams' | 'resume'>('dashboard');
    const [username, setUsername] = useState(dbService.getCurrentUser() || '');
    const [searchInput, setSearchInput] = useState('');
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
    const [allUsers, setAllUsers] = useState<UserProfile[]>(dbService.getUsers());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
    const [domainResults, setDomainResults] = useState<UserProfile[]>([]);
    const [isDomainSearch, setIsDomainSearch] = useState(false);
    const [currentDomain, setCurrentDomain] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(dbService.isAuthenticated());
    const [showAuth, setShowAuth] = useState(false);

    // Team Management State
    const [myTeams, setMyTeams] = useState<Team[]>(dbService.getTeams());
    const [invitations, setInvitations] = useState<{ id: string, teamName: string, from: string, type: 'incoming' | 'outgoing' }[]>([]);

    const analyzeUser = async (userToFetch: string, updateSession = true) => {
        setLoading(true);
        setError(null);
        setIsMobileSearchOpen(false);
        setIsDomainSearch(false);

        const recentSearches = searchHistoryService.getRecentSearches();
        if (recentSearches.includes(userToFetch)) {
            setLoading(false);
            setError("No new profiles available. Please try again later.");
            return;
        }

        try {
            const stats = await fetchGithubStats(userToFetch);
            if (stats) {
                const partialProfile: any = {
                    ...stats,
                    id: stats.username,
                    unverifiedSkills: [],
                    rank: Math.floor(Math.random() * 500) + 1
                };
                const score = calculateCompetencyScore(partialProfile);
                const finalProfile: UserProfile = { ...partialProfile, competencyScore: score };

                setUserProfile(finalProfile);
                dbService.saveUser(finalProfile);
                setAllUsers(dbService.getUsers());
                searchHistoryService.addRecentSearch(userToFetch);

                if (updateSession) {
                    dbService.setCurrentUser(userToFetch);
                    setUsername(userToFetch);
                    setCurrentUserProfile(finalProfile);
                }
            } else {
                setError('Could not fetch data for this user. Please check the username.');
            }
        } catch (err) {
            setError('An unexpected error occurred during analysis.');
        } finally {
            setLoading(false);
        }
    };

    const analyzeDomain = async (domain: string) => {
        setLoading(true);
        setError(null);
        setIsMobileSearchOpen(false);
        setIsDomainSearch(true);
        setCurrentDomain(domain);
        try {
            const results = await searchUsersByDomain(domain);
            if (results && results.length > 0) {
                const recentSearches = searchHistoryService.getRecentSearches();
                const newResults = results.filter(stats => !recentSearches.includes(stats.username));

                if (newResults.length === 0) {
                    setError("No new profiles available. Please try again later.");
                    setDomainResults([]);
                    setActiveTab('dashboard');
                    return;
                }

                const profilesWithScores = newResults.map(stats => {
                    const partialProfile: any = {
                        ...stats,
                        id: stats.username,
                        unverifiedSkills: [],
                        rank: Math.floor(Math.random() * 500) + 1
                    };
                    const score = calculateCompetencyScore(partialProfile);
                    return { ...partialProfile, competencyScore: score } as UserProfile;
                });
                setDomainResults(profilesWithScores);
                searchHistoryService.addRecentSearches(newResults.map(r => r.username));
                setActiveTab('dashboard');
            } else {
                setError('No top performers found for this domain.');
            }
        } catch (err) {
            setError('An error occurred during domain analysis.');
        } finally {
            setLoading(false);
        }
    };

    // Initial Session Restoration
    useEffect(() => {
        if (isAuthenticated) {
            const savedUser = dbService.getCurrentUser();
            if (savedUser) {
                setUsername(savedUser);
                analyzeUser(savedUser, true); // true to populate currentUserProfile on mount
            }
        }
        setInvitations([]);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchInput.trim()) {
            const query = searchInput.trim();
            // Simple heuristic to distinguish domain from username:
            // If it's a known domain category or a very common tech term, treat as domain
            const commonDomains = ['ai', 'ml', 'web3', 'frontend', 'backend', 'cybersecurity', 'mobile', 'devops', 'cloud', 'data', 'python', 'javascript', 'typescript', 'rust', 'go'];
            if (commonDomains.includes(query.toLowerCase()) || query.length < 4) {
                analyzeDomain(query);
            } else {
                analyzeUser(query, false); // Don't update session on search
            }
            setActiveTab('dashboard');
            setSearchInput('');
        }
    };

    const handleInvite = (user: UserProfile) => {
        const newInv = {
            id: Math.random().toString(36).substr(2, 9),
            teamName: myTeams[0]?.name || 'My New Squad',
            from: user.username,
            type: 'outgoing' as const
        };
        setInvitations(prev => [...prev, newInv]);
    };

    const handleCreateTeam = (name: string, description: string) => {
        const newTeam: Team = {
            id: Math.random().toString(36).substr(2, 9),
            name,
            description,
            ownerId: userProfile?.id || 'current-user',
            requirements: [],
            members: [{ userId: userProfile?.id || 'current-user', role: 'Owner' }]
        };
        dbService.saveTeam(newTeam);
        setMyTeams(dbService.getTeams());
    };

    const handleAcceptInvite = (id: string) => {
        setInvitations(prev => prev.filter(inv => inv.id !== id));
    };

    const handleLogin = (newUsername: string) => {
        dbService.login(newUsername);
        setIsAuthenticated(true);
        setUsername(newUsername);
        analyzeUser(newUsername);
    };

    const handleLogout = () => {
        dbService.logout();
        searchHistoryService.clearHistory();
        setIsAuthenticated(false);
        setShowAuth(false);
        setUserProfile(null);
        setCurrentUserProfile(null);
    };

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'teambuilder', label: 'Team Builder', icon: Users },
        { id: 'teams', label: 'My Squads', icon: Group },
        { id: 'leaderboard', label: 'Ranking', icon: Medal },
        { id: 'resume', label: 'Impact Report', icon: Globe }
    ];

    const resetToHome = () => {
        setIsDomainSearch(false);
        setActiveTab('dashboard');
        const current = dbService.getCurrentUser();
        if (current) {
            analyzeUser(current, false);
        }
    };

    if (!isAuthenticated) {
        if (!showAuth) {
            return <Landing onGetStarted={() => setShowAuth(true)} />;
        }
        return <Auth onLogin={handleLogin} initialMode="signup" />;
    }

    return (
        <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-500/30 relative overflow-x-hidden">
            {/* Ambient Background Glows */}
            <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 blur-[120px] rounded-full z-0"></div>
            <div className="fixed top-[20%] right-[-10%] w-[35%] h-[35%] bg-purple-400/10 blur-[120px] rounded-full z-0"></div>
            <div className="fixed bottom-[-10%] left-[10%] w-[30%] h-[30%] bg-emerald-400/10 blur-[120px] rounded-full z-0"></div>
            <div className="fixed bottom-[20%] right-[10%] w-[25%] h-[25%] bg-orange-400/10 blur-[120px] rounded-full z-0"></div>

            {/* Header & Navigation */}
            <nav className="border-b border-white/40 bg-white/30 backdrop-blur-2xl sticky top-0 z-50 shadow-sm shadow-slate-200/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2 rounded-xl shadow-lg shadow-blue-500/20 group cursor-pointer transition-transform hover:scale-105 active:scale-95">
                                <Trophy className="w-6 h-6 text-white drop-shadow-md" />
                            </div>
                            <div className="cursor-pointer" onClick={resetToHome}>
                                <span className="text-xl font-black tracking-tighter text-slate-900 block leading-none">TRACE</span>
                                <span className="text-[10px] font-bold text-blue-600 tracking-[0.2em] uppercase">Verified Skills</span>
                            </div>
                        </div>

                        {/* Desktop Nav */}
                        <div className="hidden md:flex items-center gap-1.5 bg-white/40 p-1.5 rounded-[22px] border border-white/60 shadow-inner">
                            {menuItems.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => tab.id === 'dashboard' ? resetToHome() : setActiveTab(tab.id as any)}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl text-[11px] font-black transition-all duration-300 active:scale-95 uppercase tracking-widest ${activeTab === tab.id
                                        ? tab.id === 'leaderboard' ? 'bg-purple-500/10 text-purple-600 shadow-lg shadow-purple-500/10 border border-white/60 backdrop-blur-xl'
                                            : tab.id === 'teambuilder' ? 'bg-emerald-500/10 text-emerald-600 shadow-lg shadow-emerald-500/10 border border-white/60 backdrop-blur-xl'
                                                : tab.id === 'resume' ? 'bg-orange-500/10 text-orange-600 shadow-lg shadow-orange-500/10 border border-white/60 backdrop-blur-xl'
                                                    : 'bg-blue-500/10 text-blue-600 shadow-lg shadow-blue-500/10 border border-white/60 backdrop-blur-xl'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/40'
                                        }`}
                                >
                                    <tab.icon className={`w-3.5 h-3.5 transition-transform ${activeTab === tab.id ? 'scale-110' : ''}`} />
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Search (Desktop & Mobile Toggle) */}
                            <form onSubmit={handleSearch} className={`relative z-10 ${isMobileSearchOpen ? 'fixed left-0 top-0 w-full h-20 bg-white p-4 flex items-center z-[60] animate-in slide-in-from-top-4 shadow-xl shadow-slate-200/50' : 'hidden lg:block'}`}>
                                <Search className="absolute left-7 lg:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    placeholder="SEARCH DOMAIN..."
                                    className="w-full lg:w-56 liquid-input py-2.5 pl-11 pr-10 text-[11px] font-black uppercase tracking-widest transition-all focus:lg:w-80 shadow-inner"
                                />
                                {isMobileSearchOpen && (
                                    <button type="button" onClick={() => setIsMobileSearchOpen(false)} className="absolute right-7 p-2 text-slate-400 hover:text-slate-900 transition-colors">
                                        <CloseIcon className="w-5 h-5" />
                                    </button>
                                )}
                            </form>

                            {!isMobileSearchOpen && (
                                <button onClick={() => setIsMobileSearchOpen(true)} className="lg:hidden p-2 text-slate-500 hover:text-white transition-colors active:scale-90">
                                    <Search className="w-5 h-5" />
                                </button>
                            )}

                            {currentUserProfile && (
                                <div className="flex items-center gap-3 pl-5 border-l border-slate-200 group cursor-pointer active:scale-95 transition-transform" onClick={() => setActiveTab('dashboard')}>
                                    <div className="relative">
                                        <img src={currentUserProfile.avatarUrl} className="w-10 h-10 rounded-[14px] border-2 border-white shadow-lg transition-transform group-hover:scale-105" alt="profile" />
                                        <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white"></div>
                                    </div>
                                    <div className="hidden lg:block text-left">
                                        <span className="block text-[11px] font-black text-slate-900 leading-none mb-1 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{currentUserProfile.name}</span>
                                        <span className="block text-[9px] font-black text-blue-500 leading-none uppercase tracking-widest">{currentUserProfile.competencyScore} PTS</span>
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleLogout();
                                        }}
                                        className="p-2.5 bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl transition-all border border-slate-100 shadow-sm group/logout flex items-center gap-2"
                                        title="Logout Protocol"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        <span className="hidden xl:block text-[9px] font-black uppercase tracking-widest">Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile Navigation Bar */}
                    <div className="md:hidden flex items-center gap-1 overflow-x-auto no-scrollbar pb-3 -mx-4 px-4 mask-fade-edges">
                        {menuItems.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`flex-shrink-0 flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-black transition-all active:scale-95 uppercase tracking-widest ${activeTab === tab.id ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20' : 'text-slate-500'
                                    }`}
                            >
                                <tab.icon className="w-3.5 h-3.5" />
                                {tab.label.replace('Dashboard', 'Dash')}
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-500">
                        <div className="relative mb-6">
                            <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
                            <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full"></div>
                        </div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Analyzing Profile...</h3>
                        <p className="text-slate-500 text-sm font-bold">Calibrating expertise scores from verified commits.</p>
                    </div>
                )}

                {error && !loading && (
                    <div className="max-w-md mx-auto bg-red-500/5 border border-red-500/10 rounded-[40px] p-8 text-center space-y-6 animate-in zoom-in duration-300">
                        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
                        <div>
                            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Analysis Failed</h3>
                            <p className="text-slate-500 text-sm font-bold">{error}</p>
                        </div>
                        <div className="flex gap-4">
                            {error === "No new profiles available. Please try again later." && (
                                <button
                                    onClick={() => {
                                        searchHistoryService.clearHistory();
                                        setError(null);
                                    }}
                                    className="flex-1 bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-800 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl min-w-[140px]"
                                >
                                    Clear History
                                </button>
                            )}
                            <button
                                onClick={() => isDomainSearch ? analyzeDomain(currentDomain) : analyzeUser(username)}
                                className="flex-1 bg-red-500 hover:bg-red-400 active:scale-95 text-white py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl shadow-red-500/20"
                            >
                                Retry Verification
                            </button>
                        </div>
                    </div>
                )}

                {!loading && !error && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {activeTab === 'dashboard' && (
                            isDomainSearch ? (
                                <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                                        <div className="flex items-center gap-4">
                                            <button
                                                onClick={() => setIsDomainSearch(false)}
                                                className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm active:scale-95 group"
                                            >
                                                <ArrowLeft className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                                            </button>
                                            <div>
                                                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 uppercase tracking-tighter leading-tight">Expertise Cluster</h2>
                                                <p className="text-blue-600 font-bold text-xs uppercase tracking-[0.2em] mt-1">Focus Sector: <span className="bg-blue-50 px-2 py-0.5 rounded border border-blue-100">{currentDomain}</span></p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="hidden lg:flex items-center gap-3 glass-panel px-6 py-3 rounded-2xl border-white/60 bg-white/40 backdrop-blur-md">
                                                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Global Domain Sync</span>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    searchHistoryService.clearHistory();
                                                    analyzeDomain(currentDomain);
                                                }}
                                                className="w-full md:w-auto bg-slate-100 hover:bg-slate-200 text-slate-600 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-transform active:scale-95 whitespace-nowrap"
                                            >
                                                Clear History
                                            </button>
                                            <button
                                                onClick={() => analyzeDomain(currentDomain)}
                                                className="w-full md:w-auto liquid-button-primary px-10 py-4 text-xs shadow-xl shadow-blue-500/10 transition-transform active:scale-95 whitespace-nowrap"
                                            >
                                                Refresh Domain
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                        {domainResults.map(profile => (
                                            <div key={profile.username} className="cursor-pointer active:scale-95 transition-transform" onClick={() => {
                                                setUserProfile(profile);
                                                setIsDomainSearch(false);
                                            }}>
                                                <CompactUserCard user={profile} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                userProfile ? (
                                    <>
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                                            <div className="flex items-center gap-6">
                                                <div className="bg-white/60 p-4 rounded-[28px] border border-white shadow-sm backdrop-blur-md">
                                                    <Trophy className="w-8 h-8 text-blue-600" />
                                                </div>
                                                <div>
                                                    <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Contributor Portal</h1>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <div className="flex -space-x-2">
                                                            {[1, 2, 3].map(i => (
                                                                <div key={i} className="w-5 h-5 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                                                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 20}`} alt="avatar" />
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Node synchronized with global network</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col md:flex-row items-center gap-4">
                                                <div className="glass-panel px-6 py-3 rounded-2xl border-white/60 bg-white/40 backdrop-blur-md flex items-center gap-3">
                                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Live Analysis Active</span>
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        searchHistoryService.clearHistory();
                                                        resetToHome();
                                                    }}
                                                    className="w-full md:w-auto bg-slate-100 hover:bg-slate-200 text-slate-600 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-transform active:scale-95"
                                                    title="Clear search history"
                                                >
                                                    Clear History
                                                </button>
                                                <button
                                                    onClick={() => resetToHome()}
                                                    className="w-full md:w-auto liquid-button-primary px-10 py-4 text-xs shadow-xl shadow-blue-500/10 transition-transform active:scale-95"
                                                    title="Return to search or home node"
                                                >
                                                    Refresh Data
                                                </button>
                                            </div>
                                        </div>
                                        <Dashboard user={userProfile} onUserClick={(username) => analyzeUser(username, false)} />
                                    </>
                                ) : (
                                    <div className="text-center py-20">
                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Search for a user or domain to begin analysis</p>
                                    </div>
                                )
                            )
                        )}
                        {activeTab === 'teambuilder' && <TeamBuilder availableUsers={allUsers} onInvite={handleInvite} />}
                        {activeTab === 'teams' && currentUserProfile && (
                            <TeamManager
                                teams={myTeams}
                                invitations={invitations}
                                onCreateTeam={handleCreateTeam}
                                onAcceptInvite={handleAcceptInvite}
                                currentUser={currentUserProfile}
                            />
                        )}
                        {activeTab === 'leaderboard' && <Leaderboard users={allUsers} />}
                        {activeTab === 'resume' && userProfile && <VerifiedResume user={userProfile} />}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="mt-20 border-t border-white/60 py-16 bg-white/20 backdrop-blur-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-12">
                        <div className="flex items-center gap-3 cursor-pointer group active:scale-95 transition-transform" onClick={() => setActiveTab('dashboard')}>
                            <div className="bg-blue-600 p-2 rounded-xl group-hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/20">
                                <Trophy className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-base font-black tracking-tighter text-slate-900 group-hover:text-blue-600 transition-colors uppercase">TRACE Labs</span>
                        </div>
                        <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
                            <a href="#" className="hover:text-blue-500 transition-colors active:scale-95">Privacy</a>
                            <a href="#" className="hover:text-blue-500 transition-colors active:scale-95">Terms</a>
                            <a href="#" className="hover:text-blue-500 transition-colors active:scale-95">API Docs</a>
                            <a href="#" className="hover:text-blue-500 transition-colors active:scale-95">Status</a>
                        </div>
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] text-center md:text-right">© 2024 Built with Verifiable Provenance.</p>
                    </div>
                </div>
            </footer>
            <Chatbot />
        </div >
    )
}

export default App
