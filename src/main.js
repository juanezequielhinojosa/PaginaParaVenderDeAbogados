// Initialize Lucide icons
const initIcons = () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIcons);
} else {
    initIcons();
}

// Navbar scroll effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('py-4', 'bg-white/95', 'backdrop-blur-xl', 'border-b', 'border-slate-100');
        navbar.classList.remove('py-8', 'bg-transparent');
    } else {
        navbar.classList.remove('py-4', 'bg-white/95', 'backdrop-blur-xl', 'border-b', 'border-slate-100');
        navbar.classList.add('py-8', 'bg-transparent');
    }
});

// Mobile Menu Toggle
const menuToggle = document.getElementById('menu-toggle');
const menuClose = document.getElementById('menu-close');
const mobileMenu = document.getElementById('mobile-menu');

menuToggle.addEventListener('click', () => {
    mobileMenu.classList.remove('translate-x-full');
});

menuClose.addEventListener('click', () => {
    mobileMenu.classList.add('translate-x-full');
});

// Close menu on link click
const mobileLinks = mobileMenu.querySelectorAll('a');
mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('translate-x-full');
    });
});

// i18n Logic
let currentLang = localStorage.getItem('lang') || 'es';
let translations = {};

const loadTranslations = async (lang) => {
    try {
        const response = await fetch(`/locales/${lang}.json`);
        if (!response.ok) throw new Error(`Failed to load ${lang} translations`);
        translations = await response.json();
        updateDOM();
    } catch (error) {
        console.error('Error loading translations:', error);
    }
};

const updateDOM = () => {
    // Update text content
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[key]) {
            el.innerHTML = translations[key];
        }
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[key]) {
            el.setAttribute('placeholder', translations[key]);
        }
    });

    // Update toggle buttons
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
        langToggle.textContent = currentLang === 'es' ? 'EN' : 'ES';
    }

    // Update HTML lang attribute
    document.documentElement.lang = currentLang;

    // Update page title
    if (translations['page_title']) {
        document.title = translations['page_title'];
    }
};

const toggleLanguage = () => {
    currentLang = currentLang === 'es' ? 'en' : 'es';
    localStorage.setItem('lang', currentLang);
    loadTranslations(currentLang);
};

// Event Listeners for Language Toggle
document.getElementById('lang-toggle')?.addEventListener('click', toggleLanguage);
document.getElementById('lang-toggle-mobile')?.addEventListener('click', toggleLanguage);

// Form Submission Handling
const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData.entries());
        
        // Disable button and show loading state
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-50', 'cursor-not-allowed');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = `
            <span class="animate-pulse">${currentLang === 'es' ? 'Enviando...' : 'Sending...'}</span>
        `;

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                // Success
                contactForm.reset();
                formStatus.classList.remove('hidden', 'bg-red-50', 'text-red-600');
                formStatus.classList.add('bg-green-50', 'text-green-600');
                formStatus.textContent = currentLang === 'es' 
                    ? '¡Mensaje enviado con éxito! Te contactaremos pronto.' 
                    : 'Message sent successfully! We will contact you soon.';
                
                // Hide button
                submitBtn.classList.add('hidden');
            } else {
                throw new Error('Form submission failed');
            }
        } catch (error) {
            // Error
            formStatus.classList.remove('hidden', 'bg-green-50', 'text-green-600');
            formStatus.classList.add('bg-red-50', 'text-red-600');
            formStatus.textContent = currentLang === 'es'
                ? 'Hubo un error al enviar el mensaje. Por favor, intentá de nuevo.'
                : 'There was an error sending the message. Please try again.';
            
            // Re-enable button
            submitBtn.disabled = false;
            submitBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            submitBtn.innerHTML = originalBtnText;
        }
    });
}

// Initial load
loadTranslations(currentLang);
