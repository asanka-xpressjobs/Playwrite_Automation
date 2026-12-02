import { Page, Locator, expect } from '@playwright/test';

export class CandidateRegister {
  readonly page: Page;

  // Locators
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly homeTownInput: Locator;
  readonly maleGenderRadio: Locator;
  readonly femaleGenderRadio: Locator;
  readonly cvFileInput: Locator;
  readonly termsCheckbox: Locator;
  readonly jobAlertsCheckbox: Locator;
  readonly registerButton: Locator;
  readonly alertMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initializing Locators
    this.firstNameInput = page.locator('[name="Forename"]');
    this.lastNameInput = page.locator('[name="Surname"]');
    this.emailInput = page.locator('[name="Email"]');
    this.passwordInput = page.locator('[name="Password"]');
    this.confirmPasswordInput = page.locator('[name="ConfirmPassword"]');
    this.maleGenderRadio = page.locator('#Gender_0');
    this.femaleGenderRadio = page.locator('#Gender_1');
    this.homeTownInput = page.locator('[name="HomeTown"]');
    this.cvFileInput = page.locator('input[type="file"]');
    // Checkboxes (0: Terms/Privacy, 1: Job notifications)
    this.termsCheckbox = page.locator(
      'label.customCheckBoxContainer:has(#PrivacyPolicy) span.checkbox'
    );
    this.jobAlertsCheckbox = page.locator(
      'label.customCheckBoxContainer:has(#ReceiveJobsByEmail) span.checkbox'
    );
    this.registerButton = page.getByRole('button', {
      name: 'Register',
      exact: true,
    });
    // Alert/Toast notification message locator
    this.alertMessage = page.locator('.alert, .toast-message, .error-message, [role="alert"]');
  }

  // Action Methods
  async goto() {
    await this.page.goto('/candidates/register');
  }

  async fillPersonalDetails(firstName: string, lastName: string, email: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
  }

  async fillPasswordDetails(password: string, confirmPassword?: string) {
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(confirmPassword ?? password);
  }

  async selectGender(gender: 'Male' | 'Female') {
    if (gender === 'Male') {
      await this.maleGenderRadio.check();
    } else {
      await this.femaleGenderRadio.check();
    }
  }

  async fillHomeTown(homeTown: string) {
    await this.homeTownInput.fill(homeTown);
  }

  async uploadCV(filePath: string) {
    await this.cvFileInput.setInputFiles(filePath);
  }

  async acceptTermsAndAlerts(acceptTerms: boolean = true, acceptAlerts: boolean = true) {
    const isTermsChecked = await this.page.locator('#PrivacyPolicy').isChecked();
    if (acceptTerms !== isTermsChecked) {
      await this.termsCheckbox.click();
    }

    const isAlertsChecked = await this.page.locator('#ReceiveJobsByEmail').isChecked();
    if (acceptAlerts !== isAlertsChecked) {
      await this.jobAlertsCheckbox.click();
    }
  }

  async clickRegister() {
    await this.registerButton.click();
  }
}
