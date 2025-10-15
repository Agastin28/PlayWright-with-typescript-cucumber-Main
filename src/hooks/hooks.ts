import { BeforeAll, AfterAll, Before, After } from "@cucumber/cucumber";
import { Browser, BrowserContext } from "@playwright/test";
import { fixture } from "./pageFixture";
import { invokeBrowser } from "../helper/browsers/browserManager";
import { getEnv } from "../helper/env/env";
import { createLogger } from "winston";
import { options } from "../helper/util/logger";
import fs = require("fs-extra");

let browser: Browser;
let context: BrowserContext;

BeforeAll(async function () {
    getEnv();
    browser = await invokeBrowser();
});
// It will trigger for not auth scenarios
Before({ tags: "not @auth" }, async function ({ pickle }) {
    const scenarioName = pickle.name + pickle.id
    const safeScenarioName = scenarioName.replace(/[<>:\"/\\|?*]/g, '_');
    // Ensure directories exist for artifacts
    fs.ensureDirSync("test-results/screenshots");
    fs.ensureDirSync(`test-results/logs/${safeScenarioName}`);
    context = await browser.newContext();
    const page = await context.newPage();
    fixture.page = page;
    fixture.logger = createLogger(options(safeScenarioName));
    fixture.scenarioNameSafe = safeScenarioName;
    // @ts-ignore - attach comes from Cucumber World
    fixture.attach = this.attach.bind(this);
});


// It will trigger for auth scenarios
Before({ tags: '@auth' }, async function ({ pickle }) {
    const scenarioName = pickle.name + pickle.id
    const safeScenarioName = scenarioName.replace(/[<>:\"/\\|?*]/g, '_');
    // Ensure directories exist for artifacts
    fs.ensureDirSync("test-results/screenshots");
    fs.ensureDirSync(`test-results/logs/${safeScenarioName}`);
    context = await browser.newContext({
        storageState: getStorageState(pickle.name),
    });
    const page = await context.newPage();
    fixture.page = page;
    fixture.logger = createLogger(options(safeScenarioName));
    fixture.scenarioNameSafe = safeScenarioName;
    // @ts-ignore - attach comes from Cucumber World
    fixture.attach = this.attach.bind(this);
});

After(async function ({ pickle }) {
    const scenarioName = pickle.name + pickle.id;
    const safeScenarioName = scenarioName.replace(/[<>:\"/\\|?*]/g, '_');
    const safeName = pickle.name.replace(/[<>:\"/\\|?*]/g, '_');
    const logPath = `./test-results/logs/${safeScenarioName}/log.log`;

    // Always take and attach a screenshot for each scenario
    const img = await fixture.page.screenshot(
        { path: `./test-results/screenshots/${safeName}-${pickle.id}.png`, type: "png" }
    );
    await this.attach(img, "image/png");

    // Attach the per-scenario log file if it exists
    if (fs.existsSync(logPath)) {
        await this.attach(fs.readFileSync(logPath), 'text/plain');
    }

    await fixture.page.close();
    await context.close();
});

AfterAll(async function () {
    await browser.close();
})

function getStorageState(user: string): string | { cookies: { name: string; value: string; domain: string; path: string; expires: number; httpOnly: boolean; secure: boolean; sameSite: "Strict" | "Lax" | "None"; }[]; origins: { origin: string; localStorage: { name: string; value: string; }[]; }[]; } {
    if (user.endsWith("admin"))
        return "src/helper/auth/admin.json";
    else if (user.endsWith("lead"))
        return "src/helper/auth/lead.json";
}



