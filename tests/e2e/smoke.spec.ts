import { expect, test } from "@playwright/test";

test("home links into the shop", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Handmade crochet",
  );
  await page.getByRole("link", { name: "Shop the collection" }).click();
  await expect(page).toHaveURL(/\/shop/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Shop");
});

test("demo cart: add a product and see it in the cart", async ({ page }) => {
  await page.goto("/shop/pumpkin-spice-amigurumi");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText(/Added\./)).toBeVisible();
  await page.getByRole("link", { name: "View cart" }).click();
  await expect(page.getByRole("heading", { name: "Summary" })).toBeVisible();
  await expect(page.getByText("Pumpkin spice amigurumi")).toBeVisible();
});

test("gallery filters by tag", async ({ page }) => {
  await page.goto("/gallery");
  await page.getByRole("button", { name: "Autumn" }).click();
  await expect(page.getByText("Pumpkin patch")).toBeVisible();
});

test("gallery lightbox is named and closes with Escape", async ({ page }) => {
  await page.goto("/gallery");
  await page.getByRole("button", { name: /Mushroom gatherer/ }).click();
  const dialog = page.getByRole("dialog", { name: "Mushroom gatherer" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("commission form shows validation and demo response", async ({ page }) => {
  await page.goto("/commissions");
  await page.getByLabel("Your name").fill("Mara");
  await page.locator("#commission-email").fill("mara@example.com");
  await page.getByLabel("What is it?").selectOption({
    label: "Amigurumi / plushie",
  });
  await page.getByLabel("Character or design").fill("A round frog");
  await page
    .getByLabel("Tell me more")
    .fill("A round frog in a tiny raincoat, about twenty centimetres tall.");
  await page.getByRole("button", { name: "Send my request" }).click();
  await expect(page.getByRole("heading", { name: "Request received" })).toBeVisible();
});

test("demo donation reaches the cart", async ({ page }) => {
  await page.goto("/donate");
  await page.getByText("$5.00").click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "Go to cart" }).click();
  await expect(page.getByRole("heading", { name: "Summary" })).toBeVisible();
  await expect(page.getByText("Yarn fund tip")).toBeVisible();
});

test("newsletter explains demo mode", async ({ page }) => {
  await page.goto("/contact");
  await page.locator("#newsletter-email").fill("mara@example.com");
  await page.getByRole("button", { name: "Join" }).click();
  await expect(page.getByText(/Demo mode/)).toBeVisible();
});

test("cart quantity stepper updates the line and total", async ({ page }) => {
  await page.goto("/shop/pumpkin-spice-amigurumi");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: "View cart" }).click();
  await page
    .getByRole("button", { name: /Increase quantity/ })
    .click();
  await expect(page.getByText("2 items")).toBeVisible();
  await expect(page.getByText("$76.00").first()).toBeVisible();
});

test("mobile menu closes after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.locator('#mobile-menu a[href="/gallery"]').click();
  await expect(page).toHaveURL(/\/gallery/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

test("an unknown variant is rejected instead of silently dropped", async ({
  request,
}) => {
  const response = await request.post("/api/cart", {
    data: { merchandiseId: "gid://shopify/ProductVariant/999999", quantity: 1 },
  });
  expect(response.status()).toBe(409);
  expect((await response.json()).error).toContain("no longer available");
});

test("admin is protected and unknown products are real 404s", async ({
  request,
}) => {
  const admin = await request.get("/admin", { maxRedirects: 0 });
  expect(admin.status()).toBe(307);

  const missing = await request.get("/shop/does-not-exist");
  expect(missing.status()).toBe(404);
});
