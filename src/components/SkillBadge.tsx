import React from 'react';
import { Award, Shield, Zap, Star } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export type BadgeTier = 'Bronze' | 'Silver' | 'Gold' | 'Legend';

interface SkillBadgeProps {
    name: string;
    score: number;
    className?: string;
}

const getTier = (score: number): BadgeTier => {
    if (score >= 95) return 'Legend';
    if (score >= 85) return 'Gold';
    if (score >= 60) return 'Silver';
    return 'Bronze';
};

const tierStyles = {
    Bronze: {
        color: 'text-orange-400',
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/20',
        icon: Shield,
        label: 'Novice'
    },
    Silver: {
        color: 'text-slate-400',
        bg: 'bg-slate-400/10',
        border: 'border-slate-400/20',
        icon: Zap,
        label: 'Pro'
    },
    Gold: {
        color: 'text-yellow-400',
        bg: 'bg-yellow-500/10',
        border: 'border-yellow-500/20',
        icon: Award,
        label: 'Expert'
    },
    Legend: {
        color: 'text-indigo-400',
        bg: 'bg-indigo-500/20',
        border: 'border-indigo-500/30',
        icon: Star,
        label: 'Master'
    }
};

const SkillBadge: React.FC<SkillBadgeProps> = ({ name, score, className }) => {
    const tier = getTier(score);
    const style = tierStyles[tier];
    const Icon = style.icon;

    return (
        <div className={cn(
            "flex items-center gap-3 p-3 rounded-2xl border transition-all hover:scale-[1.02] cursor-default group",
            style.bg,
            style.border,
            className
        )}>
            <div className={cn(
                "p-2.5 rounded-xl bg-white border border-white transition-colors shadow-sm",
                style.color
            )}>
                <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline gap-2">
                    <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-widest truncate">{name}</h4>
                    <span className={cn("text-[9px] font-black uppercase tracking-widest opacity-60", style.color)}>
                        {style.label}
                    </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-200/50 rounded-full overflow-hidden">
                        <div
                            className={cn("h-full transition-all duration-1000 ease-out rounded-full shadow-[0_0_8px_rgba(59,130,246,0.3)]")}
                            style={{
                                width: `${score}%`,
                                backgroundColor: tier === 'Bronze' ? '#fb923c' : tier === 'Silver' ? '#94a3b8' : tier === 'Gold' ? '#facc15' : '#818cf8'
                            }}
                        />
                    </div>
                    <span className="text-[9px] font-black text-slate-400 tabular-nums">
                        {score}%
                    </span>
                </div>
            </div>
        </div>
    );
};

export default SkillBadge;
