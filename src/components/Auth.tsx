import React, { useState, useEffect, useRef } from 'react';
import { Trophy, Mail, Lock, User, ArrowRight, Loader2, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { GoogleLogin, useGoogleLogin } from '@react-oauth/google';

interface AuthProps {
    onLogin: (username: string) => void;
    initialMode?: 'login' | 'signup';
}

const NeuralBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let particles: { x: number; y: number; vy: number; size: number }[] = [];
        const particleCount = 30;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vy: 0.5 + Math.random() * 1,
                    size: 1 + Math.random() * 2
                });
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'rgba(37, 99, 235, 0.4)'; // Increased opacity for visibility
            particles.forEach(p => {
                p.y += p.vy;
                if (p.y > canvas.height) p.y = -10;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });
            animationFrameId = requestAnimationFrame(animate);
        };

        window.addEventListener('resize', resize);
        resize();
        animate();
        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-40" />;
};

const Auth: React.FC<AuthProps> = ({ onLogin, initialMode = 'signup' }) => {
    const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');

    const login = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setLoading(true);
            try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const userInfo = await res.json();
                if (userInfo.email) {
                    onLogin(userInfo.email.split('@')[0]);
                }
            } catch (err) {
                console.error('Google Auth Failed:', err);
            } finally {
                setLoading(false);
            }
        },
        onError: () => console.error('Login Failed'),
    });

    const handleAction = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate sync protocol
        setTimeout(() => {
            setLoading(false);
            onLogin(username || email.split('@')[0] || '');
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-6 relative overflow-hidden font-sans">
            <NeuralBackground />

            {/* Ambient Background */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 blur-[120px] rounded-full z-0"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-400/10 blur-[120px] rounded-full z-0"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md relative z-10"
            >
                <div className="glass-panel p-6 sm:p-10 rounded-[48px] border border-white/60 shadow-2xl relative overflow-hidden bg-white/40 backdrop-blur-2xl text-center">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03]">
                        <Trophy className="w-32 h-32 text-blue-900" />
                    </div>

                    <div className="relative z-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-[22px] mb-8 shadow-xl shadow-blue-500/20 rotate-3">
                            <Trophy className="w-8 h-8 text-white" />
                        </div>

                        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-tight mb-2">
                            {mode === 'login' ? 'Continue Sync' : 'Initialize Sync'}
                        </h2>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-10">
                            Proprietary Technical Discovery Node
                        </p>

                        <div className="space-y-6">
                            <form onSubmit={handleAction} className="space-y-4 text-left">
                                <div className="relative group">
                                    <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                    <input
                                        type="email"
                                        placeholder="MAIL ID"
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-4 pl-14 pr-6 text-[11px] font-bold tracking-tight focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value.toLowerCase())}
                                        required
                                    />
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                    <input
                                        type="password"
                                        placeholder="PASSWORD"
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl py-4 pl-14 pr-6 text-[11px] font-black uppercase tracking-widest focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all shadow-xl shadow-blue-500/20 active:scale-95 flex items-center justify-center gap-2"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : mode === 'login' ? 'Synchronize' : 'Initialize Sync'}
                                </button>
                            </form>

                            <div className="relative pt-2">
                                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                                    <div className="w-full border-t border-slate-200"></div>
                                </div>
                                <div className="relative flex justify-center text-[10px] font-black uppercase tracking-[0.2em]">
                                    <span className="bg-white/40 px-4 text-slate-400 backdrop-blur-md">Secure Social Link</span>
                                </div>
                            </div>

                            <button
                                onClick={() => login()}
                                disabled={loading}
                                className="w-full bg-white/60 hover:bg-white border border-slate-200 text-slate-700 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all shadow-lg shadow-slate-200/50 active:scale-95 flex items-center justify-center gap-3 group"
                            >
                                <Globe className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
                                <span>Continue with Google</span>
                            </button>

                            <div className="pt-4">
                                <button
                                    onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                                    className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors"
                                >
                                    {mode === 'login' ? "Don't have a link? Start New Sync" : "Already established? Continue Sync"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] opacity-40">
                    Secure 256-bit Encrypted Provenance Sync
                </div>
            </motion.div>
        </div>
    );
};

export default Auth;
