import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Trophy, ArrowRight, Shield, Zap, Globe, Sparkles, Binary, Fingerprint, Cpu, Network, Database } from 'lucide-react';
import { motion, useScroll, useTransform, useSpring, AnimatePresence, useMotionValue } from 'framer-motion';

interface LandingProps {
    onGetStarted: () => void;
}

// --- High-End Components ---

const NeuralBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;
        let particles: Particle[] = [];
        const particleCount = 60;
        const maxDistance = 150;

        class Particle {
            x: number;
            y: number;
            vx: number;
            vy: number;
            size: number;

            constructor(w: number, h: number) {
                this.x = Math.random() * w;
                this.y = Math.random() * h;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.size = Math.random() * 2 + 1;
            }

            update(w: number, h: number) {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > w) this.vx *= -1;
                if (this.y < 0 || this.y > h) this.vy *= -1;
            }

            draw() {
                if (!ctx) return;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(37, 99, 235, 0.6)'; // Increased opacity
                ctx.fill();
            }
        }

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle(canvas.width, canvas.height));
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update(canvas.width, canvas.height);
                p.draw();
            });

            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < maxDistance) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(37, 99, 235, ${0.8 * (1 - dist / maxDistance)})`; // Increased base opacity
                        ctx.lineWidth = 0.8; // Slightly thicker lines
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }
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

    return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-40" />;
};

const GlitchText = ({ text }: { text: string }) => {
    return (
        <div className="relative inline-block group">
            <span className="relative z-10">{text}</span>
            <motion.span
                animate={{
                    clipPath: [
                        'inset(80% 0 1% 0)',
                        'inset(10% 0 85% 0)',
                        'inset(40% 0 43% 0)',
                        'inset(80% 0 1% 0)'
                    ],
                    x: [0, -2, 2, 0]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 z-0 text-blue-500 opacity-0 group-hover:opacity-100 select-none pointer-events-none blur-[1px]"
            >
                {text}
            </motion.span>
            <motion.span
                animate={{
                    clipPath: [
                        'inset(10% 0 85% 0)',
                        'inset(80% 0 1% 0)',
                        'inset(40% 0 43% 0)',
                        'inset(10% 0 85% 0)'
                    ],
                    x: [0, 2, -2, 0]
                }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 z-0 text-purple-500 opacity-0 group-hover:opacity-100 select-none pointer-events-none blur-[1px]"
            >
                {text}
            </motion.span>
        </div>
    );
};

const PerspectiveCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`perspective-card ${className}`}
        >
            <div style={{ transform: "translateZ(50px)", transformStyle: "preserve-3d" }}>
                {children}
            </div>
        </motion.div>
    );
};

const Landing: React.FC<LandingProps> = ({ onGetStarted }) => {
    const [scrambledText, setScrambledText] = useState("TECHNICAL");

    useEffect(() => {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';
        let iterations = 0;
        const target = "TECHNICAL";

        const interval = setInterval(() => {
            setScrambledText(prev => prev.split('').map((char, index) => {
                if (index < iterations) return target[index];
                return characters[Math.floor(Math.random() * characters.length)];
            }).join(''));

            if (iterations >= target.length) clearInterval(interval);
            iterations += 1 / 3;
        }, 30);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-[#f8fafc] overflow-hidden relative font-sans selection:bg-blue-600/30">
            <NeuralBackground />

            {/* Glowing Orbs - Increased visibility */}
            <div className="fixed top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-blue-500/20 blur-[150px] rounded-full pointer-events-none z-0"></div>
            <div className="fixed bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-purple-500/20 blur-[150px] rounded-full pointer-events-none z-0"></div>

            {/* Decorative Grid Lines - Increased visibility */}
            <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.08]"
                style={{ backgroundImage: 'linear-gradient(to right, #64748b 1px, transparent 1px), linear-gradient(to bottom, #64748b 1px, transparent 1px)', backgroundSize: '60px 60px' }}>
            </div>

            {/* Navigation */}
            <nav className="relative z-50 px-8 py-8 max-w-7xl mx-auto flex justify-between items-center">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-4 group cursor-pointer"
                >
                    <div className="bg-blue-600 p-2.5 rounded-[18px] shadow-2xl shadow-blue-500/30 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                        <Trophy className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xl font-black tracking-tighter text-slate-900 leading-none">TRACE</span>
                        <span className="text-[9px] font-black text-blue-600 tracking-[0.3em] uppercase mt-0.5">Provenance v2</span>
                    </div>
                </motion.div>

                <motion.button
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onGetStarted}
                    className="px-8 py-3.5 bg-white/40 backdrop-blur-2xl border border-white/60 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-800 hover:bg-white transition-all shadow-xl shadow-slate-200/50"
                >
                    Establish Link
                </motion.button>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 max-w-7xl mx-auto px-8 pt-20 pb-40">
                <div className="text-center space-y-16">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        className="space-y-10"
                    >
                        <div className="inline-flex items-center gap-3 px-6 py-3 bg-blue-600/5 border border-blue-600/10 rounded-full backdrop-blur-xl mb-4">
                            <Binary className="w-4 h-4 text-blue-600 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">Sync Protocol Active</span>
                        </div>

                        <h1 className="text-6xl md:text-[11rem] font-black text-slate-900 leading-[1.1] tracking-tighter uppercase select-none flex flex-col items-center">
                            <div className="overflow-hidden">
                                <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ delay: 0.2, duration: 1 }}>
                                    VERIFY
                                </motion.div>
                            </div>
                            <div className="text-blue-600 relative inline-block group h-[1em] py-2">
                                <GlitchText text={scrambledText} />
                            </div>
                            <div className="overflow-hidden">
                                <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ delay: 0.6, duration: 1 }}>
                                    IMPACT.
                                </motion.div>
                            </div>
                        </h1>

                        <p className="text-xl md:text-3xl text-slate-500 font-bold max-w-3xl mx-auto leading-relaxed mt-12">
                            The definitive decentralized verification layer for professional metadata and contribution provenance.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.8, duration: 1 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-10"
                    >
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: "0 25px 50px -12px rgba(37, 99, 235, 0.4)" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={onGetStarted}
                            className="w-full sm:w-auto px-16 py-9 bg-blue-600 text-white rounded-[40px] font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-blue-500/40 transition-all flex items-center justify-center gap-4 group relative overflow-hidden"
                        >
                            <span className="relative z-10">Initialize Metadata Sync</span>
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform relative z-10" />
                            <motion.div
                                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                animate={{ x: ['-200%', '200%'] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                            />
                        </motion.button>

                        <button className="w-full sm:w-auto px-16 py-9 bg-white/40 border-2 border-slate-100 backdrop-blur-2xl text-slate-800 rounded-[40px] font-black uppercase tracking-[0.2em] text-[10px] hover:border-blue-200 transition-all active:scale-95">
                            Verify Network Node
                        </button>
                    </motion.div>

                    {/* Advanced 3D Feature Grid */}
                    <div className="pt-32 space-y-12">
                        <motion.div
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            className="flex flex-col items-center gap-4"
                        >
                            <div className="h-px w-24 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
                            <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Core Network Capabilities</h2>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { icon: Cpu, title: "Neural Sync", desc: "Military-grade mapping of technical contribution graphs.", color: "blue" },
                                { icon: Network, title: "Domain Flow", desc: "Real-time discovery of top performers across 50+ domains.", color: "purple" },
                                { icon: Database, title: "Node Integrity", desc: "Decentralized verification of professional credentials.", color: "emerald" }
                            ].map((item, i) => (
                                <PerspectiveCard key={i}>
                                    <div className="glass-panel p-12 rounded-[56px] border border-white/60 bg-white/40 backdrop-blur-3xl text-left space-y-8 group hover:border-blue-500/20 transition-all duration-500 shadow-xl hover:shadow-2xl h-full">
                                        <div className={`inline-flex p-5 rounded-[24px] bg-${item.color}-500/10 text-${item.color}-600 group-hover:scale-110 transition-transform duration-500 bg-white shadow-sm ring-1 ring-${item.color}-500/5`}>
                                            <item.icon className="w-8 h-8" />
                                        </div>
                                        <div className="space-y-4">
                                            <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none">{item.title}</h3>
                                            <p className="text-slate-500 text-sm font-bold leading-relaxed">{item.desc}</p>
                                        </div>
                                        <div className="flex items-center gap-3 pt-4 border-t border-slate-100 group-hover:border-blue-100 transition-colors">
                                            <motion.div
                                                animate={{ scale: [1, 1.5, 1] }}
                                                transition={{ duration: 2, repeat: Infinity }}
                                                className="w-2 h-2 bg-blue-500 rounded-full"
                                            />
                                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">Protocol V4 Active</span>
                                        </div>
                                    </div>
                                </PerspectiveCard>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            {/* Bottom Accent */}
            <div className="fixed bottom-10 left-10 z-50 flex items-center gap-3 opacity-30 select-none">
                <Fingerprint className="w-5 h-5 text-slate-400" />
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.5em]">System Secure 256-Bit</span>
            </div>
        </div>
    );
};

export default Landing;
