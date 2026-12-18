// backend.js - Backend logic & response store for Renewable Energy Site (Enugu, Nigeria)

const STORE_KEY = 're_ng_emails_2026_v1';

const NG_CONTACT_LINES = {
    callMainDisplay: '+234 803 000 1122',
    callMainHref: 'tel:+2348030001122',
    callBackupDisplay: '+234 809 000 3344',
    callBackupHref: 'tel:+2348090003344',
    whatsappNumber: '2348030001122',
    whatsappDisplay: '+234 803 000 1122'
};

/**
 * Checks whether an inputted email follows a basic valid format:
 * - Non-empty and no spaces
 * - Exactly one '@' separating username and domain
 * - Domain contains '.' and a top-level domain of at least 2 characters
 */
function checkBasicEmailFormat(email) {
    const value = (email || '').trim();

    if (!value) {
        return { valid: false, message: 'Email address cannot be empty.' };
    }
    if (value.includes(' ')) {
        return { valid: false, message: 'Email address cannot contain spaces.' };
    }

    const basicPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!basicPattern.test(value)) {
        return {
            valid: false,
            message: 'Invalid format. Please use a valid format such as name@example.com or name@domain.ng.'
        };
    }

    return { valid: true, message: 'Valid basic email format.' };
}

function normalizeNgPhoneForWhatsApp(phone) {
    let digits = (phone || '').replace(/\D/g, '');
    if (digits.startsWith('0')) {
        digits = '234' + digits.slice(1);
    }
    return digits;
}

function createWhatsAppLink(messageText) {
    return `https://wa.me/${NG_CONTACT_LINES.whatsappNumber}?text=${encodeURIComponent(messageText)}`;
}

function getAllEmailSubmissions() {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : [];
}

function recordEmailSubmission(payload) {
    const list = getAllEmailSubmissions();
    const item = {
        id: 'EML-' + Date.now().toString().slice(-6),
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        service: payload.service,
        message: payload.message,
        sentAt: new Date().toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }),
        status: 'Waiting for Response',
        replyText: '',
        repliedAt: ''
    };

    list.unshift(item);
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
    return item;
}

function sendBackendResponse(id, replyText) {
    const list = getAllEmailSubmissions();
    const index = list.findIndex(entry => entry.id === id);
    if (index !== -1) {
        list[index].status = 'Response Sent';
        list[index].replyText = replyText;
        list[index].repliedAt = new Date().toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
        localStorage.setItem(STORE_KEY, JSON.stringify(list));
        return true;
    }
    return false;
}

function deleteEmailSubmission(id) {
    const remaining = getAllEmailSubmissions().filter(entry => entry.id !== id);
    localStorage.setItem(STORE_KEY, JSON.stringify(remaining));
}