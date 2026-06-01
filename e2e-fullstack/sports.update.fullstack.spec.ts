import { test, expect } from '@playwright/test';

test.describe('Sports Full-Stack E2E - Update', () => {
  // Precondición: Necesitamos un deporte para poder actualizarlo
  test.beforeAll(async ({ request }) => {
    // Esto se puede hacer vía API para asegurar que existe el deporte antes del test E2E de UI
    await request.post('http://localhost:3001/api/v1/sports', {
      data: {
        name: 'Deporte a Actualizar',
        max_capacity: 10,
        additional_price: 1000,
        requires_medical_certificate: false
      }
    });
  });

  test('debe editar un deporte y ver el cambio en la tabla', async ({ page }) => {
    await page.goto('/sports');

    // Esperar que el deporte esté en la tabla
    await expect(page.getByText('Deporte a Actualizar')).toBeVisible({ timeout: 10000 });

    // Clic en Editar (el primer botón de editar de la fila)
    // Asumiendo que el botón tiene title="Editar deporte" o similar, si no buscamos el row
    const row = page.locator('tr').filter({ hasText: 'Deporte a Actualizar' });
    await row.getByRole('button', { name: /Editar/i }).first().click();
    
    await expect(page.getByText('Editar Deporte')).toBeVisible();

    // Modificar datos (ej: cambiar capacidad y precio)
    await page.getByLabel(/Cupo Máximo/i).fill('20');
    await page.getByLabel(/Precio Adicional/i).fill('3000');
    
    // Guardar
    await page.getByRole('button', { name: 'Guardar Cambios' }).click();
    await expect(page.getByRole('button', { name: 'Guardar Cambios' })).toBeHidden();

    // Verificar cambio en la tabla
    await expect(row.getByText('20')).toBeVisible({ timeout: 10000 }); // Capacidad
    await expect(row.getByText('$3000')).toBeVisible(); // Precio
  });
});
