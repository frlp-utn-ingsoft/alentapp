import { test, expect } from '@playwright/test';

// E2E del alta de sanción: corre contra el front (5174), la API (3001) y la DB de test, sin mocks.
// Creo el socio por API porque el form lo necesita en el Select y el global-setup deja la DB vacía.

const API_URL = 'http://localhost:3001';

test.describe('Create Discipline Full-Stack E2E', () => {

  test('debe crear una sanción real para un socio existente y mostrarla en la tabla', async ({ page, request }) => {
    // creo el socio que voy a sancionar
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

    await page.goto('/disciplines');

    // abro el modal de alta
    await page.locator('button:has-text("Nueva Sanción")').click();
    await expect(page.getByText('Nueva Sanción Disciplinaria')).toBeVisible();

    // elijo el socio en el select (abro el trigger y clickeo la opción)
    await page.getByText('Seleccioná un socio').click();
    await page.getByRole('option', { name: /Socio Sancionado E2E/ }).click();

    // motivo y fechas (el tipo queda en restricción parcial por default)
    await page.getByPlaceholder('Describí el motivo de la sanción').fill('Conducta antideportiva E2E');
    await page.getByLabel('Fecha de inicio').fill('2026-05-01');
    await page.getByLabel('Fecha de fin').fill('2026-05-10');

    await page.getByRole('button', { name: 'Crear Sanción' }).click();

    // el modal cierra y la sanción tiene que aparecer en la tabla
    await expect(page.getByRole('button', { name: 'Crear Sanción' })).toBeHidden();
    await expect(page.getByText('Conducta antideportiva E2E')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Socio Sancionado E2E')).toBeVisible();
  });
});
