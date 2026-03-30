import { test, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { EmbarquesPage } from '../pages/EmbarquesPage';

const filtrosEscenarioEmbarques = {
    fechaDesde: '26/04/2022',
    fechaHasta: '23/02/2026',
    tipoDeVista: 'Ítems',
    estado: 'Alta de Carpeta',
    excluirDestino: 'Solo s/dest',
};

test.describe('Módulo Embarques - Tests', () => {
    let loginPage: LoginPage;
    let homePage: HomePage;
    let embarquesPage: EmbarquesPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        homePage = new HomePage(page);
        embarquesPage = new EmbarquesPage(page);

        // Login
        await loginPage.goto();
        await loginPage.validateLoginFormVisible();
        await loginPage.login(process.env.USER_EMAIL!, process.env.USER_PASSWORD!);

        // Validar login y navegar a Embarques
        await homePage.validateLoginSuccess();
        await homePage.goToEmbarques();
    });

    test('Caso 1: Acceso a Embarques', async () => {
        await test.step('Verificar acceso a embarques', async () => {
            await embarquesPage.validateEmbarquesPage();
        });
    });

    test('Caso 2: Filtro en Embarques', async () => {

        await test.step('Aplicar filtros de búsqueda', async () => {
            await embarquesPage.busquedaConFiltros(filtrosEscenarioEmbarques);
        });

        await test.step('Verificar resultados con registros encontrados', async () => {
            await embarquesPage.validateBusquedaResultado();
        });
    });

    /* NOTA IMPORTANTE PARA EL TEST CASE 3:
    * En ambiente UAT, el detalle de embarque retorna un error backend
    * ("Fatal error: Unsupported operand types"), reproducible manualmente.
    * 
    * Por este motivo, la automatización valida:
    *    apertura de nueva pestaña
    *    navegación correcta (URL con ID dinámico)
    * 
    * No se valida contenido interno debido a la falla del sistema.
    */
    test('Caso 3: Detalle de Embarque', async () => {
        let referenciaId: string;
        let detallePage: Page | undefined;

        await test.step('Aplicar filtros y validar resultados', async () => {
            await embarquesPage.busquedaConFiltros(filtrosEscenarioEmbarques);
            await embarquesPage.validateBusquedaResultado();
        });

        test.skip(
            !(await embarquesPage.hasResultados()),
            'Skip: no hay embarques disponibles con los filtros actuales'
        );

        await test.step('Obtener "Referencia" del primer embarque', async () => {
            referenciaId = await embarquesPage.getFirstReferenciaId();
        });

        await test.step('Abrir detalle y validar navegación', async () => {
            try {
                detallePage = await embarquesPage.openFirstEmbarqueDetalle();
                await embarquesPage.validateDetallePage(detallePage, referenciaId);
            } finally {
                await detallePage?.close();
            }
        });
    });

    test('Caso 4: Descarga desde Embarques', async () => {
        await test.step('Aplicar filtros de búsqueda', async () => {
            await embarquesPage.busquedaConFiltros(filtrosEscenarioEmbarques);
            await embarquesPage.validateBusquedaResultado();
        });

        /* 
        * NOTA:
        * La exportación puede ejecutarse aun sin resultados en la grilla
        * Se prioriza validar el flujo de descarga y el contenido o integridad del archivo.
 
        test.skip(
            !(await embarquesPage.hasResultados()),
            'No hay resultados para validar detalle de embarque'
        );*/

        await test.step('Abrir modal de exportación', async () => {
            await embarquesPage.openExportModal();
        });

        await test.step('Ejecutar exportación', async () => {
            const download = await embarquesPage.exportarListado();
            await embarquesPage.validarDownloadExportacion(download);
        });
    });

});