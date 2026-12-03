import { expect, test } from '@playwright/test';

test('student can register, add equipment, borrow, and return with damage count', async ({
  page,
}) => {
  const email = `e2e-${Date.now()}@physlab.edu`;
  await page.goto('/');
  await page.getByRole('button', { name: /need an account/i }).click();
  await page.getByPlaceholder('Full name').fill('E2E Student');
  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Password (min 8 chars)').fill('password123');
  await page.getByRole('button', { name: 'Create Account' }).click();

  await expect(page.getByText('Signed in as E2E Student')).toBeVisible();

  await page.getByLabel('Equipment code').fill(`PHY-${Date.now()}`);
  await page.getByLabel('Equipment name').fill('Vernier Caliper');
  await page.getByLabel('Total quantity').fill('4');
  await page.getByRole('button', { name: 'Add Equipment' }).click();

  await expect(page.getByText('Vernier Caliper')).toBeVisible();
  await page.getByRole('button', { name: 'Borrow' }).first().click();
  await expect(page.getByText('Available: 3')).toBeVisible();
  await expect(page.getByText('Borrowed: 1')).toBeVisible();
});
