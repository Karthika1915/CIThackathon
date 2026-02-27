import { UserProfile, Team } from '../types';

const STORAGE_KEYS = {
    USERS: 'trace_users',
    TEAMS: 'trace_teams',
    CURRENT_USER: 'trace_current_username',
    AUTH_SESSION: 'trace_auth_session'
};

class DBService {
    // Auth Session
    login(username: string) {
        localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, username);
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, username);
    }

    logout() {
        localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }

    isAuthenticated(): boolean {
        return !!localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    }

    // Users
    getUsers(): UserProfile[] {
        const stored = localStorage.getItem(STORAGE_KEYS.USERS);
        return stored ? JSON.parse(stored) : [];
    }

    saveUser(user: UserProfile) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.username === user.username);
        if (index > -1) {
            users[index] = user;
        } else {
            users.push(user);
        }
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    // Teams
    getTeams(): Team[] {
        const stored = localStorage.getItem(STORAGE_KEYS.TEAMS);
        return stored ? JSON.parse(stored) : [];
    }

    saveTeam(team: Team) {
        const teams = this.getTeams();
        const index = teams.findIndex(t => t.id === team.id);
        if (index > -1) {
            teams[index] = team;
        } else {
            teams.push(team);
        }
        localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
    }

    // Current Session
    setCurrentUser(username: string) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, username);
    }

    getCurrentUser(): string | null {
        return localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    }

    // Clear everything (useful for Dev/Testing)
    clearAll() {
        localStorage.clear();
    }
}

export const dbService = new DBService();
