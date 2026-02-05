/**
 * Android Contacts App - Duplicates Module
 * Advanced duplicate detection and merging
 */

const Duplicates = {
    // Find all duplicate groups
    findAllDuplicates() {
        const contacts = Contacts.getAll();
        const duplicateGroups = [];
        const processed = new Set();

        contacts.forEach(contact => {
            if (processed.has(contact.id)) return;

            const duplicates = Contacts.findDuplicates(contact, contact.id);
            if (duplicates.length > 0) {
                const group = {
                    primary: contact,
                    duplicates: duplicates.map(d => ({
                        ...d.contact,
                        matchScore: d.score,
                        matchedFields: d.matchedFields
                    }))
                };
                duplicateGroups.push(group);

                processed.add(contact.id);
                duplicates.forEach(d => processed.add(d.contact.id));
            }
        });

        return duplicateGroups;
    },

    // Merge two contacts
    merge(primaryId, secondaryId, fieldChoices = {}) {
        const primary = Contacts.getById(primaryId);
        const secondary = Contacts.getById(secondaryId);

        if (!primary || !secondary) return null;

        // Build merged contact
        const merged = { ...primary };

        Object.keys(fieldChoices).forEach(field => {
            if (fieldChoices[field] === 'secondary') {
                merged[field] = secondary[field];
            } else if (fieldChoices[field] === 'both') {
                // For certain fields, combine values
                if (field === 'notes') {
                    merged[field] = [primary[field], secondary[field]].filter(Boolean).join('\n');
                }
            }
        });

        // Keep the best data for non-specified fields
        ['phone', 'email', 'address'].forEach(field => {
            if (!merged[field] && secondary[field]) {
                merged[field] = secondary[field];
            }
        });

        // Merge favorites and emergency status
        merged.isFavorite = primary.isFavorite || secondary.isFavorite;
        merged.isEmergency = primary.isEmergency || secondary.isEmergency;

        // Update the primary contact
        Contacts.update(primaryId, merged);

        // Delete the secondary contact
        Contacts.delete(secondaryId);

        App.addTimelineEvent(primaryId, 'merged', `Merged with ${secondary.firstName} ${secondary.lastName}`);

        return Contacts.getById(primaryId);
    },

    // Auto-merge obvious duplicates (100% match)
    autoMerge() {
        const groups = this.findAllDuplicates();
        let mergedCount = 0;

        groups.forEach(group => {
            group.duplicates.forEach(dup => {
                if (dup.matchScore >= 90) {
                    this.merge(group.primary.id, dup.id);
                    mergedCount++;
                }
            });
        });

        return mergedCount;
    },

    // Merge all duplicates (force merge all)
    mergeAll() {
        const groups = this.findAllDuplicates();
        let mergedCount = 0;

        groups.forEach(group => {
            group.duplicates.forEach(dup => {
                // Merge all duplicates, keeping the primary contact's data
                this.merge(group.primary.id, dup.id);
                mergedCount++;
            });
        });

        return mergedCount;
    },

    // Get merge preview
    getMergePreview(primaryId, secondaryId, fieldChoices = {}) {
        const primary = Contacts.getById(primaryId);
        const secondary = Contacts.getById(secondaryId);

        if (!primary || !secondary) return null;

        const preview = { ...primary };

        Object.keys(fieldChoices).forEach(field => {
            if (fieldChoices[field] === 'secondary') {
                preview[field] = secondary[field];
            }
        });

        return {
            primary,
            secondary,
            result: preview,
            conflicts: this.getFieldConflicts(primary, secondary)
        };
    },

    // Get conflicting fields between two contacts
    getFieldConflicts(contact1, contact2) {
        const fields = ['firstName', 'lastName', 'phone', 'email', 'address', 'relationship', 'notes'];
        const conflicts = [];

        fields.forEach(field => {
            if (contact1[field] && contact2[field] && contact1[field] !== contact2[field]) {
                conflicts.push({
                    field,
                    value1: contact1[field],
                    value2: contact2[field]
                });
            }
        });

        return conflicts;
    },

    // Render duplicate comparison UI
    renderComparisonUI(primary, secondary) {
        return `
      <div class="duplicate-card">
        <div class="duplicate-header">
          <span class="duplicate-badge">${secondary.matchScore}% Match</span>
          <span style="color: var(--text-secondary); font-size: 0.875rem;">
            Matched: ${secondary.matchedFields.join(', ')}
          </span>
        </div>
        <div class="duplicate-compare">
          <div class="duplicate-side">
            <h4>Current</h4>
            <p><strong>${primary.firstName} ${primary.lastName}</strong></p>
            <p style="font-size: 0.875rem; color: var(--text-secondary);">${primary.phone || 'No phone'}</p>
            <p style="font-size: 0.875rem; color: var(--text-secondary);">${primary.email || 'No email'}</p>
          </div>
          <div class="duplicate-side">
            <h4>Duplicate</h4>
            <p><strong>${secondary.firstName} ${secondary.lastName}</strong></p>
            <p style="font-size: 0.875rem; color: var(--text-secondary);">${secondary.phone || 'No phone'}</p>
            <p style="font-size: 0.875rem; color: var(--text-secondary);">${secondary.email || 'No email'}</p>
          </div>
        </div>
        <div style="display: flex; gap: 8px; margin-top: 16px;">
          <button class="btn-merge" data-primary="${primary.id}" data-secondary="${secondary.id}" 
            style="flex: 1; padding: 10px; background: var(--accent-primary); color: white; border: none; border-radius: 8px; cursor: pointer;">
            Merge
          </button>
          <button class="btn-keep-both" data-primary="${primary.id}" data-secondary="${secondary.id}"
            style="flex: 1; padding: 10px; background: var(--chip-bg); color: var(--text-primary); border: none; border-radius: 8px; cursor: pointer;">
            Keep Both
          </button>
        </div>
      </div>
    `;
    }
};
