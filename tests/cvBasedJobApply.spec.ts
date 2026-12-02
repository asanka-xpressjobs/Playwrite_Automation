import { test, expect } from '@playwright/test';
import { CandidateLogin } from '../page/candidateLoginPage';
import { CvBasedJobApplyPage } from '../page/cvBasedJobApplyPage';

test.describe('CV-Based Job Application Tests', () => {
  let loginPage: CandidateLogin;
  let jobApplyPage: CvBasedJobApplyPage;

  // Retrieve valid login credentials from environment variables (with your fallback pattern)
  const email = process.env.VALID_EMAIL ?? 'fallback@example.com';
  const password = process.env.VALID_PASSWORD ?? 'defaultPass123';
  const jobId = '358000'; // Replace with a valid CV-based job ID

  test.beforeEach(async ({ page }) => {
    loginPage = new CandidateLogin(page);
    jobApplyPage = new CvBasedJobApplyPage(page);

    // Pre-condition: Login successfully using existing login POM logic
    await loginPage.navigate();
    await loginPage.login(email, password);
    await expect(page).toHaveURL(/.*candidate\/home/);
  });

  test('TC01: Navigate to CV-base job view page', async ({ page }) => {
    // Step 1: Open the CV-less job view page
    await jobApplyPage.gotoJobView(jobId);
    await page.waitForLoadState('networkidle');
    // Step 3: Verify redirection to preapplicationform URL
    await expect(page).toHaveURL(new RegExp(`.*\\/jobs\\/view\\/${jobId}`));
  });

  test('TC02: Navigate to CV-base job-apply page', async ({ page }) => {
    // Step 1: Open the CV-less job view page
    await jobApplyPage.gotoJobView(jobId);

    // Step 2: Click 'APPLY FOR JOB' button
    await jobApplyPage.clickApplyForJob();
    await page.waitForLoadState('networkidle');
    // Step 3: Verify redirection to preapplicationform URL
    await expect(page).toHaveURL(new RegExp(`.*\\/jobs\\/apply\\/${jobId}`));
  });
});
