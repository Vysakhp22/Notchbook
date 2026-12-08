import { chmod, mkdir, writeFile } from "node:fs/promises";
import { test as setup } from "@playwright/test";
import { getDevEnvironment } from "../dev-environment";
import { accountBPath, authPath, signInBrowser } from "./helpers";

setup(
  "authenticate both DEV users in Chromium",
  async ({ browser, baseURL }) => {
    setup.setTimeout(60_000);
    const { accounts, url } = getDevEnvironment();
    if (!baseURL || new URL(baseURL).hostname !== "127.0.0.1") {
      throw new Error("Start the local Notchbook build for DEV testing.");
    }
    const login = await fetch(new URL("/login", baseURL));
    const csp = login.headers.get("content-security-policy");
    const allowedConnections = csp
      ?.split(";")
      .find((directive) => directive.trim().startsWith("connect-src "))
      ?.trim()
      .split(/\s+/);
    if (!allowedConnections?.includes(new URL(url).origin)) {
      throw new Error(
        "The running build points to a different Supabase project. Rebuild against DEV before testing.",
      );
    }
    await mkdir("playwright/.auth", { recursive: true, mode: 0o700 });

    await chmod("playwright/.auth", 0o700);
    for (const [index, account] of accounts.entries()) {
      const context = await browser.newContext({ baseURL });
      try {
        await signInBrowser(await context.newPage(), account);
        const state = await context.storageState();
        const path = index === 0 ? authPath : accountBPath;
        await writeFile(path, JSON.stringify(state), { mode: 0o600 });
        await chmod(path, 0o600);
      } finally {
        await context.close();
      }
    }
  },
);
