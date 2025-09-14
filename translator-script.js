// Arabic-English Translator Application JavaScript
class TranslatorApp {
    constructor() {
        this.sourceText = document.getElementById('sourceText');
        this.translateBtn = document.getElementById('translateBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.translationResult = document.getElementById('translationResult');
        this.sourceLanguage = document.getElementById('sourceLanguage');
        this.targetLanguage = document.getElementById('targetLanguage');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.welcomeSection = document.getElementById('welcomeSection');
        this.copyBtn = document.getElementById('copyBtn');
        this.speakBtn = document.getElementById('speakBtn');
        this.outputActions = document.getElementById('outputActions');
        this.toast = document.getElementById('toast');
        
        this.sourceLang = 'auto';
        this.targetLang = 'en';
        this.currentTranslation = null;

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Translation functionality
        this.translateBtn.addEventListener('click', () => this.performTranslation());
        this.sourceText.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.performTranslation();
            }
        });

        // Real-time language detection
        this.sourceText.addEventListener('input', () => {
            this.detectAndUpdateLanguage();
            const text = this.sourceText.value.trim();
            if (text.length === 0) {
                this.showWelcomeSection();
                this.clearTranslation();
            }
        });

        // Clear functionality
        this.clearBtn.addEventListener('click', () => this.clearAll());

        // Copy and speak functionality
        this.copyBtn.addEventListener('click', () => this.copyTranslation());
        this.speakBtn.addEventListener('click', () => this.speakTranslation());

        // Sample phrase buttons
        document.querySelectorAll('.phrase-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const text = btn.getAttribute('data-text');
                this.sourceText.value = text;
                this.detectAndUpdateLanguage();
                this.performTranslation();
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideHistory();
            }
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                this.sourceText.focus();
            }
        });
    }

    detectAndUpdateLanguage() {
        const text = this.sourceText.value.trim();
        if (!text) {
            this.sourceLanguage.textContent = 'اكتشاف تلقائي / Auto-detect';
            this.sourceLanguage.className = '';
            this.sourceLang = 'auto';
            this.targetLang = 'en';
            return;
        }

        const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
        const englishChars = (text.match(/[a-zA-Z]/g) || []).length;

        if (arabicChars > englishChars) {
            this.sourceLanguage.textContent = 'عربي / Arabic';
            this.sourceLanguage.className = 'language-detected arabic';
            this.targetLanguage.textContent = 'إنجليزي / English';
            this.sourceLang = 'ar';
            this.targetLang = 'en';
        } else if (englishChars > 0) {
            this.sourceLanguage.textContent = 'English / إنجليزي';
            this.sourceLanguage.className = 'language-detected english';
            this.targetLanguage.textContent = 'عربي / Arabic';
            this.sourceLang = 'en';
            this.targetLang = 'ar';
        } else {
            this.sourceLanguage.textContent = 'اكتشاف تلقائي / Auto-detect';
            this.sourceLanguage.className = '';
            this.sourceLang = 'auto';
            this.targetLang = 'en';
        }
    }

    async performTranslation() {
        const text = this.sourceText.value.trim();
        if (!text) {
            this.showToast('يرجى إدخال نص للترجمة / Please enter text to translate', 'error');
            return;
        }

        this.showLoading();
        this.hideWelcomeSection();

        try {
            const response = await fetch('/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    text: text,
                    source: this.sourceLang,
                    target: this.targetLang
                })
            });

            const data = await response.json();

            if (response.ok) {
                this.displayTranslation(data.translated_text);
            } else {
                this.showToast(data.error || 'حدث خطأ في الترجمة / Translation error occurred', 'error');
            }
        } catch (error) {
            console.error('Translation error:', error);
            this.showToast('خطأ في الاتصال / Connection error', 'error');
        } finally {
            this.hideLoading();
        }
    }

    displayTranslation(translatedText) {
        this.currentTranslation = translatedText;
        
        // Display translation
        this.translationResult.innerHTML = `
            <div class="translation-text" dir="${this.targetLang === 'ar' ? 'rtl' : 'ltr'}">
                ${translatedText}
            </div>
        `;
        
        this.translationResult.classList.add('has-content');
        this.outputActions.style.display = 'flex';
    }

    clearTranslation() {
        this.translationResult.innerHTML = `
            <div class="placeholder-text">
                <i class="fas fa-language"></i>
                <p>الترجمة ستظهر هنا</p>
                <p>Translation will appear here</p>
            </div>
        `;
        this.translationResult.classList.remove('has-content');
        this.outputActions.style.display = 'none';
        this.targetLanguage.textContent = 'الترجمة / Translation';
        this.currentTranslation = null;
    }

    clearAll() {
        this.sourceText.value = '';
        this.clearTranslation();
        this.detectAndUpdateLanguage();
        this.showWelcomeSection();
    }

    async copyTranslation() {
        if (!this.currentTranslation) return;

        try {
            await navigator.clipboard.writeText(this.currentTranslation);
            this.showToast('تم نسخ الترجمة / Translation copied');
        } catch (error) {
            console.error('Copy error:', error);
            this.showToast('فشل في النسخ / Copy failed', 'error');
        }
    }

    speakTranslation() {
        if (!this.currentTranslation) return;

        const utterance = new SpeechSynthesisUtterance(this.currentTranslation);
        utterance.lang = this.targetLang === 'ar' ? 'ar-SA' : 'en-US';
        speechSynthesis.speak(utterance);
    }

    showLoading() {
        this.loadingSpinner.style.display = 'block';
    }

    hideLoading() {
        this.loadingSpinner.style.display = 'none';
    }

    showWelcomeSection() {
        this.welcomeSection.style.display = 'block';
    }

    hideWelcomeSection() {
        this.welcomeSection.style.display = 'none';
    }

    showToast(message, type = 'success') {
        this.toast.textContent = message;
        this.toast.className = `toast ${type}`;
        this.toast.classList.add('show');

        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.translator = new TranslatorApp();
    
    // Add keyboard shortcut info to the page
    console.log('Translator App Shortcuts:');
    console.log('Ctrl+K: Focus input');
    console.log('Ctrl+Enter: Translate');
    console.log('Escape: Close modals');
});
