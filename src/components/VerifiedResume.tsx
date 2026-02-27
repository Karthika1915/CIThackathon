import React from 'react';
import { BadgeCheck, ShieldCheck, Github, Globe, Share2, Download, Linkedin, Verified } from 'lucide-react';
import { UserProfile } from '../types';
import SkillBadge from './SkillBadge';

interface VerifiedResumeProps {
    user: UserProfile;
}

export const VerifiedResume: React.FC<VerifiedResumeProps> = ({ user }) => {
    const handleShare = async () => {
        const shareData = {
            title: `TRACE Verified: ${user.name}`,
            text: `Check out my verified technical expertise on TRACE. Impact Score: ${user.competencyScore}`,
            url: window.location.href,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                alert('Verification link copied to clipboard!');
            }
        } catch (err) {
            console.error('Error sharing:', err);
        }
    };

    return (
        <div className="min-h-screen bg-white text-slate-900 py-12 px-4 selection:bg-blue-100">
            <div className="max-w-4xl mx-auto glass-panel shadow-[0_32px_128px_rgba(0,0,0,0.1)] rounded-[56px] overflow-hidden border border-white">
                {/* Header with Background Pattern */}
                <div className="h-56 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5"></div>
                </div>

                {/* Profile Section */}
                <div className="px-8 pb-10 -mt-20 flex flex-col items-center text-center relative z-10">
                    <div className="relative group">
                        <img
                            src={user.avatarUrl}
                            alt={user.name}
                            className="w-40 h-40 rounded-[48px] object-cover border-8 border-white shadow-2xl transition-transform group-hover:scale-105"
                        />
                        <div className="absolute -bottom-3 -right-3 bg-blue-600 p-3 rounded-[22px] text-white shadow-xl border-4 border-white">
                            <BadgeCheck className="w-6 h-6" />
                        </div>
                    </div>

                    <h1 className="mt-8 text-4xl font-black tracking-tighter text-slate-900 uppercase">{user.name}</h1>
                    <div className="flex items-center gap-3 mt-1">
                        <p className="text-slate-400 font-black text-sm uppercase tracking-widest">@{user.username}</p>
                        {user.linkedinUrl && (
                            <div className="flex items-center gap-1.5 text-[#0077b5] border-l border-slate-200 pl-3">
                                <Linkedin className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-black uppercase tracking-widest">LinkedIn Linked</span>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2.5 mt-6 bg-blue-50 px-6 py-2 rounded-full border border-blue-100 shadow-sm">
                        <ShieldCheck className="w-4.5 h-4.5 text-blue-600" />
                        <span className="text-[11px] font-black text-blue-600 uppercase tracking-widest">TRACE VERIFIED CONTRIBUTOR</span>
                    </div>

                    <div className="grid grid-cols-3 gap-10 mt-12 w-full max-w-xl border-y border-slate-100 py-8">
                        <div>
                            <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Rank</span>
                            <span className="text-3xl font-black text-slate-900 tabular-nums leading-none">#{user.rank}</span>
                        </div>
                        <div>
                            <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Impact</span>
                            <span className="text-3xl font-black text-blue-600 tabular-nums leading-none">{user.competencyScore}</span>
                        </div>
                        <div>
                            <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">Verified</span>
                            <span className="text-3xl font-black text-slate-900 tabular-nums leading-none">{user.verifiedSkills.length}</span>
                        </div>
                    </div>
                </div>

                {/* Content Section - Stacked for full-width alignment */}
                <div className="px-8 py-12 space-y-16 border-t border-slate-100">
                    {/* Skills - Horizontal Layout */}
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-8 flex items-center gap-4">
                            <Verified className="w-4 h-4 text-blue-500" />
                            Verified Expertise Cluster
                        </h3>
                        <div className="flex flex-wrap gap-4">
                            {user.verifiedSkills.map(skill => (
                                <SkillBadge key={skill.id} name={skill.name} score={skill.score} className="w-auto min-w-[180px]" />
                            ))}
                        </div>
                    </div>

                    {/* Featured Projects - Full Width Grid */}
                    <div>
                        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mb-8 flex items-center gap-4">
                            <Github className="w-4 h-4 text-slate-900" />
                            Proof of Technical Provenance
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 print:grid-cols-2">
                            {user.projects.map(project => (
                                <div key={project.id} className="p-8 bg-white border border-slate-100 rounded-[32px] shadow-sm hover:shadow-md transition-all group relative overflow-hidden break-inside-avoid">
                                    <div className="flex justify-between items-start mb-4">
                                        <h4 className="font-black text-slate-900 uppercase tracking-tight group-hover:text-blue-600 transition-colors text-lg">{project.title}</h4>
                                        <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-lg uppercase tracking-widest">{project.role}</span>
                                    </div>
                                    <p className="text-sm text-slate-500 mb-8 leading-relaxed font-bold h-12 line-clamp-2">{project.description || "Technical provenance data verified on-chain."}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {project.technologies.map(tech => (
                                            <span key={tech} className="px-3 py-1 bg-slate-50 text-[10px] font-black text-slate-500 rounded-xl border border-slate-100 uppercase tracking-widest">
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="bg-slate-50/50 px-10 py-8 flex flex-col md:flex-row items-center justify-between border-t border-slate-100 gap-6 print:hidden">
                    <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-slate-300" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Public Verification Link</span>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                        <button
                            onClick={handleShare}
                            className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3.5 hover:bg-white rounded-2xl transition-all active:scale-95 border border-transparent hover:border-slate-100 hover:shadow-sm"
                        >
                            <Share2 className="w-4.5 h-4.5 text-slate-500" />
                            <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest leading-none">Share Report</span>
                        </button>
                        <button
                            onClick={() => window.print()}
                            className="w-full sm:w-auto liquid-button-primary px-10 py-3.5 text-[11px] shadow-xl shadow-blue-500/10 active:scale-95"
                        >
                            <Download className="w-4.5 h-4.5" />
                            Download PDF
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                @page {
                    size: A4;
                    margin: 0.5in;
                }
                @media print {
                    body { 
                        background: white !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .min-h-screen { 
                        padding: 0 !important;
                        background: white !important;
                    }
                    .max-w-4xl { 
                        max-width: 100% !important; 
                        width: 100% !important;
                        margin: 0 !important; 
                        border: none !important; 
                        box-shadow: none !important;
                        background: white !important;
                    }
                    .glass-panel {
                        border: none !important;
                        background: white !important;
                        box-shadow: none !important;
                        backdrop-filter: none !important;
                    }
                    .rounded-[56px], .rounded-[48px], .rounded-[40px], .rounded-3xl, .rounded-2xl { 
                        border-radius: 0 !important; 
                    }
                    .print\\:hidden { 
                        display: none !important; 
                    }
                    .liquid-button-primary {
                        background-color: #2563eb !important;
                        color: white !important;
                        border: none !important;
                    }
                    /* Ensure headers and text remain visible and high-contrast */
                    h1, h2, h3, h4 { color: black !important; }
                    .text-slate-400, .text-slate-500 { color: #64748b !important; }
                    .bg-slate-50, .bg-slate-50\\/50, .bg-blue-50 { 
                        background-color: #f8fafc !important; 
                        border: 1px solid #e2e8f0 !important;
                    }
                    /* Specific layout fixes for centering on paper */
                    .px-8, .px-10 { padding-left: 0 !important; padding-right: 0 !important; }
                    .pb-10 { padding-bottom: 2rem !important; }
                    .-mt-20 { margin-top: -0.5in !important; }
                    .grid { display: grid !important; grid-template-cols: 1fr 1fr !important; gap: 20px !important; }
                    .space-y-16 > * { break-inside: avoid; }
                    .break-inside-avoid { break-inside: avoid-page !important; }
                }
            `}</style>

            <div className="mt-8 text-center">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Generated by TRACE Platform Security Engine</p>
            </div>
        </div>
    );
};
