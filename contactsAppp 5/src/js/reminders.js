/**
 * Android Contacts App - Reminders Module
 * Natural language reminder parsing and management
 */

const Reminders = {
    // Get all reminders
    getAll() {
        return App.storage.get(App.KEYS.REMINDERS) || [];
    },

    // Get reminders for a contact
    getByContact(contactId) {
        return this.getAll().filter(r => r.contactId === contactId);
    },

    // Create reminder
    create(reminderData) {
        const reminders = this.getAll();
        const newReminder = {
            id: App.generateId(),
            contactId: reminderData.contactId,
            text: reminderData.text,
            dueDate: reminderData.dueDate,
            isCompleted: false,
            isSnoozed: false,
            snoozeUntil: null,
            createdAt: new Date().toISOString()
        };

        reminders.push(newReminder);
        App.storage.set(App.KEYS.REMINDERS, reminders);
        App.addTimelineEvent(reminderData.contactId, 'reminder_created', `Reminder set: ${reminderData.text}`);

        return newReminder;
    },

    // Parse natural language input
    parseNaturalLanguage(text, contactId) {
        const lowerText = text.toLowerCase();
        let dueDate = new Date();
        let reminderText = text;

        // Parse time patterns
        const patterns = [
            { regex: /tomorrow/i, addDays: 1 },
            { regex: /next week/i, addDays: 7 },
            { regex: /in (\d+) days?/i, addDays: null },
            { regex: /in (\d+) hours?/i, addHours: null },
            { regex: /this evening/i, setHour: 18 },
            { regex: /this morning/i, setHour: 9 },
            { regex: /tonight/i, setHour: 20 },
            { regex: /next month/i, addDays: 30 }
        ];

        patterns.forEach(pattern => {
            const match = lowerText.match(pattern.regex);
            if (match) {
                if (pattern.addDays !== null && pattern.addDays !== undefined) {
                    dueDate.setDate(dueDate.getDate() + pattern.addDays);
                } else if (match[1] && pattern.regex.toString().includes('days')) {
                    dueDate.setDate(dueDate.getDate() + parseInt(match[1]));
                } else if (match[1] && pattern.regex.toString().includes('hours')) {
                    dueDate.setHours(dueDate.getHours() + parseInt(match[1]));
                } else if (pattern.setHour) {
                    dueDate.setHours(pattern.setHour, 0, 0, 0);
                }
                reminderText = text.replace(match[0], '').trim();
            }
        });

        // Clean up reminder text
        reminderText = reminderText.replace(/^(call|message|email|contact|remind me to)\s*/i, '').trim();
        if (!reminderText) reminderText = 'Follow up';

        return this.create({
            contactId,
            text: reminderText,
            dueDate: dueDate.toISOString()
        });
    },

    // Complete reminder
    complete(id) {
        const reminders = this.getAll();
        const index = reminders.findIndex(r => r.id === id);

        if (index === -1) return null;

        reminders[index].isCompleted = true;
        reminders[index].completedAt = new Date().toISOString();
        App.storage.set(App.KEYS.REMINDERS, reminders);

        App.addTimelineEvent(reminders[index].contactId, 'reminder_completed', `Reminder completed: ${reminders[index].text}`);

        return reminders[index];
    },

    // Snooze reminder
    snooze(id, hours = 1) {
        const reminders = this.getAll();
        const index = reminders.findIndex(r => r.id === id);

        if (index === -1) return null;

        const snoozeUntil = new Date();
        snoozeUntil.setHours(snoozeUntil.getHours() + hours);

        reminders[index].isSnoozed = true;
        reminders[index].snoozeUntil = snoozeUntil.toISOString();
        App.storage.set(App.KEYS.REMINDERS, reminders);

        return reminders[index];
    },

    // Delete reminder
    delete(id) {
        const reminders = this.getAll();
        const filtered = reminders.filter(r => r.id !== id);
        App.storage.set(App.KEYS.REMINDERS, filtered);
    },

    // Get overdue reminders
    getOverdue() {
        const now = new Date();
        return this.getAll().filter(r => {
            if (r.isCompleted) return false;
            if (r.isSnoozed && new Date(r.snoozeUntil) > now) return false;
            return new Date(r.dueDate) < now;
        });
    },

    // Get upcoming reminders
    getUpcoming() {
        const now = new Date();
        return this.getAll().filter(r => {
            if (r.isCompleted) return false;
            if (r.isSnoozed && new Date(r.snoozeUntil) > now) return false;
            return new Date(r.dueDate) >= now;
        }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    },

    // Check for due reminders (would trigger notifications)
    checkDue() {
        const overdue = this.getOverdue();
        return overdue;
    }
};
