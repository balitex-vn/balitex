import { test, expect } from "@playwright/test";

test("đăng nhập demo và xem dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /Nguyễn Văn A/i }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByRole("heading", { name: "Tổng quan" })).toBeVisible();
});

test("API mock health", async ({ request }) => {
  const res = await request.get("/api/v1/health");
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  expect(json.mock).toBe(true);
});

test("luồng mua hàng — trang procurement", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /Lê Mua Hàng/i }).click();
  await page.goto("/procurement");
  await expect(page.getByRole("heading", { name: "Mua hàng" })).toBeVisible();
});