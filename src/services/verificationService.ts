import { Skill, DomainCategory } from '../types';

export async function verifyExternalSkill(platform: 'LinkedIn' | 'Coursera', skillName: string): Promise<Skill | null> {
    // Mock verification logic
    // In a real app, this would involve OAuth or Webhooks
    await new Promise(resolve => setTimeout(resolve, 1000));

    const isSuccess = Math.random() > 0.2; // 80% success rate for mock

    if (isSuccess) {
        return {
            id: `${platform.toLowerCase()}-${skillName.toLowerCase()}`,
            name: skillName,
            isVerified: true,
            score: 85, // Standard score for verified certifications
            category: detectCategory(skillName),
            source: {
                platform,
                url: platform === 'Coursera' ? 'https://coursera.org/verify/...' : 'https://linkedin.com/in/...',
                lastVerified: new Date().toISOString(),
            },
        };
    }

    return null;
}

function detectCategory(skill: string): DomainCategory {
    skill = skill.toLowerCase();
    if (skill.includes('machine learning') || skill.includes('ai') || skill.includes('data')) return 'AI/ML';
    if (skill.includes('blockchain') || skill.includes('web3') || skill.includes('crypto')) return 'Web3';
    if (skill.includes('cyber') || skill.includes('security')) return 'Cybersecurity';
    if (skill.includes('backend') || skill.includes('node') || skill.includes('sql')) return 'Backend';
    if (skill.includes('frontend') || skill.includes('react') || skill.includes('ui')) return 'Frontend';
    if (skill.includes('ios') || skill.includes('android')) return 'Mobile';
    return 'Backend';
}
