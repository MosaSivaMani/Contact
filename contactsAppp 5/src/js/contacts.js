/**
 * Android Contacts App - Contacts Management Module
 * Handles CRUD operations, search, filter, sort
 */

const Contacts = {
    // Get all contacts
    getAll() {
        const contacts = App.storage.get(App.KEYS.CONTACTS) || [];
        const settings = App.storage.get(App.KEYS.SETTINGS) || {};
        const privacy = App.storage.get(App.KEYS.PRIVACY) || {};

        // Filter out private contacts if privacy mode is locked
        if (privacy.isLocked) {
            return contacts.filter(c => !c.isPrivate);
        }
        return contacts;
    },

    // Get contact by ID
    getById(id) {
        const contacts = this.getAll();
        return contacts.find(c => c.id === id) || null;
    },

    // Create new contact
    create(contactData) {
        const contacts = App.storage.get(App.KEYS.CONTACTS) || [];
        const newContact = {
            id: App.generateId(),
            firstName: contactData.firstName || '',
            lastName: contactData.lastName || '',
            phone: contactData.phone || '',
            email: contactData.email || '',
            address: contactData.address || '',
            avatar: contactData.avatar || null,
            birthday: contactData.birthday || null,
            anniversary: contactData.anniversary || null,
            company: contactData.company || '',
            jobTitle: contactData.jobTitle || '',
            website: contactData.website || '',
            isFavorite: contactData.isFavorite || false,
            isEmergency: contactData.isEmergency || false,
            isPrivate: contactData.isPrivate || false,
            relationship: contactData.relationship || null,
            notes: contactData.notes || '',
            labels: contactData.labels || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        contacts.push(newContact);
        App.storage.set(App.KEYS.CONTACTS, contacts);
        App.addTimelineEvent(newContact.id, 'created', `Contact ${newContact.firstName} ${newContact.lastName} created`);

        return newContact;
    },

    // Update contact
    update(id, updates) {
        const contacts = App.storage.get(App.KEYS.CONTACTS) || [];
        const index = contacts.findIndex(c => c.id === id);

        if (index === -1) return null;

        const oldContact = { ...contacts[index] };
        contacts[index] = {
            ...contacts[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        App.storage.set(App.KEYS.CONTACTS, contacts);

        // Track changes for change receipt
        const changes = [];
        Object.keys(updates).forEach(key => {
            if (oldContact[key] !== updates[key] && key !== 'updatedAt') {
                changes.push({ field: key, oldValue: oldContact[key], newValue: updates[key] });
            }
        });

        if (changes.length > 0) {
            App.addTimelineEvent(id, 'updated', `Updated: ${changes.map(c => c.field).join(', ')}`);
        }

        return contacts[index];
    },

    // Delete contact
    delete(id) {
        const contacts = App.storage.get(App.KEYS.CONTACTS) || [];
        const contact = contacts.find(c => c.id === id);
        const filtered = contacts.filter(c => c.id !== id);

        App.storage.set(App.KEYS.CONTACTS, filtered);

        if (contact) {
            App.addTimelineEvent(id, 'deleted', `Contact ${contact.firstName} ${contact.lastName} deleted`);
        }

        return contact;
    },

    // Restore deleted contact
    restore(contact) {
        const contacts = App.storage.get(App.KEYS.CONTACTS) || [];
        contacts.push(contact);
        App.storage.set(App.KEYS.CONTACTS, contacts);
        App.addTimelineEvent(contact.id, 'restored', `Contact ${contact.firstName} ${contact.lastName} restored`);
    },

    // Search contacts
    search(query) {
        const contacts = this.getAll();
        const lowerQuery = query.toLowerCase().trim();

        if (!lowerQuery) return contacts;

        return contacts.filter(c => {
            const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
            const phone = (c.phone || '').replace(/[^0-9]/g, '');
            const queryDigits = lowerQuery.replace(/[^0-9]/g, '');

            return fullName.includes(lowerQuery) ||
                (c.email || '').toLowerCase().includes(lowerQuery) ||
                (queryDigits && phone.includes(queryDigits));
        });
    },

    // Filter contacts
    filter(contacts, filterType) {
        switch (filterType) {
            case 'favorites':
                return contacts.filter(c => c.isFavorite);
            case 'family':
                return contacts.filter(c => c.relationship === 'family');
            case 'friends':
                return contacts.filter(c => c.relationship === 'friend');
            case 'work':
                return contacts.filter(c => c.relationship === 'work');
            case 'emergency':
                return contacts.filter(c => c.isEmergency);
            case 'recent':
                return contacts.filter(c => c.lastInteraction)
                    .sort((a, b) => new Date(b.lastInteraction) - new Date(a.lastInteraction))
                    .slice(0, 10);
            default:
                return contacts;
        }
    },

    // Sort contacts
    sort(contacts, sortType = 'asc') {
        return [...contacts].sort((a, b) => {
            const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
            const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();

            if (sortType === 'desc') {
                return nameB.localeCompare(nameA);
            }
            return nameA.localeCompare(nameB);
        });
    },

    // Group contacts by first letter
    groupByLetter(contacts) {
        const sorted = this.sort(contacts);
        const groups = {};

        sorted.forEach(contact => {
            const letter = (contact.firstName || contact.lastName || '?').charAt(0).toUpperCase();
            if (!groups[letter]) {
                groups[letter] = [];
            }
            groups[letter].push(contact);
        });

        return groups;
    },

    // Get favorites
    getFavorites() {
        return this.filter(this.getAll(), 'favorites');
    },

    // Get recent contacts
    getRecent() {
        return this.filter(this.getAll(), 'recent');
    },

    // Toggle favorite
    toggleFavorite(id) {
        const contact = this.getById(id);
        if (contact) {
            return this.update(id, { isFavorite: !contact.isFavorite });
        }
        return null;
    },

    // Generate vCard data
    generateVCard(contact) {
        return `BEGIN:VCARD
VERSION:3.0
N:${contact.lastName};${contact.firstName};;;
FN:${contact.firstName} ${contact.lastName}
TEL;TYPE=CELL:${contact.phone}
EMAIL:${contact.email}
ADR;TYPE=HOME:;;${contact.address};;;;
END:VCARD`;
    },

    // Check for duplicates
    findDuplicates(newContact, excludeId = null) {
        const contacts = this.getAll().filter(c => c.id !== excludeId);
        const duplicates = [];

        contacts.forEach(contact => {
            let score = 0;
            let matchedFields = [];

            // Phone match (high weight)
            if (newContact.phone && contact.phone) {
                const phone1 = newContact.phone.replace(/[^0-9]/g, '');
                const phone2 = contact.phone.replace(/[^0-9]/g, '');
                if (phone1 === phone2) {
                    score += 50;
                    matchedFields.push('phone');
                }
            }

            // Email match (high weight)
            if (newContact.email && contact.email) {
                if (newContact.email.toLowerCase() === contact.email.toLowerCase()) {
                    score += 40;
                    matchedFields.push('email');
                }
            }

            // Name match (medium weight)
            const name1 = `${newContact.firstName} ${newContact.lastName}`.toLowerCase().trim();
            const name2 = `${contact.firstName} ${contact.lastName}`.toLowerCase().trim();
            if (name1 === name2) {
                score += 30;
                matchedFields.push('name');
            } else if (this.similarityScore(name1, name2) > 0.8) {
                score += 20;
                matchedFields.push('name (similar)');
            }

            if (score >= 30) {
                duplicates.push({
                    contact,
                    score,
                    matchedFields
                });
            }
        });

        return duplicates.sort((a, b) => b.score - a.score);
    },

    // Calculate string similarity
    similarityScore(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;

        if (longer.length === 0) return 1.0;

        const costs = [];
        for (let i = 0; i <= longer.length; i++) {
            let lastValue = i;
            for (let j = 0; j <= shorter.length; j++) {
                if (i === 0) {
                    costs[j] = j;
                } else if (j > 0) {
                    let newValue = costs[j - 1];
                    if (longer.charAt(i - 1) !== shorter.charAt(j - 1)) {
                        newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                    }
                    costs[j - 1] = lastValue;
                    lastValue = newValue;
                }
            }
            if (i > 0) costs[shorter.length] = lastValue;
        }

        return (longer.length - costs[shorter.length]) / longer.length;
    },

    // Get upcoming birthdays in next N days
    getUpcomingBirthdays(days = 30) {
        const contacts = this.getAll();
        const today = new Date();
        const upcomingBirthdays = [];

        contacts.forEach(contact => {
            if (!contact.birthday) return;

            const birthday = new Date(contact.birthday);
            const thisYearBirthday = new Date(
                today.getFullYear(),
                birthday.getMonth(),
                birthday.getDate()
            );

            // If birthday already passed this year, check next year
            if (thisYearBirthday < today) {
                thisYearBirthday.setFullYear(today.getFullYear() + 1);
            }

            const daysUntil = Math.ceil((thisYearBirthday - today) / (1000 * 60 * 60 * 24));

            if (daysUntil <= days) {
                upcomingBirthdays.push({
                    contact,
                    daysUntil,
                    date: thisYearBirthday,
                    age: thisYearBirthday.getFullYear() - birthday.getFullYear()
                });
            }
        });

        return upcomingBirthdays.sort((a, b) => a.daysUntil - b.daysUntil);
    },

    // Get contacts with birthdays today
    getBirthdaysToday() {
        return this.getUpcomingBirthdays(0).filter(b => b.daysUntil === 0);
    },

    // Get contacts with birthdays this week
    getBirthdaysThisWeek() {
        return this.getUpcomingBirthdays(7);
    },

    // Format birthday display
    formatBirthdayDisplay(daysUntil) {
        if (daysUntil === 0) return '🎂 Today!';
        if (daysUntil === 1) return '🎁 Tomorrow';
        if (daysUntil <= 7) return `🎈 In ${daysUntil} days`;
        return `In ${daysUntil} days`;
    },

    // Get contact statistics
    getStats() {
        const contacts = this.getAll();
        return {
            total: contacts.length,
            favorites: contacts.filter(c => c.isFavorite).length,
            family: contacts.filter(c => c.relationship === 'family').length,
            work: contacts.filter(c => c.relationship === 'work').length,
            friends: contacts.filter(c => c.relationship === 'friend').length,
            emergency: contacts.filter(c => c.isEmergency).length,
            withBirthday: contacts.filter(c => c.birthday).length,
            withEmail: contacts.filter(c => c.email).length,
            withAddress: contacts.filter(c => c.address).length
        };
    }
};
