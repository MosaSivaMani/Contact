/**
 * Android Contacts App - Blocked Numbers Module
 * Handles blocking/unblocking phone numbers
 */

const BlockedNumbers = {
    STORAGE_KEY: 'contacts_app_blocked',

    // Get all blocked numbers
    getAll() {
        return App.storage.get(this.STORAGE_KEY) || [];
    },

    // Check if a number is blocked
    isBlocked(phone) {
        if (!phone) return false;
        const normalized = this.normalizePhone(phone);
        const blocked = this.getAll();
        return blocked.some(b => this.normalizePhone(b.phone) === normalized);
    },

    // Normalize phone number for comparison
    normalizePhone(phone) {
        return (phone || '').replace(/[^0-9]/g, '');
    },

    // Block a number
    block(phone, contactId = null, name = null) {
        if (!phone) return false;

        if (this.isBlocked(phone)) return false;

        const blocked = this.getAll();
        blocked.unshift({
            id: App.generateId(),
            phone: phone,
            contactId: contactId,
            name: name || 'Unknown',
            blockedAt: new Date().toISOString()
        });

        App.storage.set(this.STORAGE_KEY, blocked);

        if (contactId) {
            App.addTimelineEvent(contactId, 'blocked', `Phone number blocked: ${phone}`);
        }

        return true;
    },

    // Unblock a number
    unblock(phone) {
        const normalized = this.normalizePhone(phone);
        const blocked = this.getAll();
        const filtered = blocked.filter(b => this.normalizePhone(b.phone) !== normalized);

        if (filtered.length === blocked.length) return false;

        App.storage.set(this.STORAGE_KEY, filtered);
        return true;
    },

    // Unblock by ID
    unblockById(id) {
        const blocked = this.getAll();
        const item = blocked.find(b => b.id === id);
        const filtered = blocked.filter(b => b.id !== id);

        App.storage.set(this.STORAGE_KEY, filtered);

        if (item && item.contactId) {
            App.addTimelineEvent(item.contactId, 'unblocked', `Phone number unblocked: ${item.phone}`);
        }

        return item;
    },

    // Get blocked count
    getCount() {
        return this.getAll().length;
    },

    // Block a contact (all their numbers)
    blockContact(contactId) {
        const contact = Contacts.getById(contactId);
        if (!contact || !contact.phone) return false;

        return this.block(
            contact.phone,
            contactId,
            `${contact.firstName} ${contact.lastName}`
        );
    },

    // Render blocked number card
    renderBlockedCard(item) {
        const timeAgo = App.formatDate(item.blockedAt);

        return `
      <div class="settings-item" style="margin-bottom: 8px;" data-id="${item.id}">
        <div class="left">
          <div class="avatar" style="width: 40px; height: 40px; border-radius: 50%; 
            background: var(--danger-color); color: white; display: flex; 
            align-items: center; justify-content: center; font-size: 1rem;">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM4 12c0-4.42 3.58-8 8-8 1.85 0 3.55.63 4.9 1.69L5.69 16.9C4.63 15.55 4 13.85 4 12zm8 8c-1.85 0-3.55-.63-4.9-1.69L18.31 7.1C19.37 8.45 20 10.15 20 12c0 4.42-3.58 8-8 8z"/>
            </svg>
          </div>
          <div>
            <div style="font-weight: 500; color: var(--text-primary);">${item.name}</div>
            <div style="font-size: 0.875rem; color: var(--text-secondary);">${item.phone}</div>
            <div style="font-size: 0.75rem; color: var(--text-tertiary);">Blocked ${timeAgo}</div>
          </div>
        </div>
        <button class="unblock-btn" data-id="${item.id}" 
          style="padding: 8px 16px; background: var(--chip-bg); color: var(--text-primary); 
          border: none; border-radius: 20px; font-size: 0.75rem; font-weight: 500; cursor: pointer;">
          Unblock
        </button>
      </div>
    `;
    }
};
