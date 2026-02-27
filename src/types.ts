export type DomainCategory = 'AI/ML' | 'Web3' | 'Backend' | 'Frontend' | 'Cybersecurity' | 'Mobile' | 'Data Science';

export interface VerifiedSource {
    platform: 'GitHub' | 'LinkedIn' | 'Coursera';
    url: string;
    lastVerified: string;
}

export interface Skill {
    id: string;
    name: string;
    isVerified: boolean;
    score: number; // 0-100
    category: DomainCategory;
    source?: VerifiedSource;
}

export interface ProjectHistory {
    id: string;
    title: string;
    description: string;
    role: 'Owner' | 'Contributor';
    technologies: string[];
    stars?: number;
    forks?: number;
    url: string;
    isVerified: boolean;
}

export interface UserProfile {
    id: string;
    name: string;
    username: string;
    bio: string;
    avatarUrl: string;
    verifiedSkills: Skill[];
    unverifiedSkills: string[];
    projects: ProjectHistory[];
    competencyScore: number; // Global rank score
    rank: number; // Global position
    linkedinUrl?: string;
    socialAccounts?: { provider: string, url: string }[];
    totalStars?: number;
}

export interface Team {
    id: string;
    name: string;
    description: string;
    ownerId: string;
    requirements: {
        skillName: string;
        minimumScore: number;
        category: DomainCategory;
    }[];
    members: {
        userId: string;
        role: string;
    }[];
}
