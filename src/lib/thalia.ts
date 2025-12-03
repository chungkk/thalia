import { chromium, Browser, Page } from "playwright";

export interface BookInfo {
  title: string;
  author: string;
  price: string;
  duration: string;
  imageUrl: string;
  ean: string;
}

export interface RegistrationData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

let browser: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browser) {
    browser = await chromium.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    });
  }
  return browser;
}

export async function getBookInfo(url: string): Promise<BookInfo> {
  const browser = await getBrowser();
  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: "domcontentloaded" });

    const title = await page
      .locator("h1")
      .first()
      .textContent()
      .catch(() => "Unknown");
    const author = await page
      .locator('a[href*="/autor/"]')
      .first()
      .textContent()
      .catch(() => "Unknown");
    const price = await page
      .locator('text=/\\d+,\\d+\\s*€/')
      .first()
      .textContent()
      .catch(() => "0,00 €");
    const duration = await page
      .locator('text=/\\d+\\s*Stunden/')
      .first()
      .textContent()
      .catch(() => "Unknown");
    const imageUrl =
      (await page
        .locator('img[src*="thalia.media"]')
        .first()
        .getAttribute("src")
        .catch(() => "")) || "";
    const ean = await page
      .locator('text=/\\d{13}/')
      .first()
      .textContent()
      .catch(() => "Unknown");

    return {
      title: title?.trim() || "Unknown",
      author: author?.trim() || "Unknown",
      price: price?.trim() || "0,00 €",
      duration: duration?.trim() || "Unknown",
      imageUrl,
      ean: ean?.trim() || "Unknown",
    };
  } finally {
    await page.close();
  }
}

export async function addToCartAndRegister(
  bookUrl: string,
  registration: RegistrationData
): Promise<{ success: boolean; message: string; step: string }> {
  const browser = await getBrowser();
  const context = await browser.newContext({
    locale: "de-DE",
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });
  const page = await context.newPage();

  try {
    // Step 1: Go to book page
    console.log("Step 1: Navigating to book page...");
    await page.goto(bookUrl, { waitUntil: "networkidle", timeout: 30000 });

    // Step 2: Click "Hörbuch-Abo gratis testen" button
    console.log("Step 2: Looking for Hörbuch-Abo button...");

    const aboButton = page.locator('text="Hörbuch-Abo gratis testen"');
    const cartButton = page.locator('text="In den Warenkorb"');

    if (await aboButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      console.log("Found Hörbuch-Abo button, clicking...");
      await aboButton.click();
    } else if (
      await cartButton.isVisible({ timeout: 5000 }).catch(() => false)
    ) {
      console.log("Found cart button, clicking...");
      await cartButton.click();
    } else {
      return {
        success: false,
        message: "Could not find add to cart button",
        step: "add_to_cart",
      };
    }

    // Wait for navigation or modal
    await page.waitForTimeout(2000);

    // Step 3: Check if we need to register
    console.log("Step 3: Checking for registration form...");

    // Look for registration/login page
    const isLoginPage = await page
      .locator('input[name="email"], input[type="email"]')
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (isLoginPage) {
      console.log("Step 4: Filling registration form...");

      // Try to find and click "Neu registrieren" or similar
      const registerLink = page.locator(
        'text=/[Rr]egistrieren|[Nn]eues Konto|[Kk]onto erstellen/'
      );
      if (await registerLink.isVisible({ timeout: 3000 }).catch(() => false)) {
        await registerLink.first().click();
        await page.waitForTimeout(1000);
      }

      // Fill email
      const emailInput = page.locator(
        'input[name="email"], input[type="email"]'
      );
      if (await emailInput.isVisible().catch(() => false)) {
        await emailInput.first().fill(registration.email);
      }

      // Fill password
      const passwordInput = page.locator(
        'input[name="password"], input[type="password"]'
      );
      if (await passwordInput.isVisible().catch(() => false)) {
        await passwordInput.first().fill(registration.password);
      }

      // Fill first name
      const firstNameInput = page.locator(
        'input[name="firstName"], input[name="vorname"]'
      );
      if (await firstNameInput.isVisible().catch(() => false)) {
        await firstNameInput.fill(registration.firstName);
      }

      // Fill last name
      const lastNameInput = page.locator(
        'input[name="lastName"], input[name="nachname"]'
      );
      if (await lastNameInput.isVisible().catch(() => false)) {
        await lastNameInput.fill(registration.lastName);
      }

      // Take screenshot for debugging
      await page.screenshot({
        path: "/tmp/thalia-register.png",
        fullPage: true,
      });

      // Submit form
      const submitButton = page.locator(
        'button[type="submit"], input[type="submit"]'
      );
      if (await submitButton.isVisible().catch(() => false)) {
        await submitButton.first().click();
        await page.waitForTimeout(3000);
      }
    }

    // Take final screenshot
    await page.screenshot({ path: "/tmp/thalia-final.png", fullPage: true });

    return {
      success: true,
      message: "Process completed. Check screenshots in /tmp/",
      step: "completed",
    };
  } catch (error) {
    console.error("Error:", error);
    await page
      .screenshot({ path: "/tmp/thalia-error.png", fullPage: true })
      .catch(() => {});
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unknown error",
      step: "error",
    };
  } finally {
    await context.close();
  }
}

export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    browser = null;
  }
}
