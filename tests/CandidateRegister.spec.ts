import { test, expect } from '@playwright/test';
import { CandidateRegister } from '../page/candidateRegisterPage'; // Check folder name (page vs pages)
import path from 'path';

test.describe('Candidate Registration Tests', () => {
  let registerPage: CandidateRegister;
  const cvPath = path.resolve(process.cwd(), 'test-data/sample_cv.pdf');

  test.beforeEach(async ({ page }) => {
    registerPage = new CandidateRegister(page);
    await registerPage.goto();
  });

  test('TC01: Successful Candidate Registration using POM', async ({ page }) => {
    const registerPage = new CandidateRegister(page);

    // Step 1: Open registration page
    await registerPage.goto();

    // Step 2: Populate form details
    await registerPage.fillPersonalDetails('John', 'Doe', 'john.tico@example.com');
    await registerPage.fillPasswordDetails('SecurePassword123!');
    await registerPage.selectGender('Male');
    await registerPage.fillHomeTown('Colombo');

    // Step 3: Attach CV from project root directory
    await registerPage.uploadCV(cvPath);

    // Step 4: Check terms & alerts
    await registerPage.acceptTermsAndAlerts(true, true);

    // Step 5: Submit form
    await registerPage.clickRegister();

    // Step 6: Verify redirection or success state
    await expect(page).toHaveURL(/.*candidate\/home/);
  });

  // 1. Mandatory Fields Validation
  // -----------------------------------------------------------------
  test('TC02: Submit form without filling any required fields', async ({ page }) => {
    // Click register without filling any fields
    await registerPage.clickRegister();

    // 1. Verify form submission is blocked and user remains on register page
    await expect(page).toHaveURL(/.*register/);

    // 2. Verify custom UI alert message appears
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });

  test('TC03: Submit form without uploading mandatory CV', async ({ page }) => {
    // Fill all required fields EXCEPT uploading CV
    await registerPage.fillPersonalDetails('John', 'Doe', `john.nocv.${Date.now()}@example.com`);
    await registerPage.fillPasswordDetails('SecurePassword123!');
    await registerPage.selectGender('Male');
    await registerPage.fillHomeTown('Colombo');
    await registerPage.acceptTermsAndAlerts(true, true);

    // Click submit without attaching CV file
    await registerPage.clickRegister();

    // 1. Verify user remains on the registration page
    await expect(page).toHaveURL(/.*register/);

    // 2. Verify alert notification appears for missing required field
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });

  test('TC04: Invalid email address formats validation', async ({ page }) => {
    const invalidEmails = ['plainaddress', 'john@', '@domain.com', 'john.doe'];

    for (const invalidEmail of invalidEmails) {
      // Fill form with invalid email format
      await registerPage.fillPersonalDetails('John', 'Doe', invalidEmail);
      await registerPage.fillPasswordDetails('SecurePassword123!');
      await registerPage.selectGender('Male');
      await registerPage.fillHomeTown('Colombo');
      await registerPage.uploadCV(cvPath);
      await registerPage.acceptTermsAndAlerts(true, true);

      await registerPage.clickRegister();

      // 1. Verify user stays on the registration page
      await expect(page).toHaveURL(/.*register/);

      // 2. Clear input before next iteration
      await registerPage.emailInput.clear();

      const alert = page.getByText('Some of the required fields are missing.');
      await expect(alert).toBeVisible();
    }
  });
  test('TC05: Existing / Already registered email address validation', async ({ page }) => {
    // Use a known existing/registered email address
    const existingEmail = 'john.doe@example.com';

    // Step 1: Fill form with an already registered email
    await registerPage.fillPersonalDetails('John', 'Doe', 'saduni123865@yopmail.com');
    await registerPage.fillPasswordDetails('SecurePassword123!');
    await registerPage.selectGender('Male');
    await registerPage.fillHomeTown('Colombo');

    // Step 2: Upload CV and accept terms
    await registerPage.uploadCV(cvPath);
    await registerPage.acceptTermsAndAlerts(true, true);

    // Step 3: Submit form
    await registerPage.clickRegister();

    // Step 5: Verify the error alert toast appears for duplicate email
    const alert = page.getByText(
      'Sorry, it looks like saduni123865@yopmail.com belongs to an existing account.'
    );
    await expect(alert).toBeVisible();

    // Step 4: Verify submission is blocked (user stays on register page)
    await expect(page).toHaveURL(/.*register/);
  });

  test('TC06: Confirm password mismatch validation', async ({ page }) => {
    // Step 1: Fill form with mismatched passwords
    await registerPage.fillPersonalDetails('John', 'Doe', `mismatch.${Date.now()}@example.com`);

    // Passes two distinct passwords
    await registerPage.fillPasswordDetails('SecurePassword123!', 'DifferentPassword456!');

    await registerPage.selectGender('Male');
    await registerPage.fillHomeTown('Colombo');
    await registerPage.uploadCV(cvPath);
    await registerPage.acceptTermsAndAlerts(true, true);

    // Step 2: Submit form
    await registerPage.clickRegister();

    // Step 3: Verify user remains on the registration page
    await expect(page).toHaveURL(/.*register/);

    // Step 4: Verify error alert notification appears for password mismatch
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });

  test('TC07: Weak password policy validation', async ({ page }) => {
    // Step 1: Fill personal details with a short/weak password (e.g., '123')
    await registerPage.fillPersonalDetails('John', 'Doe', `weakpass.${Date.now()}@example.com`);

    // Fill both password fields with a weak password
    await registerPage.fillPasswordDetails('123', '123');

    await registerPage.selectGender('Male');
    await registerPage.fillHomeTown('Colombo');
    await registerPage.uploadCV(cvPath);
    await registerPage.acceptTermsAndAlerts(true, true);

    // Step 2: Submit form
    await registerPage.clickRegister();

    // Step 3: Verify user remains on the registration page
    await expect(page).toHaveURL(/.*register/);

    // Step 4: Verify custom alert or validation error message for weak password
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });

  // TC08: Terms Unchecked (Negative Test - Blocked)
  test('TC08: Candidate unable to register when Terms & Conditions is unchecked', async ({
    page,
  }) => {
    await registerPage.fillPersonalDetails('John', 'Doe', `noterms.${Date.now()}@example.com`);
    await registerPage.fillPasswordDetails('SecurePassword123!');
    await registerPage.selectGender('Male');
    await registerPage.fillHomeTown('Colombo');
    await registerPage.uploadCV(cvPath);

    // Terms = false, Job Alerts = true
    await registerPage.acceptTermsAndAlerts(false, true);

    // Checkbox එක uncheck වී ඇති බව තහවුරු කරගැනීම
    await expect(registerPage.termsCheckbox).not.toBeChecked();

    await registerPage.clickRegister();

    // Submission එක block විය යුතුය
    await expect(page).toHaveURL(/.*register/);
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });
});
