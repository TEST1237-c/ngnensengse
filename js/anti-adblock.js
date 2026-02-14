/**
 * Détection des bloqueurs de publicité
 * Affiche un overlay si un ad blocker est détecté
 */
(function() {
    const STORAGE_KEY = 'nova_adblock_dismissed';

    function isAdBlockDismissed() {
        try {
            return sessionStorage.getItem(STORAGE_KEY) === '1';
        } catch (e) {}
        return false;
    }

    function setAdBlockDismissed() {
        try {
            sessionStorage.setItem(STORAGE_KEY, '1');
        } catch (e) {}
    }

    function detectAdBlock() {
        return new Promise((resolve) => {
            const test = document.createElement('div');
            test.id = 'ad-container';
            test.className = 'adsbox ad-banner ad-zone advertisement';
            test.innerHTML = '&nbsp;';
            test.style.cssText = 'position:absolute;left:-9999px;width:100px;height:100px;';
            document.body.appendChild(test);
            const check = () => {
                const style = getComputedStyle(test);
                const blocked = test.offsetHeight === 0 || style.display === 'none' || style.visibility === 'hidden' || test.offsetParent === null;
                test.remove();
                resolve(blocked);
            };
            requestAnimationFrame(() => setTimeout(check, 150));
        });
    }

    function showAdBlockOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'adblockOverlay';
        overlay.className = 'adblock-overlay';
        overlay.innerHTML = `
            <div class="adblock-card">
                <div class="adblock-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 8v4M12 16h.01"/>
                    </svg>
                </div>
                <h2>Bloqueur de publicités détecté</h2>
                <p>Désactive ton bloqueur de pub pour profiter pleinement de Nova Stream et soutenir le site.</p>
                <div class="adblock-actions">
                    <button type="button" class="btn-adblock-retry" id="adblockRetry">J'ai désactivé</button>
                    <button type="button" class="btn-adblock-dismiss" id="adblockDismiss">Continuer quand même</button>
                </div>
            </div>
        `;

        const style = document.createElement('style');
        style.textContent = `
            .adblock-overlay {
                position: fixed;
                inset: 0;
                background: rgba(0,0,0,0.9);
                backdrop-filter: blur(8px);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                padding: 2rem;
                animation: adblockFadeIn 0.3s ease;
            }
            @keyframes adblockFadeIn { from { opacity: 0; } to { opacity: 1; } }
            .adblock-card {
                max-width: 420px;
                background: var(--card, #111114);
                border: 1px solid var(--border, #27272a);
                border-radius: 20px;
                padding: 2.5rem;
                text-align: center;
                box-shadow: 0 24px 48px rgba(0,0,0,0.5);
            }
            .adblock-icon {
                width: 64px;
                height: 64px;
                margin: 0 auto 1.5rem;
                background: rgba(239, 68, 68, 0.2);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #ef4444;
            }
            .adblock-icon svg { width: 32px; height: 32px; }
            .adblock-card h2 {
                font-size: 1.35rem;
                margin-bottom: 0.75rem;
            }
            .adblock-card p {
                color: var(--muted, #a1a1aa);
                font-size: 0.95rem;
                line-height: 1.6;
                margin-bottom: 1.5rem;
            }
            .adblock-actions {
                display: flex;
                flex-direction: column;
                gap: 0.75rem;
            }
            .btn-adblock-retry {
                padding: 1rem 1.5rem;
                font-family: inherit;
                font-size: 1rem;
                font-weight: 600;
                color: white;
                background: linear-gradient(135deg, var(--accent, #7c3aed), #6d28d9);
                border: none;
                border-radius: 12px;
                cursor: pointer;
                transition: all 0.2s;
            }
            .btn-adblock-retry:hover {
                transform: translateY(-2px);
            }
            .btn-adblock-dismiss {
                padding: 0.75rem;
                font-family: inherit;
                font-size: 0.9rem;
                color: var(--muted, #a1a1aa);
                background: transparent;
                border: none;
                cursor: pointer;
                transition: color 0.2s;
            }
            .btn-adblock-dismiss:hover { color: var(--text, #fafafa); }
        `;
        document.head.appendChild(style);

        document.body.appendChild(overlay);

        document.getElementById('adblockRetry').addEventListener('click', () => {
            overlay.remove();
            location.reload();
        });

        document.getElementById('adblockDismiss').addEventListener('click', () => {
            setAdBlockDismissed();
            overlay.remove();
        });
    }

    async function init() {
        if (isAdBlockDismissed()) return;
        const blocked = await detectAdBlock();
        if (blocked) showAdBlockOverlay();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
