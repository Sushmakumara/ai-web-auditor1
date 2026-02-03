const puppeteer = require('puppeteer');

/**
 * Performs a deep audit of a website including performance metrics, 
 * DOM structure, and a visual snapshot.
 */
const runAudit = async (url) => {
    let browser;
    try {
        // 1. Launch Browser with Sandbox flags for deployment compatibility
        browser = await puppeteer.launch({ 
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox'] 
        });
        
        const page = await browser.newPage();
        
        // 2. Set realistic headers to avoid "Bot Detection"
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36');
        await page.setViewport({ width: 1280, height: 800 });

        console.log(`🚀 Starting scan: ${url}...`);
        
        // 3. Navigate with a 60s timeout for heavy sites
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });

        // 4. Capture Visual Snapshot (Base64) for the UI Preview
        const screenshot = await page.screenshot({ 
            encoding: 'base64',
            fullPage: false, // Set to true if you want the whole page, but it increases DB size
            type: 'jpeg',
            quality: 70 
        });

        // 5. Extract Data & Performance Metrics
        const auditData = await page.evaluate(async () => {
            // Helper: Largest Contentful Paint (LCP)
            const getLCP = () => {
                return new Promise((resolve) => {
                    let lcpValue = 0;
                    try {
                        new PerformanceObserver((entryList) => {
                            const entries = entryList.getEntries();
                            lcpValue = entries[entries.length - 1].startTime;
                        }).observe({ type: 'largest-contentful-paint', buffered: true });
                    } catch (e) { lcpValue = 0; }
                    
                    setTimeout(() => resolve(lcpValue), 2000);
                });
            };

            const lcp = await getLCP();

            // 6. Metadata Extraction
            const meta = {
                title: document.title,
                description: document.querySelector('meta[name="description"]')?.content || "None",
                ogImage: document.querySelector('meta[property="og:image"]')?.content || "None"
            };

            // 7. Structural Analysis (Headers & Accessibility)
            const headings = Array.from(document.querySelectorAll('h1, h2, h3')).map(h => ({
                tag: h.tagName,
                text: h.innerText.trim().substring(0, 100)
            }));

            const images = Array.from(document.querySelectorAll('img')).map(img => ({
                alt: img.alt || "MISSING",
                src: img.src.startsWith('http') ? img.src : window.location.origin + img.src
            }));

            const buttons = Array.from(document.querySelectorAll('button, a.btn, .button')).map(b => ({
                text: b.innerText.trim().substring(0, 50),
                ariaLabel: b.getAttribute('aria-label') || "NONE"
            }));

            return {
                performance: {
                    lcp: lcp.toFixed(2) + "ms",
                    domNodes: document.querySelectorAll('*').length,
                    loadTime: (window.performance.timing.loadEventEnd - window.performance.timing.navigationStart) + "ms"
                },
                structure: { headings, images, buttons, meta }
            };
        });

        await browser.close();

        // Attach the screenshot to the final data object
        return {
            ...auditData,
            screenshot: screenshot
        };

    } catch (error) {
        if (browser) await browser.close();
        console.error("Scraper Error:", error.message);
        throw error;
    }
};

module.exports = { runAudit };