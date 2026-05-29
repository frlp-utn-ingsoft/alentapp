import { test, expect } from '@playwright/test';

test.describe('Sports Full-Stack E2E - Delete', () => {
  // Precondición: Necesitamos un deporte para poder eliminarlo
  test.beforeAll(async ({ request }) => {
    // Esto se puede hacer vía API para asegurar que existe el deporte antes del test E2E
    await request.post('http://localhost:3001/api/v1/sports', {
      data: {
        name: 'Deporte a Eliminar',
        max_capacity: 10,
        additional_price: 1000,
        requires_medical_certificate: false
      }
    });
  });

  test('debe eliminar el deporte y mostrar el cambio en la tabla', async ({ page }) => {
    await page.goto('/sports');

    // Esperar que el deporte esté en la tabla
    await expect(page.getByText('Deporte a Eliminar')).toBeVisible({ timeout: 10000 });

    // Aceptar el confirm del navegador automáticamente
    page.on('dialog', (dialog) => dialog.accept());

    const row = page.locator('tr').filter({ hasText: 'Deporte a Eliminar' });
    
    // Clic en borrar
    await row.getByRole('button', { name: /Eliminar/i }).first().click();

    // La tabla ya no debería mostrar el deporte
    await expect(page.getByText('Deporte a Eliminar')).toBeHidden({ timeout: 10000 });
  });
});
