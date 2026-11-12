import { initTheme } from './theme.js';
import { initGlassEffects } from './glassEffects.js';
import { initSearch } from './search.js';

// Initialize App
    function init() {
        // 1. Setup Theme & Environment
        initTheme();

        // 2. Initialize Interactive Effects
        initGlassEffects();

        // 3. Initialize Search
        initSearch();

        // 4. Initialize Lucide Icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
}

// Safely execute whether DOM is still loading or already parsed
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

