/**
 * Android Contacts App - Privacy Module
 * Private contacts with PIN protection
 */

const Privacy = {
    PIN_LENGTH: 4,
    MAX_ATTEMPTS: 5,
    LOCKOUT_DURATION: 60000, // 1 minute

    // Get privacy state
    getState() {
        return App.storage.get(App.KEYS.PRIVACY) || {
            isEnabled: false,
            isLocked: true,
            pin: null,
            failedAttempts: 0,
            lockoutUntil: null
        };
    },

    // Save privacy state
    saveState(state) {
        App.storage.set(App.KEYS.PRIVACY, state);
    },

    // Setup PIN
    setupPin(pin) {
        if (pin.length !== this.PIN_LENGTH) return false;

        const state = this.getState();
        state.isEnabled = true;
        state.pin = this.hashPin(pin);
        state.isLocked = true;
        this.saveState(state);

        return true;
    },

    // Simple hash function for PIN
    hashPin(pin) {
        let hash = 0;
        for (let i = 0; i < pin.length; i++) {
            const char = pin.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    },

    // Verify PIN
    verifyPin(pin) {
        const state = this.getState();

        // Check lockout
        if (state.lockoutUntil && new Date() < new Date(state.lockoutUntil)) {
            return { success: false, locked: true, remainingTime: new Date(state.lockoutUntil) - new Date() };
        }

        if (this.hashPin(pin) === state.pin) {
            state.isLocked = false;
            state.failedAttempts = 0;
            state.lockoutUntil = null;
            this.saveState(state);
            return { success: true };
        }

        // Failed attempt
        state.failedAttempts++;
        if (state.failedAttempts >= this.MAX_ATTEMPTS) {
            state.lockoutUntil = new Date(Date.now() + this.LOCKOUT_DURATION).toISOString();
            state.failedAttempts = 0;
        }
        this.saveState(state);

        return {
            success: false,
            attemptsRemaining: this.MAX_ATTEMPTS - state.failedAttempts
        };
    },

    // Lock private contacts
    lock() {
        const state = this.getState();
        state.isLocked = true;
        this.saveState(state);
    },

    // Unlock (after PIN verification)
    unlock() {
        const state = this.getState();
        state.isLocked = false;
        this.saveState(state);
    },

    // Check if locked
    isLocked() {
        const state = this.getState();
        return state.isEnabled && state.isLocked;
    },

    // Check if enabled
    isEnabled() {
        return this.getState().isEnabled;
    },

    // Disable privacy mode
    disable() {
        const state = this.getState();
        state.isEnabled = false;
        state.pin = null;
        state.isLocked = true;
        this.saveState(state);

        // Make all private contacts public
        const contacts = App.storage.get(App.KEYS.CONTACTS) || [];
        contacts.forEach(c => c.isPrivate = false);
        App.storage.set(App.KEYS.CONTACTS, contacts);
    },

    // Get private contacts count
    getPrivateCount() {
        const contacts = App.storage.get(App.KEYS.CONTACTS) || [];
        return contacts.filter(c => c.isPrivate).length;
    },

    // Auto-lock after timeout (call periodically)
    autoLockTimeout: null,
    startAutoLock(timeoutMs = 60000) {
        this.clearAutoLock();
        this.autoLockTimeout = setTimeout(() => {
            if (this.isEnabled() && !this.isLocked()) {
                this.lock();
                App.showSnackbar('Private contacts locked');
            }
        }, timeoutMs);
    },

    clearAutoLock() {
        if (this.autoLockTimeout) {
            clearTimeout(this.autoLockTimeout);
            this.autoLockTimeout = null;
        }
    },

    // Render PIN entry UI
    renderPinEntry(onSuccess, onCancel) {
        let enteredPin = '';

        const html = `
      <div class="pin-container" id="pinContainer">
        <h2 class="pin-title">Enter PIN</h2>
        <p class="pin-subtitle" style="color: var(--text-secondary); margin-bottom: 32px;">
          Access private contacts
        </p>
        <div class="pin-dots">
          ${Array(this.PIN_LENGTH).fill('<div class="pin-dot"></div>').join('')}
        </div>
        <div class="pin-keypad">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(key => `
            <button class="pin-key ${key === '' ? 'empty' : ''} ${key === '⌫' ? 'delete' : ''}" 
              data-key="${key}">${key}</button>
          `).join('')}
        </div>
        <p id="pinError" style="color: var(--danger-color); margin-top: 24px; min-height: 20px;"></p>
      </div>
    `;

        return {
            html,
            init: (container) => {
                const dots = container.querySelectorAll('.pin-dot');
                const errorEl = container.querySelector('#pinError');

                container.querySelectorAll('.pin-key').forEach(key => {
                    key.addEventListener('click', () => {
                        const value = key.dataset.key;

                        if (value === '⌫') {
                            enteredPin = enteredPin.slice(0, -1);
                        } else if (value !== '' && enteredPin.length < this.PIN_LENGTH) {
                            enteredPin += value;
                        }

                        // Update dots
                        dots.forEach((dot, i) => {
                            dot.classList.toggle('filled', i < enteredPin.length);
                        });

                        // Check PIN when complete
                        if (enteredPin.length === this.PIN_LENGTH) {
                            const result = this.verifyPin(enteredPin);
                            if (result.success) {
                                onSuccess();
                            } else if (result.locked) {
                                const seconds = Math.ceil(result.remainingTime / 1000);
                                errorEl.textContent = `Too many attempts. Try again in ${seconds}s`;
                            } else {
                                errorEl.textContent = `Incorrect PIN. ${result.attemptsRemaining} attempts left`;
                                enteredPin = '';
                                dots.forEach(dot => dot.classList.remove('filled'));
                            }
                        }
                    });
                });
            }
        };
    }
};

// Reset auto-lock on user activity
$(document).on('click touchstart', () => {
    if (Privacy.isEnabled() && !Privacy.isLocked()) {
        Privacy.startAutoLock();
    }
});
