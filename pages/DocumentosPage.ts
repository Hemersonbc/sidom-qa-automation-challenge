import { Download, Page, expect } from '@playwright/test';
import * as fs from 'fs';
import * as XLSX from 'xlsx';
import path from 'path';

export class DocumentosPage {
    constructor(private readonly page: Page) { }

    private readonly buscarButton = () => this.page.getByRole('button', { name: 'Buscar' });
    private readonly exportarEnModalButton = () => this.page.getByRole('button', { name: 'Exportar', exact: true })
    private readonly exportExcelButton = () => this.page.locator('#psm_list_excel');
    private readonly exportModal = () => this.page.locator('.jBox-container');
    private readonly exportModalTitle = () => this.page.getByText('Exportar a Excel').nth(2)
    private readonly nombreDeArchivoInput = () => this.page.getByRole('textbox', { name: 'Nombre de archivo.' })
    private readonly importadorExportadorColumn = () => this.page.getByText('Importador/Export...')
    private readonly registrosEncontrados = () => this.page.locator('.records');
    private readonly tablaDeResultadosFrame = () => this.page.locator('#psm_lista');

    async busquedaConFiltrosDefault() {
        await this.buscarButton().waitFor({ state: 'visible' })
        await this.buscarButton().click();
        await expect(this.page.locator('.blockUI')).toHaveCount(0);
    }

    async validateBusquedaResultadoFiltrosDefault() {
        const records = this.registrosEncontrados();

        const texto = await records.textContent();
        const count = Number.parseInt(/\d+/.exec(texto!)![0], 10);

        expect(count).toBeGreaterThan(0);
        await expect(this.tablaDeResultadosFrame()).toBeVisible();
        await expect(this.importadorExportadorColumn()).toBeVisible();
    }

    async openExportModal() {
        await this.exportExcelButton().click();

        await expect(this.exportModal()).toBeVisible();
        await expect(this.exportModalTitle()).toHaveText(/Exportar a Excel/);
    }

    async agregarNombreArchivoExportacion(nombre: string) {
        await this.nombreDeArchivoInput().fill(nombre);
    }

    async exportarListado() {
        const [download] = await Promise.all([
            this.page.waitForEvent('download'),
            this.exportarEnModalButton().click()
        ]);
        return download;
    }

    async validarDownloadExportacion(download: Download, nombreDeArchivo: string) {
        // Crea el folder si no existe
        const folderPath = 'test-results';
        if (!fs.existsSync(folderPath)) fs.mkdirSync(folderPath, { recursive: true });

        const savePath = path.join('test-results', nombreDeArchivo);
        await download.saveAs(savePath);

        const size = fs.statSync(savePath).size;
        expect(size).toBeGreaterThan(0);

        if (nombreDeArchivo.endsWith('.xls')) {
            const headers = this.leerExcel(savePath);
            const expectedHeaders = ["Importador/Exportador", "Empresa agente", "Proveedor",
                 "Cliente", "Tipo", "Nro", "Fecha", "Incoterm", "Moneda", "Valor", "FOB", "Estado",
                 "Cantidad", "Peso", "Tipo de pase", "Fecha pase", "Embarques", "Referencia"];

            expect(headers).toEqual(expectedHeaders);
        }
    }

    private leerExcel(path: string): string[] {
        const workbook = XLSX.readFile(path);
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 })[0] as string[];

        return rows ? rows.map(h => h.toString().trim()) : [];
    }

}