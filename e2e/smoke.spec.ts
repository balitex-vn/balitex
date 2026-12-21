import { test, expect } from "@playwright/test";

test("đăng nhập admin và xem tài khoản hệ thống", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/tên đăng nhập|username/i).fill("admin");
  await page.getByLabel(/mật khẩu|password/i).fill("admin123");
  await page.getByRole("button", { name: /đăng nhập|sign in/i }).click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto("/users");
  await expect(page.getByRole("heading", { name: /tài khoản hệ thống|system accounts/i })).toBeVisible();
});

test("API health envelope", async ({ request }) => {
  const res = await request.get("/api/v1/health");
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  expect(json.error).toBeNull();
  expect(json.data?.status).toBe("ok");
});