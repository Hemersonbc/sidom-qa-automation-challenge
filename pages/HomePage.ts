import { Page, expect } from '@playwright/test';

export class HomePage {
    constructor(private readonly page: Page) { }

    private readonly companyName = () => this.page.getByRole('img', { name: 'DEMO ATC' });
    private readonly documentosMenu = () => this.page.locator('#mm_button_docspsm');
    private readonly embarquesMenu = () => this.page.locator('#mm_button_gen');
    private readonly leftMenu = () => this.page.locator('#page_menu');
    private readonly salirButton = () => this.page.locator('a[href="salir"]');
    private readonly userName = () => this.page.getByText('Bienvenido, Tester QA (');

    /* 
    * Agrego soft para no detener el test si falla alguna de estas validaciones, 
    * ya que el objetivo principal es validar el acceso a embarques, y no el login en sí mismo.
    */
    async validateLoginSuccess() {
        await expect.soft(this.userName()).toBeVisible();
        await expect.soft(this.companyName()).toBeVisible();
        await expect.soft(this.leftMenu()).toBeVisible();
        await expect.soft(this.salirButton()).toBeVisible();
    }

    /* 
    * Para escalavilidad y mantenimiento futuro, es mejor tener una función dedicada a navegar a las diferentes secciones,
    * tratar esta funcionalidad en un utility o en el mismo homepage.
    * donde con un solo metodo se navegue y se valide la navegación a cada una de estas secciones.
    */
    async goToEmbarques() {
        await expect(this.embarquesMenu()).toBeEnabled();
        await this.embarquesMenu().click();
    }

    async goToDocumentos() {
        await expect(this.documentosMenu()).toBeEnabled();
        await this.documentosMenu().click();
    }
}