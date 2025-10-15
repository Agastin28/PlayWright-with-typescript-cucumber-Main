import { Page } from "@playwright/test";
import { fixture } from "../../hooks/pageFixture";

export default class PlaywrightWrapper {

    constructor(private page: Page) { }

    async goto(url: string) {
        await this.page.goto(url, {
            waitUntil: "domcontentloaded"
        });
    }

    async waitAndClick(locator: string) {
        const element = this.page.locator(locator);
        await element.waitFor({
            state: "visible"
        });
        await this.highlightAndScreenshot(locator, 'before-click');
        await element.click();
    }

    async navigateTo(link: string) {
        await this.highlightAndScreenshot(link, 'before-navigation');
        await Promise.all([
            this.page.waitForNavigation(),
            this.page.click(link)
        ])
    }

    async fill(locator: string, value: string) {
        const element = this.page.locator(locator);
        await element.waitFor({ state: 'visible' });
        await this.highlightAndScreenshot(locator, `before-fill`);
        await element.fill(value);
    }

    private async highlightAndScreenshot(locator: string, reason: string) {
        try {
            const el = this.page.locator(locator);
            await el.waitFor({ state: 'attached', timeout: 5000 });
            const handle = await el.elementHandle();
            if (!handle) throw new Error('ElementHandle not found for locator: ' + locator);

            // Apply a temporary highlight within the page context
            await handle.evaluate((node: any) => {
                try {
                    node.__origOutline = node.style && node.style.outline;
                    if (node.style) {
                        node.style.outline = '4px solid #ff0000';
                        node.style.outlineOffset = '2px';
                    }
                    if (node.scrollIntoView) {
                        node.scrollIntoView({ block: 'center', inline: 'center' } as any);
                    }
                } catch { /* ignore */ }
            });

            const safeLocator = locator.replace(/[<>:"/\\|?*]/g, '_').slice(0, 80);
            const filePath = `./test-results/screenshots/${fixture.scenarioNameSafe}_${reason}_${safeLocator}.png`;
            const buffer = await this.page.screenshot({ path: filePath, type: 'png' });

            if (fixture.attach) {
                await fixture.attach(buffer, 'image/png');
            }

            // Revert highlight, best-effort
            await handle.evaluate((node: any) => {
                try {
                    if (node && node.style) {
                        node.style.outline = (node.__origOutline || '');
                        delete node.__origOutline;
                    }
                } catch { /* ignore */ }
            });
        } catch (e) {
            // Non-fatal: log and continue
            try { fixture.logger?.warn?.(`Highlight screenshot failed for ${locator}: ${e}`); } catch { }
        }
    }

}