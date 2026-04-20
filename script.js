class WordlyApp {
    constructor() {
        this.apiBase = 'https://api.dictionaryapi.dev/api/v2/entries/en';
        this.init();
    }

    init() {
        this.searchForm = document.getElementById('searchForm');
        this.searchInput = document.getElementById('searchInput');
        this.resultsContainer = document.getElementById('resultsContainer');

        this.searchForm.addEventListener('submit', (e) => this.handleSearch(e));
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch(e);
            }
        });
    }

    async handleSearch(e) {
        e.preventDefault();
        const word = this.searchInput.value.trim();

        if (!word) {
            this.showError('Please enter a word to search.');
            return;
        }

        this.showLoading();
        try {
            const data = await this.fetchDefinition(word);
            this.displayResults(data);
        } catch (error) {
            this.showError(error.message);
        }
    }

    async fetchDefinition(word) {
        const response = await fetch(`${this.apiBase}/${word}`);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const message = errorData.message || `No definitions found for "${word}"`;
            throw new Error(message);
        }

        return await response.json();
    }

    showLoading() {
        this.resultsContainer.innerHTML = `
            <div class="loading">
                🔍 Searching for definitions...
            </div>
        `;
    }

    showError(message) {
        this.resultsContainer.innerHTML = `
            <div class="error">
                <h2>😕 Oops!</h2>
                <p>${message}</p>
                <p>Try another word!</p>
            </div>
        `;
    }

    displayResults(entries) {
        if (!entries || entries.length === 0) {
            this.showError('No results found.');
            return;
        }

        const html = entries.map(entry => this.renderEntry(entry)).join('');
        this.resultsContainer.innerHTML = html;
        this.attachAudioListeners();
    }

    renderEntry(entry) {
        const { word, phonetic, phonetics, meanings } = entry;

        const audioSrc = phonetics?.find(p => p.audio)?.audio || '';
        const hasAudio = audioSrc;

        const meaningHtml = meanings.map(meaning => {
            const { partOfSpeech, definitions } = meaning;
            const defHtml = definitions.slice(0, 3).map(def => {
                const { definition, example, synonyms } = def;
                const synHtml = synonyms && synonyms.length ?
                    `<div class="synonyms">${synonyms.slice(0, 5).map(syn =>
                        `<span class="synonym-tag" data-word="${syn}">${syn}</span>`
                    ).join('')}</div>` : '';

                return `
                    <div class="definition">
                        <div class="definition-text">${definition}</div>
                        ${example ? `<div class="example">"${example}"</div>` : ''}
                        ${synHtml}
                    </div>
                `;
            }).join('');

            return `
                <div class="part-of-speech">${partOfSpeech}</div>
                ${defHtml}
            `;
        }).join('');

        return `
            <article class="word-entry">
                <header class="word-header">
                    <h1 class="word-title">${word}</h1>
                    ${phonetic ? `<div class="pronunciation">${phonetic}</div>` : ''}
                    ${hasAudio ? `<button class="audio-btn" data-audio="${audioSrc}">🔊 Play Audio</button>` : ''}
                </header>
                <div class="meanings">
                    ${meaningHtml}
                </div>
            </article>
        `;
    }

    attachAudioListeners() {
        const audioBtns = document.querySelectorAll('.audio-btn');
        audioBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const audioSrc = btn.dataset.audio;
                const audio = new Audio(audioSrc);
                audio.play().catch(e => {
                    console.warn('Audio playback failed:', e);
                });
            });
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WordlyApp();
});