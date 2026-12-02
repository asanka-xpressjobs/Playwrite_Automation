import { test, expect } from '@playwright/test';
import { CvLessJobApplyPage } from '../page/cvLessJobApplyPage';

test.describe('CV-less Job Application Tests', () => {
  let applyPage: CvLessJobApplyPage;

  test.beforeEach(async ({ page }) => {
    applyPage = new CvLessJobApplyPage(page);
  });

  test('TC01: Navigate to CV-less job view page', async ({ page }) => {
    // Step 1: Open the CV-less job view page
    await applyPage.gotoJobView('358001');

    // Step 3: Verify redirection to preapplicationform URL
    await expect(page).toHaveURL(/.*\/jobs\/view\/358001/);
  });

  test('TC02: Navigate to CV-less job-application-form page', async ({ page }) => {
    // Step 1: Open the CV-less job view page
    await applyPage.gotoJobView('358001');

    // Step 2: Click 'APPLY FOR JOB' button
    await applyPage.clickApplyForJob();

    // Step 3: Verify redirection to preapplicationform URL
    await expect(page).toHaveURL(/.*jobs\/preapplicationform\/358001/);
  });

  test('TC03: Successfully fill CV-less job application details', async ({ page }) => {
    // Step 1: Navigate to job view and click apply
    await applyPage.gotoJobView('358001');
    await applyPage.clickApplyForJob();

    // Step 2: Fill application details
    const uniqueEmail = `applicant.${Date.now()}@example.com`;
    await applyPage.fillApplicantDetails(
      'John Doe',
      uniqueEmail,
      '0717291059',
      '0717291059',
      'No 123, Main Street, Nuwara Eliya'
    );

    // Step 3: Verify form input values are set correctly
    await expect(applyPage.nameInput).toHaveValue('John Doe');
    await expect(applyPage.emailInput).toHaveValue(uniqueEmail);
    await expect(applyPage.MobileInput).toHaveValue('0717291059');
    await expect(applyPage.secondaryMobileInput).toHaveValue('0717291059');
    await expect(applyPage.addressInput).toHaveValue('No 123, Main Street, Nuwara Eliya');

    await applyPage.submitApplication();
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });

  test('TC04: Submit CV-less job application without filling any required fields', async ({
    page,
  }) => {
    // Step 1: Navigate to job view and open application form
    await applyPage.gotoJobView('358001');
    await applyPage.clickApplyForJob();

    // Step 2: Verify user is on the application form page
    await expect(page).toHaveURL(/.*\/jobs\/preapplicationform\/358001/);

    // Step 3: Click Submit button without populating any input fields
    await applyPage.submitApplication();

    // Step 4: Verify form submission is blocked and user remains on the preapplicationform page
    await expect(page).toHaveURL(/.*\/jobs\/preapplicationform\/358001/);

    // Step 5: Verify validation alert notification appears
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });

  test('TC05: Submit CV-less application missing mandatory primary mobile field', async ({
    page,
  }) => {
    // Step 1: Navigate to application form
    await applyPage.gotoJobView('358001');
    await applyPage.clickApplyForJob();

    // Step 2: Fill all fields EXCEPT the mandatory Mobile input
    await applyPage.nameInput.fill('John Doe');
    await applyPage.emailInput.fill(`applicant.${Date.now()}@example.com`);
    await applyPage.secondaryMobileInput.fill('0717291059');
    await applyPage.addressInput.fill('No 123, Main Street, Nuwara Eliya');

    // Step 3: Click Submit
    await applyPage.submitApplication();

    // Step 4: Verify user remains on the form page with error alert
    await expect(page).toHaveURL(/.*\/jobs\/preapplicationform\/358001/);
    const alert = page.getByText('Some of the required fields are missing.');
    await expect(alert).toBeVisible();
  });
});
