import { test, expect } from "@playwright/test";

test("đăng nhập HCNS và xem hồ sơ", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /đăng nhập|sign in/i }).click();
  await expect(page).toHaveURL(/\/hr/);
  await expect(page.getByRole("heading", { name: "Hồ sơ nhân sự" })).toBeVisible();
});

test("API mock health", async ({ request }) => {
  const res = await request.get("/api/v1/health");
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  expect(json.mock).toBe(true);
});
