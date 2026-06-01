import { test, expect } from '@playwright/test';

/**
 * Tests E2E Full-Stack para la vista de Préstamos de Equipamiento.
 * Playwright interactúa con el Frontend, la API y la DB real de test.
 */

test.describe('Equipment Loans Full-Stack E2E', () => {
  const memberName = 'Socio Prestatario E2E';
  const memberDni = '99988877';

  // Usamos beforeAll para crear el socio directamente vía API una sola vez.
  // Esto evita condiciones de carrera al esperar que cargue la interfaz.
  test.beforeAll(async ({ request }) => {
    const res = await request.post('http://localhost:3001/api/v1/socios', {
      data: {
        name: memberName,
        dni: memberDni,
        email: 'borrower@e2e.com',
        birthdate: '1990-01-01',
        category: 'Pleno'
      }
    });
    // Aceptamos tanto 201 (Creado) como 409 (Ya existente si la base de datos no se limpió)
    expect(res.status() === 201 || res.status() === 409).toBeTruthy();
  });

  test('debe registrar un préstamo de equipo de forma exitosa (Create Use Case)', async ({ page }) => {
    await page.goto('/equipment-loans');

    // Abrir modal de nuevo préstamo
    await page.locator('button:has-text("Nuevo Préstamo")').click();
    await expect(page.getByText('Registrar Nuevo Préstamo')).toBeVisible();

    // Seleccionar el socio de prueba del dropdown
    await page.locator('button:has-text("Seleccione un socio")').click();
    await page.getByRole('option', { name: `${memberName} (DNI: ${memberDni})` }).click();

    // Completar el nombre del equipo
    await page.getByPlaceholder('Ej: Pelota de Rugby, Pesas, etc.').fill('Pelota de Tenis E2E');

    // Registrar
    await page.getByRole('button', { name: 'Registrar Préstamo' }).click();

    // Esperar a que el modal se cierre y aparezca en la lista
    await expect(page.getByRole('button', { name: 'Registrar Préstamo' })).toBeHidden();
    await expect(page.getByText('Pelota de Tenis E2E')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('En Préstamo')).toBeVisible();
  });

  test('debe actualizar el estado de un préstamo a devuelto (Update Use Case)', async ({ page }) => {
    await page.goto('/equipment-loans');

    // Debe existir el préstamo del test anterior
    await expect(page.getByText('Pelota de Tenis E2E')).toBeVisible({ timeout: 10000 });

    // Aceptar confirmación nativa automáticamente
    page.once('dialog', (dialog) => dialog.accept());

    // Hacer clic en marcar como devuelto
    await page.getByTitle('Marcar como devuelto').first().click();

    // Verificar que el estado cambie a Devuelto
    await expect(page.getByText('Devuelto')).toBeVisible({ timeout: 10000 });
  });

  test('debe registrar y luego cancelar un préstamo de equipo (Cancel Use Case)', async ({ page }) => {
    await page.goto('/equipment-loans');

    // Crear un nuevo préstamo para poder cancelarlo (el anterior ya está devuelto)
    await page.locator('button:has-text("Nuevo Préstamo")').click();
    await expect(page.getByText('Registrar Nuevo Préstamo')).toBeVisible();

    await page.locator('button:has-text("Seleccione un socio")').click();
    await page.getByRole('option', { name: `${memberName} (DNI: ${memberDni})` }).click();

    await page.getByPlaceholder('Ej: Pelota de Rugby, Pesas, etc.').fill('Raqueta de Tenis E2E');
    await page.getByRole('button', { name: 'Registrar Préstamo' }).click();

    // Verificar que se haya creado el nuevo préstamo
    await expect(page.getByText('Raqueta de Tenis E2E')).toBeVisible({ timeout: 10000 });

    // Aceptar confirmación nativa automáticamente
    page.once('dialog', (dialog) => dialog.accept());

    // Hacer clic en cancelar préstamo
    await page.getByTitle('Cancelar préstamo').first().click();

    // Verificar que el estado cambie a Cancelado
    await expect(page.getByText('Cancelado')).toBeVisible({ timeout: 10000 });
  });
});
