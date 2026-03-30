import { Download, Page, expect } from '@playwright/test';
import * as fs from 'fs';
import { seleccionDeFiltros } from '../helpers/dropdownHelper';

export class EmbarquesPage {
    constructor(private readonly page: Page) { }

    private readonly buscarButton = () => this.page.getByRole('button', { name: 'Buscar' });
    private readonly ejecutarAhoraButton = () => this.page.getByRole('button', { name: 'Ejecutar ahora' });
    private readonly embarquesButton = () => this.page.locator('#mm_button_gen');
    private readonly exportExcelButton = () => this.page.locator('#i_excel');
    private readonly exportModal = () => this.page.locator('.jBox-container');
    private readonly exportModalTitle = () => this.page.locator('#general_excel_pop').getByText('Exportar a Excel');
    private readonly firstReferenciaLink = () => this.page.locator('span.big_popup[title="Ver Operación"]').first();
    private readonly internoColumn = () => this.page.getByRole('columnheader', { name: /^Interno/ });
    private readonly noResultsLabel = () => this.page.getByText('No se encontraron registros', { exact: false });
    private readonly registrosEncontrados = () => this.page.locator('.records');
    private readonly searchFiltersForm = () => this.page.locator('#gen_frmbusqueda');
    private readonly tablaDeResultadosFrame = () => this.page.locator('#general');

    /*
    * Validación toHaveTitle se coloca por que es requerido en el planteamiento pero observo que el título no cambia
    * al navegar por diferentes secciones 
    * lo que hace que su validación pueda generar falsos positivos (al menos en ambiente Testing/UAT)
    */
    async validateEmbarquesPage() {
        await expect(this.page).toHaveTitle('SidomWeb v3.0');
        await expect(this.page).toHaveURL(/.*modulo=gen/);
        await expect(this.embarquesButton()).toHaveClass(/mainmenu_button_sel/);
        await expect(this.searchFiltersForm()).toBeVisible();
    }

    async busquedaConFiltros(filtros: Record<string, string>) {
        await seleccionDeFiltros(this.page, filtros);
        await this.buscarButton().click();
        await expect(this.page.locator('.blockUI')).toHaveCount(0);
    }

    async validateBusquedaResultado() {
        const records = this.registrosEncontrados();
        const noResults = this.noResultsLabel();

        await Promise.race([
            records.waitFor({ state: 'visible' }),
            noResults.waitFor({ state: 'visible' })
        ]);

        if (await records.isVisible()) {
            const texto = await records.textContent();
            const count = Number.parseInt(/\d+/.exec(texto!)![0], 10);

            expect(count).toBeGreaterThan(0);
            await expect(this.tablaDeResultadosFrame()).toBeVisible();
            await expect(this.internoColumn()).toBeVisible();
        }
        else if (await noResults.isVisible()) {
            await expect(noResults).toBeVisible();
        }
        else {
            throw new Error(
                'Estado inválido: la búsqueda no muestra resultados ni mensaje de "sin resultados"'
            );
        }
    }

    async hasResultados(): Promise<boolean> {
        return await this.registrosEncontrados().isVisible().catch(() => false);
    }

    public async getFirstReferenciaId(): Promise<string> {
        await expect(this.firstReferenciaLink()).toBeVisible();
        const id = await this.firstReferenciaLink().getAttribute('ipie');
        if (!id) {
            throw new Error('No se pudo obtener el ID de la referencia');
        }
        return id;
    }

    /*
    * Abre el detalle del primer embarque en una nueva pestaña.
    * Maneja el evento 'page' para evitar race conditions al hacer click.
    */
    async openFirstEmbarqueDetalle() {
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page'),
            this.firstReferenciaLink().click(),
        ]);

        await newPage.waitForLoadState('domcontentloaded');
        return newPage;
    }

    async validateDetallePage(newPage: Page, expectedId: string) {
        await expect(newPage).toHaveURL(new RegExp(`ipie=${expectedId}`));
    }

    async openExportModal() {
        await this.exportExcelButton().click();

        await expect(this.exportModal()).toBeVisible();
        await expect(this.exportModalTitle()).toHaveText(/Exportar a Excel/);
    }

    async exportarListado() {
        const [download] = await Promise.all([
            this.page.waitForEvent('download'),
            this.ejecutarAhoraButton().click()
        ]);
        return download;
    }


    async validarDownloadExportacion(download: Download) {
        const fileName = download.suggestedFilename();
        this.validarExtension(fileName);

        const path = await this.guardarArchivo(download, fileName);

        this.validarArchivoNoVacio(path);

        const content = this.leerArchivo(path);

        this.validarContenidoNoHtml(content);

        this.validarHeadersCSV(content);
    }

    private validarExtension(fileName: string) {
        expect(fileName).toMatch(/\.(csv|xls|xlsx)$/);
    }

    private async guardarArchivo(download: Download, fileName: string): Promise<string> {
        const path = `test-results/${fileName}`;
        await download.saveAs(path);
        return path;
    }

    private validarArchivoNoVacio(path: string) {
        const size = fs.statSync(path).size;
        expect(size).toBeGreaterThan(0);
    }

    private leerArchivo(path: string): string {
        return fs.readFileSync(path, 'utf-8');
    }

    private validarContenidoNoHtml(content: string) {
        if (/Fatal error|<br|<b>/i.test(content)) {
            throw new Error('El archivo exportado no es válido (contiene HTML de error)');
        }
    }

    private validarHeadersCSV(content: string) {
        const firstLine = content.split('\n')[0].trim();
        const headers = firstLine.split(',');

        console.log(`Archivo exportado: ${headers.length} columnas`, headers);

        expect(headers).toEqual(expect.arrayContaining([
            'Interno',
            'Referencia'
        ]));
    }

}