import { Page, Locator, expect } from '@playwright/test';

export class CvBasedJobApplyPage {
  readonly page: Page;

  // View Page Locators
  readonly applyForJobButton: Locator;
  // Application Modal / Page Locators
  readonly cvSelectDropdown: Locator;
  readonly coverLetterInput: Locator;
  readonly confirmApplyButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // Use .first() to prevent strict mode violations if duplicate buttons exist on the job view page
    this.applyForJobButton = page
      .getByRole('button', { name: 'APPLY FOR JOB', exact: true })
      .first();

    // Select stored CV or upload container elements
    this.cvSelectDropdown = page.locator('select[name="CvId"], #UserCvId');
    this.coverLetterInput = page.locator('[name="CoverLetter"], #CoverLetter');
    this.confirmApplyButton = page
      .getByRole('button', { name: 'Submit', exact: false })
      .or(page.getByRole('button', { name: 'Apply Now', exact: false }));
    this.successMessage = page.locator('.alert-success, .toast-success, .success-message');
  }

  // Navigate directly to a CV-required job posting
  async gotoJobView(jobId: string) {
    await this.page.goto(`/jobs/view/${jobId}`);
  }

  // Click the main 'APPLY FOR JOB' button on the view page
  async clickApplyForJob() {
    await this.applyForJobButton.click();
  }

  // Complete application using an existing uploaded CV on profile
  async applyWithExistingCV(coverLetterText?: string) {
    if (coverLetterText) {
      await this.coverLetterInput.fill(coverLetterText);
    }
    await this.confirmApplyButton.click();
  }
}
