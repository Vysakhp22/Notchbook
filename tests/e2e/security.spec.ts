import { expect, test } from "@playwright/test";

test("serves restrictive browser headers on public and library routes", async ({
  request,
}) => {
  const nonces = new Set<string>();
  for (const path of ["/", "/login", "/app", "/app/items/new"]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const headers = response.headers();
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["content-security-policy"]).toContain("object-src 'none'");
    expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
    const scripts = headers["content-security-policy"]
      .split("; ")
      .find((directive) => directive.startsWith("script-src "));
    expect(scripts).toContain("'strict-dynamic'");
    expect(scripts).not.toContain("'unsafe-inline'");
    const nonce = /'nonce-([^']+)'/.exec(scripts ?? "")?.[1];
    expect(nonce).toBeTruthy();
    nonces.add(nonce ?? "");
    expect(await response.text()).toContain(`nonce="${nonce}"`);
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
  expect(nonces.size).toBe(4);
});

test("keeps demo auth inputs disabled without hydration", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
  });
  try {
    const page = await context.newPage();
    await page.goto("/login");
    await expect(page.getByLabel("Email")).toBeDisabled();
    await expect(page.getByLabel("Password", { exact: true })).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Log in", exact: true }),
    ).toBeDisabled();
  } finally {
    await context.close();
  }
});

test("hydrates the public page and library without CSP violations", async ({
  page,
}) => {
  const violations: string[] = [];
  await page.exposeFunction("recordPolicyViolation", (directive: string) => {
    violations.push(directive);
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      const instrumentation = window as Window & {
        recordPolicyViolation?: (directive: string) => void;
      };
      instrumentation.recordPolicyViolation?.(event.effectiveDirective);
    });
  });
  await page.goto("/");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await page.getByRole("searchbox").fill("docker");
  await page.getByRole("link", { name: "Explore the product" }).click();
  await expect(
    page.getByRole("heading", { name: "Find what you saved." }),
  ).toBeVisible();
  expect(violations).toEqual([]);
});
