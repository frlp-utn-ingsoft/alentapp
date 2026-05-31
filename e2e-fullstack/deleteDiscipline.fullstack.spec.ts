import { test, expect } from '@playwright/test';

// E2E de la baja: corro contra el stack real (front 5174, API 3001, DB de test) sin mocks.
// La baja es lógica (soft delete), así que verifico que la sanción desaparezca de la tabla, que solo lista las activas.

const API_URL = 'http://localhost:3001';

test.describe('Delete Discipline Full-Stack E2E', () => {

  test('debe dar de baja una sanción y que desaparezca de la tabla', async ({ page, request }) => {
    // creo socio y sanción por API para tener algo que dar de baja
    const socioRes = await request.post(`${API_URL}/api/v1/socios`, {
      data: {
        name: 'Socio Baja E2E',
        dni: '42333444',
        email: 'baja.e2e@test.com',
        birthdate: '1991-04-15',
        category: 'Pleno',
      },
    });
    expect(socioRes.ok()).toBeTruthy();
    const socio = (await socioRes.json()).data;

    const sancionRes = await request.post(`${API_URL}/api/v1/disciplines`, {
      data: {
        reason: 'Sancion a dar de baja',
        start_date: '2026-05-01',
        end_date: '2026-05-10',
        is_total_suspension: false,
        member_id: socio.id,
      },
    });
    expect(sancionRes.ok()).toBeTruthy();

    // entro y confirmo que la sanción está en la tabla
    await page.goto('/disciplines');
    await expect(page.getByText('Sancion a dar de baja')).toBeVisible({ timeout: 10000 });

    // el borrado dispara un window.confirm, lo acepto solo
    page.on('dialog', (dialog) => dialog.accept());

    // clickeo el tacho de basura
    await page.getByRole('button', { name: 'Eliminar sanción' }).first().click();

    // al ser baja lógica, ya no tiene que aparecer en la tabla (que solo muestra las activas)
    await expect(page.getByText('Sancion a dar de baja')).toBeHidden({ timeout: 10000 });
  });
});
