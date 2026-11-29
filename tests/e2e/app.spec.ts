import { expect, test } from '@playwright/test';

test.describe('ROAMORA E2E Critical Flows', () => {
  test('renders landing page, navigates key public routes, and handles 404', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Your journey\./i })).toBeVisible();
    await expect(page.getByText(/Demo \/ Sample Catalog/i)).toBeVisible();

    await page.getByRole('link', { name: 'Destinations', exact: true }).first().click();
    await expect(page.getByRole('heading', { name: /Curated Destinations/i })).toBeVisible();

    await page.goto('/destinations/paris-france');
    await expect(page.getByRole('heading', { name: /Paris, France/i })).toBeVisible();

    await page.goto('/non-existent-route');
    await expect(page.getByRole('heading', { name: /Page Not Found/i })).toBeVisible();
  });

  test('validates flight and hotel search forms and surfaces setup notice when API keys are unconfigured', async ({
    page,
  }) => {
    await page.goto('/flights');
    await page.getByRole('button', { name: /Search Live Flights/i }).click();
    await expect(page).toHaveURL(/\/flights\/results/);
    await expect(
      page.getByText(/Duffel Flight API Credentials Required|Live flight search requires Duffel/i),
    ).toBeVisible();

    await page.goto('/hotels');
    await page.getByRole('button', { name: /Search Live Hotels/i }).click();
    await expect(
      page.getByText(/Live Hotel Provider Credentials Required|Amadeus/i),
    ).toBeVisible();
  });

  test('protects dashboard and admin routes by redirecting unauthenticated visitors to login', async ({
    page,
  }) => {
    await page.goto('/dashboard/trips');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: /Sign in to ROAMORA/i })).toBeVisible();

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });
});
