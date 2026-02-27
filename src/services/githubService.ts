import { Skill, ProjectHistory, DomainCategory } from '../types';

const GITHUB_API_URL = 'https://api.github.com';

export async function fetchGithubStats(username: string) {
    const token = import.meta.env.VITE_GITHUB_TOKEN;
    const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
    };

    if (token) {
        headers['Authorization'] = `token ${token}`;
    }

    try {
        // Fetch User Profile Info
        const userResponse = await fetch(`${GITHUB_API_URL}/users/${username}`, { headers });
        if (!userResponse.ok) throw new Error('User not found');
        const userData = await userResponse.json();

        // Fetch user repos
        const reposResponse = await fetch(`${GITHUB_API_URL}/users/${username}/repos?sort=updated&per_page=100`, { headers });
        if (!reposResponse.ok) throw new Error('Failed to fetch repos');
        const repos = await reposResponse.json();

        // Analyze languages and stars
        const languages: Record<string, number> = {};
        let totalStars = 0;
        const projects: ProjectHistory[] = [];

        for (const repo of repos) {
            if (repo.language) {
                languages[repo.language] = (languages[repo.language] || 0) + 1;
            }
            totalStars += repo.stargazers_count;

            projects.push({
                id: repo.id.toString(),
                title: repo.name,
                description: repo.description || '',
                role: repo.fork ? 'Contributor' : 'Owner',
                technologies: [repo.language].filter(Boolean),
                stars: repo.stargazers_count,
                forks: repo.forks_count,
                url: repo.html_url,
                isVerified: true,
            });
        }

        // Map languages to skills
        const verifiedSkills: Skill[] = Object.entries(languages).map(([name, count]) => ({
            id: name.toLowerCase(),
            name,
            isVerified: true,
            score: Math.min(100, Math.floor((count / repos.length) * 50) + Math.min(50, totalStars * 2)),
            category: mapLanguageToCategory(name),
            source: {
                platform: 'GitHub',
                url: `https://github.com/${username}`,
                lastVerified: new Date().toISOString(),
            },
        }));

        // Fetch Social Accounts
        let linkedinUrl = undefined;
        let socialAccounts: { provider: string, url: string }[] = [];
        try {
            const socialResponse = await fetch(`${GITHUB_API_URL}/users/${username}/social_accounts`, { headers });
            if (socialResponse.ok) {
                const socials = await socialResponse.json();
                socialAccounts = socials.map((s: any) => ({ provider: s.provider, url: s.url }));
                const linkedinSocio = socialAccounts.find(s => s.provider === 'linkedin' || s.url.includes('linkedin.com'));
                if (linkedinSocio) {
                    linkedinUrl = linkedinSocio.url;
                }
            }

            // LinkedIn Smart Discovery Heuristic (Fallback)
            if (!linkedinUrl) {
                const patterns = [/linkedin\.com\/in\/[a-z0-9_-]+/i, /linkedin\.com\/pub\/[a-z0-9_-]+/i];

                // Check blog/website
                if (userData.blog) {
                    const match = patterns.find(p => p.test(userData.blog));
                    if (match) linkedinUrl = userData.blog.match(match)?.[0];
                    if (linkedinUrl && !linkedinUrl.startsWith('http')) linkedinUrl = `https://${linkedinUrl}`;
                }

                // Check bio
                if (!linkedinUrl && userData.bio) {
                    const match = patterns.find(p => p.test(userData.bio));
                    if (match) linkedinUrl = userData.bio.match(match)?.[0];
                    if (linkedinUrl && !linkedinUrl.startsWith('http')) linkedinUrl = `https://${linkedinUrl}`;
                }
            }
        } catch (e) {
            console.error('Error fetching social accounts:', e);
        }

        return {
            name: userData.name || userData.login,
            username: userData.login,
            bio: userData.bio || 'No bio available',
            avatarUrl: userData.avatar_url,
            verifiedSkills,
            projects,
            totalStars,
            competencyScore: 0, // Will be calculated after
            linkedinUrl,
            socialAccounts
        };
    } catch (error) {
        console.error('Error fetching GitHub stats:', error);
        // Fallback for non-GitHub users during Auth demonstration
        return {
            name: username,
            username: username,
            bio: 'Technical contributor in the discovery network.',
            avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
            verifiedSkills: [],
            projects: [],
            totalStars: 0,
            competencyScore: 10,
            linkedinUrl: undefined,
            socialAccounts: []
        };
    }
}

