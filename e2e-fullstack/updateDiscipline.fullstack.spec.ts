import { test, expect } from '@playwright/test';

// E2E de la edición: corro contra el stack real (front 5174, API 3001, DB de test) sin mocks.
// Como el global-setup deja la DB vacía, primero creo el socio y la sanción por API y recién ahí edito por la UI.

const API_URL = 'http://localhost:3001';

test.describe('Update Discipline Full-Stack E2E', () => {

  test('debe editar una sanción existente y reflejar el cambio en la tabla', async ({ page, request }) => {
    // creo el socio al que le voy a cargar la sanción
    const socioRes = await request.post(`${API_URL}/api/v1/socios`, {
      data: {
        name: 'Socio Editar E2E',
        dni: '41222333',
        email: 'editar.e2e@test.com',
        birthdate: '1992-08-10',
        category: 'Pleno',
      },
    });
    expect(socioRes.ok()).toBeTruthy();
    const socio = (await socioRes.json()).data;

    // creo la sanción que después voy a editar
    const sancionRes = await request.post(`${API_URL}/api/v1/disciplines`, {
      data: {
        reason: 'Motivo original',
        start_date: '2026-05-01',
        end_date: '2026-05-10',
        is_total_suspension: false,
        member_id: socio.id,
      },
    });
    expect(sancionRes.ok()).toBeTruthy();

    // entro a la vista y me aseguro de que la sanción esté
    await page.goto('/disciplines');
    await expect(page.getByText('Motivo original')).toBeVisible({ timeout: 10000 });

    // abro la edición con el lápiz y cambio el motivo
    await page.getByRole('button', { name: 'Editar sanción' }).first().click();
    await expect(page.getByText('Editar Sanción')).toBeVisible();
    await page.getByPlaceholder('Describí el motivo de la sanción').fill('Motivo editado E2E');

    await page.getByRole('button', { name: 'Guardar Cambios' }).click();

    // el modal cierra y en la tabla tiene que estar el motivo nuevo y ya no el viejo
    await expect(page.getByRole('button', { name: 'Guardar Cambios' })).toBeHidden();
    await expect(page.getByText('Motivo editado E2E')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Motivo original')).toBeHidden();
  });
});
