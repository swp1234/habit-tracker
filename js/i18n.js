/**
 * i18n Module - Multi-language Support
 * Supported: ko, en, ja, zh, es, pt, id, tr, de, fr, hi, ru
 */

class I18n {
    constructor() {
        this.translations = {};
        this.supportedLanguages = ['ko', 'en', 'ja', 'zh', 'es', 'pt', 'id', 'tr', 'de', 'fr', 'hi', 'ru'];
        this.currentLang = this.detectLanguage();
        document.documentElement.lang = this.currentLang;
        this.initialized = false;
    }

    /**
     * Detect language from localStorage or browser
     */
    detectLanguage() {
        try {
            const params = new URLSearchParams(window.location.search || '');
            const urlLang = params.get('lang');
            if (urlLang && this.supportedLanguages.includes(urlLang)) {
                return urlLang;
            }
        } catch (error) {}

        // Check localStorage first
        const saved = localStorage.getItem('language');
        if (saved && this.supportedLanguages.includes(saved)) {
            return saved;
        }

        // Check browser language
        const browserLang = navigator.language.split('-')[0];
        if (this.supportedLanguages.includes(browserLang)) {
            return browserLang;
        }

        // Default to English
        return 'en';
    }

    /**
     * Load translations for a specific language
     */
    async loadTranslations(lang) {
        if (this.translations[lang]) {
            return this.translations[lang];
        }

        try {
            if (window.location.protocol === 'file:') {
                this.translations[lang] = {};
                return this.translations[lang];
            }
            const response = await fetch(`js/locales/${lang}.json?v=20261226`);
            if (!response.ok) throw new Error(`Failed to load ${lang}`);
            this.translations[lang] = await response.json();
            return this.translations[lang];
        } catch (error) {
            console.error(`Error loading language ${lang}:`, error);
            return {};
        }
    }

    /**
     * Get translation for a key (dot notation: 'app.title')
     */
    t(key) {
        if (!this.translations[this.currentLang]) {
            return key;
        }

        const keys = key.split('.');
        let value = this.translations[this.currentLang];

        for (const k of keys) {
            if (typeof value === 'object' && value !== null && k in value) {
                value = value[k];
            } else {
                return key;
            }
        }

        return typeof value === 'string' ? value : key;
    }

    /**
     * Change language and update UI
     */
    async setLanguage(lang) {
        if (!this.supportedLanguages.includes(lang)) {
            return;
        }

        await this.loadTranslations(lang);
        this.currentLang = lang;
        localStorage.setItem('language', lang);
        document.documentElement.lang = lang;

        // Update all DOM elements with data-i18n attribute
        this.updateUI();

        // Dispatch custom event
        document.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
    }

    /**
     * Update all UI text based on current language
     */
    updateUI() {
        const goalChart = document.getElementById('goal-chart-link');
        if (goalChart) goalChart.href = `/portal/tools/${this.currentLang === 'en' ? '' : `${this.currentLang}/`}mandala-chart.html`;
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = this.t(key);
            if (translation && translation !== key) {
                element.placeholder = translation;
            }
        });
    }

    /**
     * Get current language
     */
    getCurrentLanguage() {
        return this.currentLang;
    }

    /**
     * Get human-readable language name
     */
    getLanguageName(lang) {
        const names = {
            ko: 'Korean',
            en: 'English',
            ja: 'Japanese',
            zh: 'Chinese',
            es: 'Spanish',
            pt: 'Portuguese',
            id: 'Indonesian',
            tr: 'Turkish',
            de: 'German',
            fr: 'French',
            hi: 'Hindi',
            ru: 'Russian'
        };
        return names[lang] || lang;
    }

    /**
     * Initialize i18n
     */
    async init() {
        await this.loadTranslations(this.currentLang);
        this.updateUI();
        this.setupLanguageSwitcher();
        this.initialized = true;
    }

    /**
     * Setup language switcher UI
     */
    setupLanguageSwitcher() {
        const langToggle = document.getElementById('lang-toggle');
        const langMenu = document.getElementById('lang-menu');

        if (!langToggle || !langMenu) return;

        // Toggle menu
        langToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            langMenu.classList.toggle('hidden');
        });

        // Close menu on outside click
        document.addEventListener('click', (e) => {
            if (!langToggle.contains(e.target) && !langMenu.contains(e.target)) {
                langMenu.classList.add('hidden');
            }
        });

        // Language option click
        document.querySelectorAll('.lang-option').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const lang = btn.getAttribute('data-lang');
                await this.setLanguage(lang);
                langMenu.classList.add('hidden');

                // Update active state
                document.querySelectorAll('.lang-option').forEach(b => {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
            });
        });

        // Mark current language as active
        document.querySelectorAll('.lang-option').forEach(btn => {
            if (btn.getAttribute('data-lang') === this.currentLang) {
                btn.classList.add('active');
            }
        });
    }
}

// Global i18n instance
const i18n = new I18n();

// Initialize when DOM is ready
(async function initI18n() {
    if (document.readyState === 'loading') {
        await new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve));
    }
    try {
        await i18n.init();
    } catch (e) {
        console.warn('i18n init failed:', e);
    } finally {
        // Ensure initialized flag is set even on failure to prevent app hang
        i18n.initialized = true;
    }
})();