export async function searchUsersBySkill(skill: string, limit: number = 10) {
    const token = import.meta.env.VITE_GITHUB_TOKEN;
    const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
    };

    if (token) {
        headers['Authorization'] = `token ${token}`;
    }

    try {
        const searchResponse = await fetch(`${GITHUB_API_URL}/search/users?q=language:${skill}&per_page=${limit}`, { headers });
        if (!searchResponse.ok) throw new Error('Search failed');
        const searchData = await searchResponse.json();

        const userPromises = searchData.items.map((item: any) => fetchGithubStats(item.login));
        const results = await Promise.all(userPromises);

        return results.filter(Boolean);
    } catch (error) {
        console.error('Error searching users by skill:', error);
        return [];
    }
}

/**
 * Searches for users by name or username directly.
 */
export async function searchUsersByQuery(query: string, limit: number = 5) {
    const token = import.meta.env.VITE_GITHUB_TOKEN;
    const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
    };

    if (token) {
        headers['Authorization'] = `token ${token}`;
    }

    try {
        // Try exact username first
        const exactResult = await fetchGithubStats(query);
        if (exactResult) return [exactResult];

        // Fallback to general search
        const searchResponse = await fetch(`${GITHUB_API_URL}/search/users?q=${query}&per_page=${limit}`, { headers });
        if (!searchResponse.ok) throw new Error('General search failed');
        const searchData = await searchResponse.json();

        const userPromises = searchData.items.map((item: any) => fetchGithubStats(item.login));
        const results = await Promise.all(userPromises);

        return results.filter(Boolean);
    } catch (error) {
        console.error('Error in general user search:', error);
        return [];
    }
}

/**
 * Searches for top performers in a specific technical domain.
 */
export async function searchUsersByDomain(domain: string, limit: number = 8) {
    const token = import.meta.env.VITE_GITHUB_TOKEN;
    const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
    };

    if (token) {
        headers['Authorization'] = `token ${token}`;
    }

    try {
        // Search users with top followers/repos in a language/topic related to the domain
        const query = `${domain} type:user sort:followers-desc`;
        const searchResponse = await fetch(`${GITHUB_API_URL}/search/users?q=${query}&per_page=${limit}`, { headers });
        if (!searchResponse.ok) throw new Error('Domain search failed');
        const searchData = await searchResponse.json();

        const userPromises = searchData.items.map((item: any) => fetchGithubStats(item.login));
        const results = await Promise.all(userPromises);

        // Sort by total stars or number of projects to find "top performers"
        return results.filter(Boolean).sort((a: any, b: any) => (b.totalStars || 0) - (a.totalStars || 0));
    } catch (error) {
        console.error('Error searching users by domain:', error);
        return [];
    }
}

export async function searchRepositoriesByTopic(topic: string, limit: number = 12) {
    const token = import.meta.env.VITE_GITHUB_TOKEN;
    const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
    };

    if (token) {
        headers['Authorization'] = `token ${token}`;
    }

    try {
        const response = await fetch(`${GITHUB_API_URL}/search/repositories?q=${topic}&sort=stars&order=desc&per_page=${limit}`, { headers });
        if (!response.ok) throw new Error('Repository search failed');
        const data = await response.json();

        return data.items.map((repo: any) => ({
            id: repo.id,
            title: repo.name,
            description: repo.description,
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            url: repo.html_url,
            language: repo.language,
            owner: repo.owner.login
        }));
    } catch (error) {
        console.error('Error searching repositories:', error);
        return [];
    }
}

function mapLanguageToCategory(lang: string): DomainCategory {
    const mapping: Record<string, DomainCategory> = {
        'TypeScript': 'Frontend',
        'JavaScript': 'Frontend',
        'Python': 'AI/ML',
        'Go': 'Backend',
        'Rust': 'Backend',
        'Java': 'Backend',
        'C++': 'Backend',
        'Solidity': 'Web3',
        'Swift': 'Mobile',
        'Kotlin': 'Mobile',
        'CSS': 'Frontend',
        'HTML': 'Frontend',
    };

    return mapping[lang] || 'Backend';
}
