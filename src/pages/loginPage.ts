import PlaywrightWrapper from "../helper/wrapper/PlaywrightWrappers";
import { Page, expect } from "@playwright/test";

export class LoginPage {
readonly page: Page;
private pw: PlaywrightWrapper;

constructor(page: Page) {
    this.page = page;
    this.pw = new PlaywrightWrapper(this.page);
}

async goto() {
    // BASEURL should be set by your getEnv() / hooks
    await this.pw.goto(process.env.BASEURL!);
}

private usernameInput() {
    // prefer stable test ids if you have them
    return this.page.locator('#exampleInputEmail');
}

private nextButton() {
    return this.page.locator('app-button[btntext="Next"]');
}

private passwordInput() {
    return this.page.locator('input[type="password"]');
}

private loginButton() {
    return this.page.locator('app-button[btntext="Login"]');
}

private verifyLandingPage() {
    return this.page.locator('//div[normalize-space(text())="Clients"]');
}

async verifyLogin() {
    await expect(this.verifyLandingPage()).toBeVisible();
}

async enterUsername(username: string) {
    await expect(this.usernameInput()).toBeVisible();
    await this.pw.fill('#exampleInputEmail', username);
}

async clickNext() {
    await this.pw.waitAndClick('app-button[btntext="Next"]');
}

async enterPassword(password: string) {
    await expect(this.passwordInput()).toBeVisible();
    await this.pw.fill('input[type="password"]', password);
}

async clickLogin() {
    await this.pw.waitAndClick('app-button[btntext="Login"]');
}

async login(username: string, password: string) {
    await this.enterUsername(username);
    await this.clickNext();
    await this.enterPassword(password);
    await this.clickLogin();
    await this.verifyLogin();
}
}
