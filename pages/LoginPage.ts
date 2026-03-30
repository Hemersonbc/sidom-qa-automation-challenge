import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  private readonly emailInput = () => this.page.locator('input[name="user"]');
  private readonly loginButton = () => this.page.getByRole('button', { name: 'INGRESAR' });
  private readonly passwordInput = () => this.page.locator('input[type="password"]');
  
  async goto() {
    await this.page.goto('/');
  }

  async validateLoginFormVisible() {
    await expect(this.emailInput()).toBeVisible();
    await expect(this.passwordInput()).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.emailInput().fill(email);
    await this.passwordInput().fill(password);
    await this.loginButton().click();
  }
}