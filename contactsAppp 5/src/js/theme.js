/**
 * Android Contacts App - Theme Module
 * Handles Light/Dark/Auto theme switching
 */

const Theme = {
    THEMES: {
        LIGHT: 'light',
        DARK: 'dark',
        AUTO: 'auto'
    },

    // Get current theme
    getCurrent() {
        return App.storage.get(App.KEYS.THEME) || this.THEMES.LIGHT;
    },

    // Set theme
    set(theme) {
        if (theme === this.THEMES.AUTO) {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        } else {
            document.documentElement.setAttribute('data-theme', theme);
        }
        App.storage.set(App.KEYS.THEME, theme);
        this.updateThemeUI();
    },

    // Toggle between light and dark
    toggle() {
        const current = this.getCurrent();
        if (current === this.THEMES.DARK) {
            this.set(this.THEMES.LIGHT);
        } else {
            this.set(this.THEMES.DARK);
        }
    },

    // Get effective theme (resolves auto)
    getEffective() {
        const theme = this.getCurrent();
        if (theme === this.THEMES.AUTO) {
            return window.matchMedia('(prefers-color-scheme: dark)').matches
                ? this.THEMES.DARK
                : this.THEMES.LIGHT;
        }
        return theme;
    },

    // Is dark mode active
    isDark() {
        return this.getEffective() === this.THEMES.DARK;
    },

    // Update theme toggle UI elements
    updateThemeUI() {
        const isDark = this.isDark();
        const toggles = document.querySelectorAll('[data-theme-toggle]');

        toggles.forEach(toggle => {
            if (isDark) {
                toggle.classList.add('active');
            } else {
                toggle.classList.remove('active');
            }
        });
    },

    // Initialize theme with system preference listener
    init() {
        const current = this.getCurrent();
        this.set(current);

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (this.getCurrent() === this.THEMES.AUTO) {
                document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
                this.updateThemeUI();
            }
        });
    }
};

// Initialize theme on load
$(document).ready(() => Theme.init());
