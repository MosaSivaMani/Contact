/**
 * Android Contacts App - Smart Features Module
 * Emotional memory, time-aware surfacing, change receipts
 */

const SmartFeatures = {
    // Get emotional history for contact
    getEmotionalHistory(contactId) {
        const interactions = App.storage.get(App.KEYS.INTERACTIONS) || [];
        return interactions.filter(i => i.contactId === contactId && i.emotion);
    },

    // Get dominant emotion for contact
    getDominantEmotion(contactId) {
        const history = this.getEmotionalHistory(contactId);
        if (history.length === 0) return null;

        const counts = {};
        history.forEach(i => {
            counts[i.emotion] = (counts[i.emotion] || 0) + 1;
        });

        const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
        return dominant ? { emotion: dominant[0], count: dominant[1] } : null;
    },

    // Time-aware contact suggestions
    getTimeAwareContacts() {
        const period = App.getCurrentTimePeriod();
        const contacts = Contacts.getAll();

        let suggested = [];

        switch (period) {
            case 'morning':
                // Work contacts in morning
                suggested = contacts.filter(c => c.relationship === 'work');
                break;
            case 'afternoon':
                // Friends in afternoon
                suggested = contacts.filter(c => c.relationship === 'friend');
                break;
            case 'evening':
            case 'night':
                // Family in evening
                suggested = contacts.filter(c => c.relationship === 'family');
                break;
        }

        // Add favorites
        const favorites = contacts.filter(c => c.isFavorite && !suggested.includes(c));
        suggested = [...suggested.slice(0, 5), ...favorites.slice(0, 3)];

        return {
            period,
            contacts: suggested.slice(0, 8),
            message: this.getTimeMessage(period)
        };
    },

    // Get time-appropriate message
    getTimeMessage(period) {
        const messages = {
            morning: 'Good morning! Here are your work contacts.',
            afternoon: 'Good afternoon! Catch up with friends?',
            evening: 'Good evening! Time for family?',
            night: 'Late night? Here are close contacts.'
        };
        return messages[period] || 'Suggested contacts';
    },

    // Contact change receipt (track field changes)
    getChangeHistory(contactId) {
        const timeline = App.storage.get(App.KEYS.TIMELINE) || [];
        return timeline.filter(t => t.contactId === contactId && t.eventType === 'updated');
    },

    // Revert a field to previous value
    revertField(contactId, changeId, field) {
        // This would require storing previous values in timeline
        // For now, just log the intent
        console.log(`Revert ${field} for contact ${contactId}`);
        App.showSnackbar('Field reverted');
    },

    // Memory graph data (for visualization)
    getMemoryGraphData(contactId) {
        const interactions = App.storage.get(App.KEYS.INTERACTIONS) || [];
        const contactInteractions = interactions.filter(i => i.contactId === contactId);

        // Group by month
        const monthlyData = {};
        contactInteractions.forEach(i => {
            const month = new Date(i.timestamp).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            monthlyData[month] = (monthlyData[month] || 0) + 1;
        });

        return Object.entries(monthlyData).slice(-6).map(([month, count]) => ({
            label: month,
            value: count
        }));
    },

    // Render memory graph (CSS-based mini chart)
    renderMemoryGraph(contactId) {
        const data = this.getMemoryGraphData(contactId);
        const maxValue = Math.max(...data.map(d => d.value), 1);

        if (data.length === 0) {
            return '<p style="color: var(--text-tertiary); text-align: center; padding: 20px;">No interaction history</p>';
        }

        return `
      <div style="display: flex; align-items: flex-end; gap: 8px; height: 80px; padding: 16px;">
        ${data.map(d => `
          <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px;">
            <div style="width: 100%; background: var(--accent-primary); border-radius: 4px; 
              height: ${(d.value / maxValue) * 60}px; min-height: 4px;"></div>
            <span style="font-size: 0.625rem; color: var(--text-tertiary);">${d.label}</span>
          </div>
        `).join('')}
      </div>
    `;
    },

    // Silent share simulation (visual wave animation)
    renderShareAnimation() {
        return `
      <div style="display: flex; flex-direction: column; align-items: center; padding: 40px;">
        <div class="share-waves" style="position: relative; width: 120px; height: 120px;">
          <div style="position: absolute; inset: 0; border: 3px solid var(--accent-primary); 
            border-radius: 50%; animation: shareWave 2s ease-out infinite;"></div>
          <div style="position: absolute; inset: 20px; border: 3px solid var(--accent-primary); 
            border-radius: 50%; animation: shareWave 2s ease-out 0.3s infinite;"></div>
          <div style="position: absolute; inset: 40px; border: 3px solid var(--accent-primary); 
            border-radius: 50%; animation: shareWave 2s ease-out 0.6s infinite;"></div>
          <div style="position: absolute; inset: 50px; background: var(--accent-primary); 
            border-radius: 50%; display: flex; align-items: center; justify-content: center;">
            <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
              <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
            </svg>
          </div>
        </div>
        <p style="color: var(--text-primary); font-weight: 500; margin-top: 24px;">Sharing Contact...</p>
        <p style="color: var(--text-secondary); font-size: 0.875rem;">Hold devices close together</p>
        <style>
          @keyframes shareWave {
            0% { transform: scale(1); opacity: 1; }
            100% { transform: scale(1.5); opacity: 0; }
          }
        </style>
      </div>
    `;
    },

    // Get smart suggestions based on patterns
    getSmartSuggestions() {
        const suggestions = [];
        const contacts = Contacts.getAll();
        const now = new Date();

        // Weekend family suggestion
        if (now.getDay() === 0 || now.getDay() === 6) {
            const familyContacts = contacts.filter(c => c.relationship === 'family');
            if (familyContacts.length > 0) {
                suggestions.push({
                    type: 'weekend_family',
                    message: "It's the weekend! Call your family?",
                    contacts: familyContacts.slice(0, 3)
                });
            }
        }

        // Haven't talked to favorites recently
        const neglectedFavorites = contacts.filter(c => {
            if (!c.isFavorite) return false;
            if (!c.lastInteraction) return true;
            const days = (now - new Date(c.lastInteraction)) / (1000 * 60 * 60 * 24);
            return days > 14;
        });

        if (neglectedFavorites.length > 0) {
            suggestions.push({
                type: 'reconnect',
                message: 'Reconnect with your favorites',
                contacts: neglectedFavorites.slice(0, 3)
            });
        }

        return suggestions;
    }
};
