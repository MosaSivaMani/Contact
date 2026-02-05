// QR Modal Redesign Script
// This script updates the QR modal to match the reference design with profile photo overlay

(function () {
    // Wait for DOM to be ready
    $(document).ready(function () {
        console.log('QR Modal Redesign: Initializing...');

        // Function to update QR modal structure
        function updateQRModalStructure() {
            const $qrModal = $('#qrModal');
            if ($qrModal.length === 0) {
                console.log('QR Modal not found, will update on first open');
                return;
            }

            // Update modal width
            $qrModal.find('.modal').css('width', '340px');

            // Check if already updated
            if ($qrModal.find('.qr-container-new').length > 0) {
                console.log('QR Modal already updated');
                return;
            }

            // Replace old container with new structure
            const $oldContainer = $qrModal.find('.qr-container');
            if ($oldContainer.length > 0) {
                $oldContainer.replaceWith(`
                    <div class="qr-container-new">
                        <div class="qr-code-wrapper">
                            <div class="qr-code" id="qrCode"></div>
                            <div class="qr-avatar-overlay" id="qrAvatarOverlay"></div>
                        </div>
                        <div class="qr-name" id="qrName"></div>
                        <div class="qr-subtitle" id="qrSubtitle"></div>
                        <div class="qr-actions-new">
                            <button class="qr-action-btn-new qr-action-primary" id="shareBtnNew">
                                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                                </svg>
                                <span>Share</span>
                            </button>
                            <button class="qr-action-btn-new" id="messageBtnNew">
                                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                                </svg>
                                <span>Message</span>
                            </button>
                            <button class="qr-action-btn-new" id="emailBtnNew">
                                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                                </svg>
                                <span>Email</span>
                            </button>
                        </div>
                    </div>
                `);
                console.log('QR Modal structure updated successfully');
            }
        }

        // Update structure immediately
        updateQRModalStructure();

        // Also update when modal is opened (in case it hasn't loaded yet)
        setTimeout(updateQRModalStructure, 500);

        // Override the share QR button click handler
        $(document).on('click', '#shareQrBtn', function () {
            // Ensure structure is updated
            updateQRModalStructure();

            // Populate profile photo overlay after modal opens
            setTimeout(function () {
                const $avatarOverlay = $('#qrAvatarOverlay');
                const contactName = $('#qrName').text();

                if (contactName && $avatarOverlay.length > 0) {
                    // Get contact data from localStorage
                    const contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
                    const contact = contacts.find(c =>
                        `${c.firstName} ${c.lastName}` === contactName
                    );

                    if (contact) {
                        const initials = App.getInitials(contact.firstName, contact.lastName);
                        const color = App.getAvatarColor(contact.firstName + contact.lastName);

                        if (contact.avatar) {
                            $avatarOverlay.html(`<img src="${contact.avatar}" alt="${contactName}" style="width: 100%; height: 100%; object-fit: cover;">`);
                        } else {
                            $avatarOverlay.html(`
                                <div style="width: 100%; height: 100%; background: ${color}; color: white; 
                                    display: flex; align-items: center; justify-content: center; 
                                    font-weight: 600; font-size: 1.25rem;">
                                    ${initials}
                                </div>
                            `);
                        }
                    }
                }
            }, 100);
        });

        // Bind new action button events (using event delegation)
        $(document).on('click', '#shareBtnNew', function () {
            const contactName = $('#qrName').text();
            const contactInfo = $('#qrSubtitle').text();

            if (navigator.share) {
                navigator.share({
                    title: contactName,
                    text: `Contact: ${contactName}\\n${contactInfo}`
                }).catch(err => console.log('Share cancelled'));
            } else {
                App.showSnackbar('Sharing not supported on this device');
            }
        });

        $(document).on('click', '#messageBtnNew', function () {
            const phone = $('#qrSubtitle').text();
            if (phone && phone.includes('+') || phone.match(/\\d/)) {
                window.location.href = 'sms:' + phone.replace(/[^0-9+]/g, '');
            } else {
                App.showSnackbar('No phone number available');
            }
        });

        $(document).on('click', '#emailBtnNew', function () {
            const info = $('#qrSubtitle').text();
            if (info && info.includes('@')) {
                window.location.href = 'mailto:' + info;
            } else {
                App.showSnackbar('No email address available');
            }
        });

        console.log('QR Modal Redesign: Initialization complete');
    });
})();
