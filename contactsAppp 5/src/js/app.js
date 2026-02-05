/**
 * Android Contacts App - Core Application Module
 * Handles LocalStorage, navigation, and common utilities
 */

const App = {
  // Storage Keys
  KEYS: {
    CONTACTS: 'contacts_app_contacts',
    SETTINGS: 'contacts_app_settings',
    REMINDERS: 'contacts_app_reminders',
    THEME: 'contacts_app_theme',
    PRIVACY: 'contacts_app_privacy',
    TIMELINE: 'contacts_app_timeline',
    PROFILE: 'contacts_app_profile'
  },

  // Initialize app
  init() {
    this.initTheme();
    this.initSampleData();
    this.bindGlobalEvents();
  },

  // LocalStorage Helpers
  storage: {
    get(key) {
      try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
      } catch (e) {
        console.error('Storage get error:', e);
        return null;
      }
    },

    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        console.error('Storage set error:', e);
        return false;
      }
    },

    remove(key) {
      try {
        localStorage.removeItem(key);
        return true;
      } catch (e) {
        console.error('Storage remove error:', e);
        return false;
      }
    },

    clear() {
      try {
        Object.values(App.KEYS).forEach(key => localStorage.removeItem(key));
        return true;
      } catch (e) {
        console.error('Storage clear error:', e);
        return false;
      }
    }
  },

  // Initialize theme
  initTheme() {
    const savedTheme = this.storage.get(this.KEYS.THEME) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
  },

  // Initialize sample data if empty
  initSampleData() {
    if (!this.storage.get(this.KEYS.CONTACTS)) {
      const sampleContacts = [
        {
          id: this.generateId(),
          firstName: 'Alice',
          lastName: 'Johnson',
          phone: '+1 123-456-7890',
          email: 'alice.johnson@email.com',
          address: '123 Main St, New York, NY',
          avatar: null,
          birthday: '1995-02-06', // Tomorrow!
          company: 'TechCorp Inc',
          jobTitle: 'Software Engineer',
          isFavorite: true,
          isEmergency: false,
          isPrivate: false,
          relationship: 'friend',
          notes: '',
          labels: ['tech', 'gym buddy'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: this.generateId(),
          firstName: 'Daniel',
          lastName: 'Smith',
          phone: '+1 234-567-8901',
          email: 'daniel.smith@email.com',
          address: '456 Oak Ave, Los Angeles, CA',
          avatar: null,
          birthday: '1988-02-10', // This week
          company: 'Design Studio',
          jobTitle: 'Creative Director',
          isFavorite: false,
          isEmergency: false,
          isPrivate: false,
          relationship: 'work',
          notes: '',
          labels: ['design'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: this.generateId(),
          firstName: 'Jessica',
          lastName: 'Lee',
          phone: '+1 345-678-9012',
          email: 'jessica.lee@email.com',
          address: '789 Pine Blvd, Chicago, IL',
          avatar: null,
          birthday: '1992-03-15',
          company: '',
          jobTitle: '',
          isFavorite: true,
          isEmergency: true,
          isPrivate: false,
          relationship: 'family',
          notes: 'Sister',
          labels: ['family'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: this.generateId(),
          firstName: 'Marcus',
          lastName: 'Tucker',
          phone: '+1 456-789-0123',
          email: 'marcus.tucker@email.com',
          address: '321 Elm St, Houston, TX',
          avatar: null,
          birthday: '1990-08-22',
          company: 'StartupXYZ',
          jobTitle: 'CEO',
          isFavorite: false,
          isEmergency: false,
          isPrivate: false,
          relationship: 'friend',
          notes: '',
          labels: ['networking'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: this.generateId(),
          firstName: 'Monica',
          lastName: 'Brown',
          phone: '+1 567-890-1234',
          email: 'monica.brown@email.com',
          address: '654 Maple Dr, Phoenix, AZ',
          avatar: null,
          birthday: '1985-02-04', // Today!
          company: 'Project Management Pro',
          jobTitle: 'Project Manager',
          isFavorite: false,
          isEmergency: false,
          isPrivate: false,
          relationship: 'work',
          notes: 'Project Manager',
          labels: ['work'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: this.generateId(),
          firstName: 'Sarah',
          lastName: 'Williams',
          phone: '+1 678-901-2345',
          email: 'sarah.williams@email.com',
          address: '987 Cedar Ln, Seattle, WA',
          avatar: null,
          birthday: '1965-07-12',
          company: '',
          jobTitle: '',
          isFavorite: true,
          isEmergency: false,
          isPrivate: false,
          relationship: 'family',
          notes: 'Mom',
          labels: ['family'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: this.generateId(),
          firstName: 'Mike',
          lastName: 'Davis',
          phone: '+1 789-012-3456',
          email: 'mike.davis@email.com',
          address: '147 Birch Way, Denver, CO',
          avatar: null,
          birthday: '1963-11-30',
          company: '',
          jobTitle: '',
          isFavorite: false,
          isEmergency: true,
          isPrivate: false,
          relationship: 'family',
          notes: 'Dad',
          labels: ['family'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: this.generateId(),
          firstName: 'Emily',
          lastName: 'Brown',
          phone: '+1 890-123-4567',
          email: 'emily.brown@email.com',
          address: '258 Walnut St, Boston, MA',
          avatar: null,
          birthday: '1994-05-25',
          company: 'Creative Agency',
          jobTitle: 'UX Designer',
          isFavorite: true,
          isEmergency: false,
          isPrivate: false,
          relationship: 'friend',
          notes: 'Best friend from college',
          labels: ['college', 'design'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      this.storage.set(this.KEYS.CONTACTS, sampleContacts);
    }

    if (!this.storage.get(this.KEYS.SETTINGS)) {
      const defaultSettings = {
        smartSuggestions: true,
        privacyMode: false,
        autoTheme: false
      };
      this.storage.set(this.KEYS.SETTINGS, defaultSettings);
    }

    if (!this.storage.get(this.KEYS.REMINDERS)) {
      this.storage.set(this.KEYS.REMINDERS, []);
    }

    if (!this.storage.get(this.KEYS.TIMELINE)) {
      this.storage.set(this.KEYS.TIMELINE, []);
    }
  },

  // Generate unique ID
  generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  },

  // Navigate to page
  navigate(page, params = {}) {
    const queryString = Object.keys(params).length
      ? '?' + new URLSearchParams(params).toString()
      : '';
    console.log('Navigating to:', page + queryString, 'params:', params);
    window.location.href = page + queryString;
  },

  // Get URL parameters
  getUrlParams() {
    const params = Object.fromEntries(new URLSearchParams(window.location.search));
    console.log('getUrlParams:', params, 'search:', window.location.search);
    return params;
  },

  // Show snackbar
  showSnackbar(message, actionText = null, actionCallback = null, duration = 4000) {
    const existingSnackbar = document.querySelector('.snackbar');
    if (existingSnackbar) {
      existingSnackbar.remove();
    }

    const snackbar = document.createElement('div');
    snackbar.className = 'snackbar';
    snackbar.innerHTML = `
      <span>${message}</span>
      ${actionText ? `<button class="snackbar-action">${actionText}</button>` : ''}
    `;

    document.body.appendChild(snackbar);

    if (actionText && actionCallback) {
      snackbar.querySelector('.snackbar-action').addEventListener('click', () => {
        actionCallback();
        snackbar.classList.remove('active');
      });
    }

    requestAnimationFrame(() => {
      snackbar.classList.add('active');
    });

    setTimeout(() => {
      snackbar.classList.remove('active');
      setTimeout(() => snackbar.remove(), 300);
    }, duration);
  },

  // Format date
  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  },

  // Format time
  formatTime(dateString) {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  },

  // Get initials from name
  getInitials(firstName, lastName) {
    const first = firstName ? firstName.charAt(0).toUpperCase() : '';
    const last = lastName ? lastName.charAt(0).toUpperCase() : '';
    return first + last || '?';
  },

  // Get avatar color based on name
  getAvatarColor(name) {
    const colors = [
      '#f87171', '#fb923c', '#fbbf24', '#a3e635',
      '#4ade80', '#22d3ee', '#60a5fa', '#a78bfa',
      '#f472b6', '#fb7185'
    ];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  },

  // Bind global events
  bindGlobalEvents() {
    // Handle back button
    document.querySelectorAll('[data-back]').forEach(btn => {
      btn.addEventListener('click', () => window.history.back());
    });

    // Handle navigation
    document.querySelectorAll('[data-navigate]').forEach(el => {
      el.addEventListener('click', () => {
        const page = el.getAttribute('data-navigate');
        this.navigate(page);
      });
    });
  },

  // Add timeline event
  addTimelineEvent(contactId, eventType, description) {
    const timeline = this.storage.get(this.KEYS.TIMELINE) || [];
    timeline.unshift({
      id: this.generateId(),
      contactId,
      eventType,
      description,
      timestamp: new Date().toISOString()
    });
    // Keep only last 100 events
    this.storage.set(this.KEYS.TIMELINE, timeline.slice(0, 100));
  },

  // Get current time period
  getCurrentTimePeriod() {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  },

  // Debounce function
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
};

// Initialize on DOM ready
$(document).ready(() => App.init());
