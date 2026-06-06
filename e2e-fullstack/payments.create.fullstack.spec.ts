import { test, expect } from '@playwright/test';

test.describe('Payments Full-Stack E2E - Create', () => {
  // Precondición: Se necesita tener al menos un socio en la base de datos para poder asignarle el pago
  test.beforeAll(async ({ request }) => {
    // Se crea un socio a través de la API antes de correr los tests
    await request.post('http://localhost:3001/api/v1/socios', {
      data: {
        name: 'Socio Para Pago E2E',
        dni: '44332211',
        email: 'pago.e2e@test.com',
        birthdate: '1990-01-01',
        category: 'Pleno'
      }
    });
  });

  test('debe mostrar el estado vacío cuando no hay pagos registrados', async ({ page }) => {
    // Se navega a la pantalla de pagos
    await page.goto('/payments');

    // Se verifica que aparezca el mensaje de estado vacío
    await expect(page.getByText('No hay pagos registrados.')).toBeVisible({ timeout: 10000 });
  });

  test('debe registrar un pago real y mostrarlo en la tabla', async ({ page }) => {
    // Se navega a la pantalla de pagos
    await page.goto('/payments');

    // Se abre el modal para registrar pago
    await page.locator('button:has-text("Registrar Pago")').click();
    await expect(page.getByText('Registrar Nuevo Pago')).toBeVisible();

    // Se selecciona el socio creado en el combobox (Chakra UI Select)
    await page.getByRole('combobox', { name: 'Socio' }).click();
    await page.getByRole('option', { name: 'Socio Para Pago E2E' }).click();

    // Se completa el monto y la fecha de vencimiento
    await page.getByPlaceholder('0.00').fill('6500');
    await page.getByLabel(/Fecha de Vencimiento/i).fill('2026-08-31');

    // Se pulsa el botón para enviar el formulario
    const submitButton = page.locator('form button:has-text("Registrar Pago")');
    await submitButton.click();

    // Se verifica que el modal se cierre correctamente (el botón submit desaparece)
    await expect(submitButton).toBeHidden();

    // Se verifica que el pago aparezca en la tabla con sus detalles correctos
    await expect(page.getByText('Socio Para Pago E2E')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/\$6[.,]500/)).toBeVisible();
    await expect(page.getByText('Pendiente')).toBeVisible();
  });
});
