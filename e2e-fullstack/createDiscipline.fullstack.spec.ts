import { test, expect } from '@playwright/test';

/**
 * Test E2E Full-Stack del ALTA de Sanción Disciplinaria.
 * NO hay mocks de red. Playwright interactúa con:
 *   - El Frontend React en http://localhost:5174
 *   - La API Fastify real en http://localhost:3001
 *   - La base de datos PostgreSQL de test (alentapp_test_db)
 *
 * El global-setup limpia la DB antes de la suite, así que arrancamos sin datos.
 * Como el alta de una sanción necesita un socio existente (el Select "Socio"),
 * primero sembramos un socio vía API y después operamos por la UI.
 */

const API_URL = 'http://localhost:3001';

test.describe('Create Discipline Full-Stack E2E', () => {

  test('debe crear una sanción real para un socio existente y mostrarla en la tabla', async ({ page, request }) => {
    // 1. Sembramos un socio vía API (prerequisito del alta de sanción)
    const socioRes = await request.post(`${API_URL}/api/v1/socios`, {
      data: {
        name: 'Socio Sancionado E2E',
        dni: '40123456',
        email: 'sancion.e2e@test.com',
        birthdate: '1990-03-20',
        category: 'Pleno',
      },
    });
    expect(socioRes.ok()).toBeTruthy();

    // 2. Vamos a la vista de sanciones
    await page.goto('/disciplines');

    // 3. Abrimos el modal de alta
    await page.locator('button:has-text("Nueva Sanción")').click();
    await expect(page.getByText('Nueva Sanción Disciplinaria')).toBeVisible();

    // 4. Elegimos el socio en el Select de Chakra (abrir trigger -> elegir opción)
    await page.getByText('Seleccioná un socio').click();
    await page.getByRole('option', { name: /Socio Sancionado E2E/ }).click();

    // 5. Llenamos motivo y fechas (el tipo queda en "Restricción parcial" por default)
    await page.getByPlaceholder('Describí el motivo de la sanción').fill('Conducta antideportiva E2E');
    await page.getByLabel('Fecha de inicio').fill('2026-05-01');
    await page.getByLabel('Fecha de fin').fill('2026-05-10');

    // 6. Creamos la sanción
    await page.getByRole('button', { name: 'Crear Sanción' }).click();

    // 7. El modal se cierra y la sanción aparece en la tabla real
    await expect(page.getByRole('button', { name: 'Crear Sanción' })).toBeHidden();
    await expect(page.getByText('Conducta antideportiva E2E')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Socio Sancionado E2E')).toBeVisible();
  });
});
