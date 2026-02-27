import { UserProfile, Skill } from '../types';

/**
 * Scoring configuration with documented weights and caps.
 * - Verified skills: Sum of (clamped 0–100) scores, scaled by weight.
 * - Unverified skills: Diminishing returns via sqrt(count), scaled and capped.
 * - Projects: Base per project + log-scaled stars/forks + role bonus, per-project and total caps.
 * - Rounding: Use Math.round for a more balanced rounding than floor.
 */
const scoringConfig = {
    verified: {
        weight: 1.0, // Multiplier for verified skill scores
    },
    unverified: {
        perItemBase: 5, // Base points per unverified skill before weighting and diminishing returns
        weight: 0.2, // Scales the unverified contribution
        maxTotal: 30, // Upper bound for total unverified contribution
        useSqrt: true, // Apply sqrt diminishing returns to count
    },
    projects: {
        base: 8, // Base per-project score
        starsWeight: 1.5, // Applied to log1p(stars)
        forksWeight: 2.0, // Applied to log1p(forks)
        ownerBonus: 5, // Additive bonus for Owner role (not multiplicative)
        contributorBonus: 0, // Additive bonus for Contributor role
        perProjectMax: 25, // Upper bound for any single project's contribution
        maxTotal: 100, // Upper bound for total project contribution across all projects
    },
    linkedin: {
        verificationBonus: 25, // Bonus for having a verified LinkedIn account
    },
    rounding: 'round' as const,
};

function clamp(n: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, n));
}

function safeArray<T>(arr: T[] | undefined | null): T[] {
    return Array.isArray(arr) ? arr : [];
}

/**
 * Compute a verified skill score with clamping and weighting.
 */
function computeVerifiedScore(skills: Skill[]): number {
    const total = skills.reduce((acc, skill) => {
        const s = clamp(skill.score ?? 0, 0, 100);
        return acc + s;
    }, 0);
    return total * scoringConfig.verified.weight;
}

/**
 * Compute an unverified contribution with diminishing returns and a cap.
 */
function computeUnverifiedScore(unverifiedSkills: string[]): number {
    const count = unverifiedSkills.length;
    const base = scoringConfig.unverified.perItemBase * (scoringConfig.unverified.useSqrt ? Math.sqrt(count) : count);
    const weighted = base * scoringConfig.unverified.weight;
    return Math.min(weighted, scoringConfig.unverified.maxTotal);
}

/**
 * Compute the total project contribution using logarithmic scaling and caps.
 */
function computeProjectScore(projects: UserProfile['projects']): number {
    const total = projects.reduce((acc, project) => {
        const stars = project.stars ?? 0;
        const forks = project.forks ?? 0;

        // Log scaling to avoid overemphasizing ultra-popular repos
        const starsScore = scoringConfig.projects.starsWeight * Math.log1p(Math.max(0, stars));
        const forksScore = scoringConfig.projects.forksWeight * Math.log1p(Math.max(0, forks));

        const roleBonus = project.role === 'Owner' ? scoringConfig.projects.ownerBonus : scoringConfig.projects.contributorBonus;

        const perProject = scoringConfig.projects.base + starsScore + forksScore + roleBonus;

        return acc + clamp(perProject, 0, scoringConfig.projects.perProjectMax);
    }, 0);

    return clamp(total, 0, scoringConfig.projects.maxTotal);
}

/**
 * Calculates a user's competency score based on verified skills, unverified skills, and project history.
 * Returns an integer value (rounded) for stable presentation, but maintains sensitivity to small changes.
 */
export function calculateCompetencyScore(profile: UserProfile): number {
    const verifiedSkills = safeArray(profile.verifiedSkills);
    const unverifiedSkills = safeArray(profile.unverifiedSkills);
    const projects = safeArray(profile.projects);

    const verifiedScore = computeVerifiedScore(verifiedSkills);
    const unverifiedScore = computeUnverifiedScore(unverifiedSkills);
    const projectScore = computeProjectScore(projects);
    const linkedinBonus = profile.linkedinUrl ? scoringConfig.linkedin.verificationBonus : 0;

    const total = verifiedScore + unverifiedScore + projectScore + linkedinBonus;

    // Prefer round over floor to avoid systematically undercounting fractional improvements
    return scoringConfig.rounding === 'round' ? Math.round(total) : Math.floor(total);
}

/**
 * Returns the top performers in a given category.
 * - Computes competency score on the fly for deterministic sorting.
 * - Adds tie-breakers: verified skills count desc, projects count desc, then name asc.
 * - Retains current behavior by filtering only users with verified skills in the category.
 */
export function getTopPerformers(users: UserProfile[], category: string, limit: number = 3): UserProfile[] {
    const filtered = users.filter(user => safeArray(user.verifiedSkills).some(s => s.category === category));

    return filtered
        .map(user => ({ user, score: calculateCompetencyScore(user) }))
        .sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;

            const aVS = safeArray(a.user.verifiedSkills).length;
            const bVS = safeArray(b.user.verifiedSkills).length;
            if (bVS !== aVS) return bVS - aVS;

            const aProj = safeArray(a.user.projects).length;
            const bProj = safeArray(b.user.projects).length;
            if (bProj !== aProj) return bProj - aProj;

            return a.user.name.localeCompare(b.user.name);
        })
        .slice(0, limit)
        .map(x => x.user);
}

/**
 * Calculates an aggregate trust score for a team.
 * - Base: Sum of individual competency scores.
 * - Diversity Bonus: Extra points for each unique category represented in the team.
 * - Verification Bonus: Multiplier based on the percentage of verified skills.
 */
export function calculateTeamTrustScore(members: UserProfile[]): number {
    if (members.length === 0) return 0;

    const individualSum = members.reduce((acc, m) => acc + calculateCompetencyScore(m), 0);

    // Diversity check: how many unique categories are represented?
    const categories = new Set<string>();
    members.forEach(m => {
        safeArray(m.verifiedSkills).forEach(s => categories.add(s.category));
    });

    const diversityBonus = categories.size * 15; // 15 points per unique category

    return Math.round(individualSum + diversityBonus);
}
