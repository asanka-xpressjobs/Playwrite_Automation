import { Page, Locator, expect } from '@playwright/test';

export class CvLessJobApplyPage {
  readonly page: Page;

  // View Page Locators
  readonly applyForJobButton: Locator;

  // Apply Form Locators
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly MobileInput: Locator;
  readonly secondaryMobileInput: Locator;
  readonly addressInput: Locator;
  readonly submitButton: Locator;
  readonly alertMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // View Page Locators
    this.applyForJobButton = page
      .getByRole('button', { name: 'APPLY FOR JOB', exact: true })
      .first();
    // Apply Form Locators
    this.nameInput = page.locator('[name="Name"]');
    this.emailInput = page.locator('[name="Email"]');
    this.MobileInput = page.locator('[name="Mobile Number"]');
    this.secondaryMobileInput = page.locator('[name="Secondary Mobile Number"]');
    this.addressInput = page.locator('[name="Address"]');
    this.submitButton = page.getByRole('button', {
      name: 'Submit',
      exact: false,
    });
    this.alertMessage = page.locator('.alert, .toast-message, .error-message, [role="alert"]');
  }

  // Navigate to job view page
  async gotoJobView(jobId: string = '358001') {
    await this.page.goto(`/jobs/view/${jobId}`);
  }

  // Click Apply for Job button to navigate to preapplicationform
  async clickApplyForJob() {
    await this.applyForJobButton.click();
  }

  // Fill CV-less application form fields
  async fillApplicantDetails(
    name: string,
    email: string,
    MobileInput: string,
    secondaryMobile: string,
    address: string
  ) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.MobileInput.fill(MobileInput);
    await this.secondaryMobileInput.fill(secondaryMobile);
    await this.addressInput.fill(address);
  }

  // Submit application
  async submitApplication() {
    await this.submitButton.click();
  }
}
