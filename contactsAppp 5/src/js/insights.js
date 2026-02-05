/**
 * Android Contacts App - Insights Module
 * Contact health scores, interaction analysis, smart suggestions
 */

const Insights = {
    // Calculate contact health score (0-100)
    getHealthScore(contact) {
        let score = 0;
        const weights = {
            hasPhone: 20,
            hasEmail: 15,
            hasAddress: 10,
            hasRelationship: 10,
            hasAvatar: 10,
            hasNotes: 5,

            hasReminder: 5,
            isFavorite: 5,
            hasMood: 5
        };

        if (contact.phone) score += weights.hasPhone;
        if (contact.email) score += weights.hasEmail;
        if (contact.address) score += weights.hasAddress;
        if (contact.relationship) score += weights.hasRelationship;
        if (contact.avatar) score += weights.hasAvatar;
        if (contact.notes) score += weights.hasNotes;
        if (contact.isFavorite) score += weights.isFavorite;
        if (contact.mood) score += weights.hasMood;

        // Has active reminder
        const reminders = Reminders.getByContact(contact.id);
        if (reminders.some(r => !r.isCompleted)) score += weights.hasReminder;

        return Math.min(100, score);
    },

    // Get health score class
    getHealthClass(score) {
        if (score >= 70) return 'good';
        if (score >= 40) return 'medium';
        return 'low';
    },

    // Get missing info suggestions
    getMissingInfo(contact) {
        const missing = [];

        if (!contact.phone) missing.push({ field: 'phone', label: 'Phone number', priority: 'high' });
        if (!contact.email) missing.push({ field: 'email', label: 'Email address', priority: 'medium' });
        if (!contact.address) missing.push({ field: 'address', label: 'Address', priority: 'low' });
        if (!contact.relationship) missing.push({ field: 'relationship', label: 'Relationship', priority: 'low' });
        if (!contact.avatar) missing.push({ field: 'avatar', label: 'Photo', priority: 'low' });

        return missing;
    },

    // Get best time to contact (based on past interactions)
    getBestTimeToContact(contact) {
        const interactions = (App.storage.get(App.KEYS.INTERACTIONS) || [])
            .filter(i => i.contactId === contact.id);

        if (interactions.length < 3) {
            // Default based on relationship
            if (contact.relationship === 'work') return { time: '10:00 AM', period: 'morning' };
            if (contact.relationship === 'family') return { time: '7:00 PM', period: 'evening' };
            return { time: '2:00 PM', period: 'afternoon' };
        }

        // Analyze interaction times
        const hourCounts = {};
        interactions.forEach(i => {
            const hour = new Date(i.timestamp).getHours();
            hourCounts[hour] = (hourCounts[hour] || 0) + 1;
        });

        const bestHour = Object.entries(hourCounts)
            .sort((a, b) => b[1] - a[1])[0][0];

        const period = bestHour < 12 ? 'morning' : bestHour < 17 ? 'afternoon' : 'evening';
        const time = new Date(0, 0, 0, bestHour).toLocaleTimeString('en-US', {
            hour: 'numeric',
            hour12: true
        });

        return { time, period };
    },

    // Get smart nudges for a contact
    getNudges(contact) {
        const nudges = [];
        const now = new Date();

        // Long time no contact
        if (contact.lastInteraction) {
            const daysSince = Math.floor((now - new Date(contact.lastInteraction)) / (1000 * 60 * 60 * 24));
            if (daysSince > 30 && contact.isFavorite) {
                nudges.push({
                    type: 'reconnect',
                    message: `You haven't contacted ${contact.firstName} in ${daysSince} days`,
                    priority: 'high'
                });
            } else if (daysSince > 60) {
                nudges.push({
                    type: 'reconnect',
                    message: `It's been ${daysSince} days since your last interaction`,
                    priority: 'medium'
                });
            }
        }

        // Birthday reminder (would need birthdate field)
        // Missing important info
        const missing = this.getMissingInfo(contact);
        if (missing.some(m => m.priority === 'high')) {
            nudges.push({
                type: 'complete_profile',
                message: 'Consider adding a phone number',
                priority: 'medium'
            });
        }

        // Overdue reminders
        const reminders = Reminders.getByContact(contact.id);
        const overdue = reminders.filter(r => !r.isCompleted && new Date(r.dueDate) < now);
        if (overdue.length > 0) {
            nudges.push({
                type: 'reminder',
                message: `${overdue.length} overdue reminder${overdue.length > 1 ? 's' : ''}`,
                priority: 'high'
            });
        }

        return nudges;
    },

    // Get all contacts sorted by who needs attention
    getContactsNeedingAttention() {
        const contacts = Contacts.getAll();

        return contacts.map(contact => ({
            contact,
            score: this.getHealthScore(contact),
            nudges: this.getNudges(contact),
            heat: this.getInteractionHeat(contact)
        }))
            .filter(c => c.nudges.length > 0 || c.score < 50)
            .sort((a, b) => {
                // Prioritize by nudge priority and health score
                const aPriority = a.nudges.some(n => n.priority === 'high') ? 2 : a.nudges.length > 0 ? 1 : 0;
                const bPriority = b.nudges.some(n => n.priority === 'high') ? 2 : b.nudges.length > 0 ? 1 : 0;
                if (aPriority !== bPriority) return bPriority - aPriority;
                return a.score - b.score;
            });
    },

    // Render health score card
    renderHealthCard(contact) {
        const score = this.getHealthScore(contact);
        const scoreClass = this.getHealthClass(score);
        const missing = this.getMissingInfo(contact);

        return `
      <div class="health-score">
        <div class="health-circle ${scoreClass}">${score}</div>
        <div class="health-info">
          <h4>Contact Health</h4>
          <p>${score >= 70 ? 'Profile complete!' : `Add ${missing[0]?.label.toLowerCase()} to improve`}</p>
        </div>
      </div>
    `;
    }
};
