import { Page } from "@playwright/test";
import { Logger } from "winston";

export const fixture = {
    // @ts-ignore
    page: undefined as Page,
    logger: undefined as Logger,
    // scenario name sanitized for file paths
    scenarioNameSafe: '' as string,
    // attach function from Cucumber World to attach artifacts to report
    attach: undefined as unknown as (data: any, mediaType: string) => Promise<void>,
}