const SESSION_KEY = 'trace_recent_searches';
const TIME_KEY = 'trace_last_activity';
const EXPIRY_TIME = 30 * 60 * 1000; // 30 minutes in ms

export const searchHistoryService = {
    _checkExpiry() {
        if (typeof sessionStorage === 'undefined') return;
        const lastActivity = sessionStorage.getItem(TIME_KEY);
        if (lastActivity) {
            const timeDiff = Date.now() - parseInt(lastActivity, 10);
            if (timeDiff > EXPIRY_TIME) {
                this.clearHistory();
                return;
            }
        }
        this._updateActivity();
    },

    _updateActivity() {
        if (typeof sessionStorage === 'undefined') return;
        sessionStorage.setItem(TIME_KEY, Date.now().toString());
    },

    getRecentSearches(): string[] {
        if (typeof sessionStorage === 'undefined') return [];
        this._checkExpiry();
        const stored = sessionStorage.getItem(SESSION_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    addRecentSearch(id: string) {
        if (typeof sessionStorage === 'undefined') return;
        this._checkExpiry();
        const searches = this.getRecentSearches();
        if (!searches.includes(id)) {
            searches.push(id);
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(searches));
        }
    },
    
    addRecentSearches(ids: string[]) {
        if (typeof sessionStorage === 'undefined') return;
        this._checkExpiry();
        const searches = this.getRecentSearches();
        let changed = false;
        ids.forEach(id => {
            if (!searches.includes(id)) {
                searches.push(id);
                changed = true;
            }
        });
        if (changed) {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(searches));
        }
    },

    clearHistory() {
        if (typeof sessionStorage === 'undefined') return;
        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem(TIME_KEY);
    }
};
