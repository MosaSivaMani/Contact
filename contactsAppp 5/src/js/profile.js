$(document).ready(function () {
    // Load Data
    loadProfileData();
    loadStats();

    // --- Profile Data Logic ---
    function loadProfileData() {
        if (typeof App === 'undefined') return;

        const defaultProfile = {
            name: 'Mosa Siva',
            title: 'Software Engineer Intern',
            phone: '+1 234 567 8900',
            email: 'mosa.siva@email.com'
        };

        const profile = App.storage.get(App.KEYS.PROFILE) || defaultProfile;

        // Update Header
        $('.profile-header-section .name').text(profile.name);
        // Safely update subtitle (Title + Icons)
        const $subtitle = $('.profile-header-section .subtitle');
        // Replace text node only
        $subtitle.contents().filter(function () { return this.nodeType == 3; }).first().replaceWith(profile.title + ' ');

        // Update Share Card (Using IDs)
        $('#shareName').text(profile.name);
        $('#sharePhone').text(profile.phone);
        $('#shareEmail').text(profile.email);

        // Update Avatar
        const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=C7D2FE&color=1E1B4B&size=200`;
        $('.avatar-large img').attr('src', avatarUrl);

        // Update QR
        const qrData = `MARD:${profile.name};TEL:${profile.phone};EMAIL:${profile.email};;`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
        $('#shareQRImage').attr('src', qrUrl);
    }

    // --- Edit Modal Logic ---
    $('#editProfileBtn').click(() => {
        const profile = App.storage.get(App.KEYS.PROFILE) || {
            name: 'Mosa Siva',
            title: 'Software Engineer Intern',
            phone: '+1 234 567 8900',
            email: 'mosa.siva@email.com'
        };

        $('#editName').val(profile.name);
        $('#editTitle').val(profile.title);
        $('#editPhone').val(profile.phone);
        $('#editEmail').val(profile.email);

        // Force visibility
        $('#editProfileModal').css({
            'display': 'flex',
            'opacity': '1',
            'visibility': 'visible'
        });
    });

    $('#closeEditModal').click(() => {
        $('#editProfileModal').hide();
    });

    $('#editProfileModal').click((e) => {
        if (e.target.id === 'editProfileModal') $('#editProfileModal').hide();
    });

    $('#editProfileForm').submit((e) => {
        e.preventDefault();
        const newProfile = {
            name: $('#editName').val().trim(),
            title: $('#editTitle').val().trim(),
            phone: $('#editPhone').val().trim(),
            email: $('#editEmail').val().trim()
        };

        App.storage.set(App.KEYS.PROFILE, newProfile);
        loadProfileData(); // Refresh UI
        $('#editProfileModal').hide();
    });


    // --- Stats Logic ---
    function loadStats() {
        if (typeof Contacts !== 'undefined') {
            const contacts = Contacts.getAll();
            const favorites = contacts.filter(c => c.isFavorite).length;
            $('#statsContacts .stat-value').text(contacts.length);
            $('#statsFavorites .stat-value').text(favorites);
        }
        if (typeof Reminders !== 'undefined') {
            const reminders = Reminders.getAll().filter(r => !r.isCompleted).length;
            $('#statsReminders .stat-value').text(reminders);
        }
    }

    // --- Interactions ---
    $('#statsContacts').click(() => window.location.href = 'index.html');
    $('#statsFavorites').click(() => {
        sessionStorage.setItem('initialFilter', 'favorites');
        window.location.href = 'index.html';
    });
    $('#statsReminders').click(() => window.location.href = 'reminders.html');
    $('#settingsBtn').click(() => window.location.href = 'settings.html');

    // Share Actions
    $('#actionMessage').click(() => {
        const profile = App.storage.get(App.KEYS.PROFILE) || { phone: '+12345678900' };
        window.location.href = `sms:${profile.phone}?body=Here is my contact info...`;
    });

    $('#actionLink').click(() => {
        const profile = App.storage.get(App.KEYS.PROFILE) || { name: 'mosasiva' };
        const link = `https://example.com/profile/${profile.name.replace(/\s+/g, '').toLowerCase()}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(link).then(() => alert('Link copied via Clipboard API!'));
        } else {
            alert('Clipboard access not enabled');
        }
    });

    $('#actionSaveQR').click(() => {
        const img = document.getElementById('shareQRImage');
        if (img) {
            const link = document.createElement('a');
            link.href = img.src;
            link.download = 'profile-qr.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    });

    $('#actionShare').click(async () => {
        const profile = App.storage.get(App.KEYS.PROFILE) || { name: 'Mosa Siva' };
        if (navigator.share) {
            try {
                await navigator.share({
                    title: profile.name,
                    text: 'Contact Profile',
                    url: 'https://example.com/profile'
                });
            } catch (err) {
                console.error('Share failed', err);
            }
        } else {
            alert('Web Share not supported');
        }
    });
});
