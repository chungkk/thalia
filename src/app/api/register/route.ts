import { NextRequest, NextResponse } from "next/server";
import { chromium } from "playwright";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, firstName, lastName } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const context = await browser.newContext({
      locale: "de-DE",
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    });

    const page = await context.newPage();

    try {
      // Go to Thalia registration page
      await page.goto("https://www.thalia.de/auth/oauth2/register", {
        waitUntil: "networkidle",
        timeout: 30000,
      });

      // Wait for form
      await page.waitForSelector('input[type="email"], input[name="email"]', {
        timeout: 10000,
      });

      // Fill registration form
      await page.fill(
        'input[type="email"], input[name="email"]',
        email
      );
      await page.fill(
        'input[type="password"], input[name="password"]',
        password
      );

      if (firstName) {
        const firstNameField = await page.$(
          'input[name="firstName"], input[name="vorname"]'
        );
        if (firstNameField) await firstNameField.fill(firstName);
      }

      if (lastName) {
        const lastNameField = await page.$(
          'input[name="lastName"], input[name="nachname"]'
        );
        if (lastNameField) await lastNameField.fill(lastName);
      }

      // Accept terms if checkbox exists
      const termsCheckbox = await page.$(
        'input[type="checkbox"][name*="terms"], input[type="checkbox"][name*="agb"]'
      );
      if (termsCheckbox) {
        await termsCheckbox.check();
      }

      // Screenshot before submit
      await page.screenshot({
        path: "/tmp/thalia-register-form.png",
        fullPage: true,
      });

      // Submit
      await page.click('button[type="submit"]');
      await page.waitForTimeout(3000);

      // Screenshot after submit
      await page.screenshot({
        path: "/tmp/thalia-register-result.png",
        fullPage: true,
      });

      const currentUrl = page.url();

      return NextResponse.json({
        success: true,
        message: "Registration attempted",
        currentUrl,
        screenshots: [
          "/tmp/thalia-register-form.png",
          "/tmp/thalia-register-result.png",
        ],
      });
    } finally {
      await context.close();
      await browser.close();
    }
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Registration failed" },
      { status: 500 }
    );
  }
}
