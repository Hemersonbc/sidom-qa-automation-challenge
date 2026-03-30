import { Page, expect } from '@playwright/test';

// Map de todos los dropdowns disponibles
export const DROPDOWNS_O_INPUT: Record<string, string> = {
    fechaDesde: '#idesde',
    fechaHasta: '#ihasta',
    tipoDeVista: '#selectTipoVista',
    estado: '#dehasque',
    excluirDestino: '#excluye_sd',
    // ... agregamos los demas dropdowns aquí a medida que necesitemos. 
};

export async function seleccionDeFiltros(page: Page, selections: Record<string, string>) {
    for (const [name, value] of Object.entries(selections)) {
        const selector = DROPDOWNS_O_INPUT[name];
        if (!selector) throw new Error(`Filtro "${name}" no definido en DROPDOWNS_O_INPUT`);

        const locator = page.locator(selector);
        await expect(locator).toBeVisible();
        //verifico por el tag name si es un select o un input para aplicar la logica que corresponda.
        const tagName = await locator.evaluate(el => el.tagName.toLowerCase());

        switch (tagName) {
            case 'select':  // Es dropdown
                await locator.selectOption({ label: value });
                await expect(locator.locator('option:checked')).toHaveText(value);
                break;

            case 'input':  // Es input de texto (datepicker)
                await locator.fill(value);
                await expect(locator).toHaveValue(value);
                break;

            case 'button':  // Multi-select o dropdown custom con botones
                throw new Error(`El filtro "${name}" requiere implementación de logica para botones custom`);

            default:
                throw new Error(`Elemento "${name}" de tipo "${tagName}" no es valido para selección automática`);
        }
    }
}