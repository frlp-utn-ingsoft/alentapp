import { test, expect } from '@playwright/test';

test.describe('Sports Full-Stack E2E - Create', () => {
  test('debe mostrar el estado vacío cuando no hay deportes en la DB', async ({ page }) => {
    await page.goto('/sports');
    await expect(page.getByText('No se encontraron deportes.')).toBeVisible({ timeout: 10000 });
  });

  test('debe crear un deporte real y mostrarlo en la tabla', async ({ page }) => {
    await page.goto('/sports');

    // Abrir modal de creación
    await page.locator('button:has-text("Agregar Deporte")').click();
    await expect(page.getByText('Agregar Nuevo Deporte')).toBeVisible();

    // Llenar formulario con datos reales
    await page.getByLabel(/Nombre/i).fill('Fútbol Sala');
    await page.getByLabel(/Capacidad Máxima/i).fill('10');
    await page.getByLabel(/Precio Adicional/i).fill('2000');
    
    // Guardar
    await page.getByRole('button', { name: 'Crear Deporte' }).click();

    // Esperar que el modal se cierre y el deporte aparezca en la tabla
    await expect(page.getByRole('button', { name: 'Crear Deporte' })).toBeHidden();
    await expect(page.getByText('Fútbol Sala')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('10', { exact: true })).toBeVisible(); // capacidad
  });
});
