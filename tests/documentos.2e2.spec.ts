import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { DocumentosPage } from '../pages/DocumentosPage';

test.describe('Módulo Documentos - Tests', () => {
    let loginPage: LoginPage;
    let homePage: HomePage;
    let documentosPage: DocumentosPage;


    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        homePage = new HomePage(page);
        documentosPage = new DocumentosPage(page);

        // Login
        await loginPage.goto();
        await loginPage.validateLoginFormVisible();
        await loginPage.login(process.env.USER_EMAIL!, process.env.USER_PASSWORD!);

        // Validar login y navegar a Embarques
        await homePage.validateLoginSuccess();
        await homePage.goToDocumentos();
    });

    test('Caso 4B: Descarga desde Documentos', async () => {
        const nombreDeArchivo = 'exportacion_de_documentos.xls';
        
        await test.step('Aplicar filtros de búsqueda', async () => {
            await documentosPage.busquedaConFiltrosDefault();
            await documentosPage.validateBusquedaResultadoFiltrosDefault();
        });

        await test.step('Abrir modal de exportación', async () => {
            await documentosPage.openExportModal();
        });

        await test.step('Agregar nombre al archivo a generar', async () => {
            await documentosPage.agregarNombreArchivoExportacion(nombreDeArchivo);
        });

        await test.step('Ejecutar exportación', async () => {
            const download = await documentosPage.exportarListado();
            await documentosPage.validarDownloadExportacion(download, nombreDeArchivo);
        });
    });

});