import { Given, setDefaultTimeout, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { fixture } from "../../hooks/pageFixture";

import { LoginPage } from "../../pages/loginPage";


setDefaultTimeout(60 * 1000 * 2)

let loginPage: LoginPage;

Given('User navigates to the application', async function () {

    loginPage = new LoginPage(fixture.page);

    await fixture.page.goto(process.env.BASEURL!);
    fixture.logger.info("Navigated to the application")
});

When('User enter the username as {string} and click next button', async function (username) {
    await loginPage.enterUsername(username);
    await loginPage.clickNext();
});


When('User enter the password as {string} and click on Login button', async function (password) {
    await loginPage.enterPassword(password);
    await loginPage.clickLogin();
    fixture.logger.info("Clicked on Login button")
});

Then('Login should be success: Landing page should be client page', async function () {
    await loginPage.verifyLogin();
});