import { expect, test } from '@playwright/test';

test.describe('TripWise E2E Critical Flows & Booking Auth Gate', () => {
  test('opens landing, destinations, flights, and hotels for all visitors while handling 404', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Your journey across Pakistan/i })).toBeVisible();
    await expect(page.getByText(/Demo \/ Sample Catalog/i)).toBeVisible();

    await page.getByRole('link', { name: 'Destinations', exact: true }).first().click();
    await expect(page.getByRole('heading', { name: /Curated Destinations/i })).toBeVisible();

    await page.goto('/flights');
    await expect(page.getByRole('heading', { name: /Search Pakistan National Flights/i })).toBeVisible();

    await page.goto('/trains');
    await expect(page.getByRole('heading', { name: /Pakistani Express & Railcar Trains/i })).toBeVisible();

    await page.goto('/private-transport');
    await expect(page.getByRole('heading', { name: /Pakistani Private Transport & SUV Charters/i })).toBeVisible();

    await page.goto('/non-existent-route');
    await expect(page.getByRole('heading', { name: /Page Not Found/i })).toBeVisible();
  });

  test('protects ticket checkout, dashboard, and admin routes by redirecting unauthenticated visitors to login/signup', async ({
    page,
  }) => {
    await page.goto('/checkout/flight?offerId=off_test');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: /Sign in to TripWise/i })).toBeVisible();
    await expect(page.getByText(/Account & OTP Required to Book Tickets/i)).toBeVisible();

    await page.goto('/checkout/hotel?offerId=hotel_test');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/checkout/train?trainId=trn-greenline-khi-isb');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/checkout/private-transport?vehicleId=pvt-4x4-prado-north');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/dashboard/trips');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });
});
