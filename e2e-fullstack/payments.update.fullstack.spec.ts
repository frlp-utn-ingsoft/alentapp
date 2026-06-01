import { test, expect } from '@playwright/test';

test.describe('Payments Full-Stack E2E - Update (Confirm)', () => {
  let memberId: string;

  // Precondición: Se necesita crear un socio y registrarle un pago pendiente
  test.beforeAll(async ({ request }) => {
    // 1. Se registra un socio en la base de datos real
    const memberResponse = await request.post('http://localhost:3001/api/v1/socios', {
      data: {
        name: 'Socio Confirmacion E2E',
        dni: '77665544',
        email: 'confirmacion.e2e@test.com',
        birthdate: '1990-01-01',
        category: 'Pleno'
      }
    });
    expect(memberResponse.ok()).toBeTruthy();
    const memberBody = await memberResponse.json();
    memberId = memberBody.data.id;

    // 2. Se registra un pago pendiente para dicho socio
    const paymentResponse = await request.post('http://localhost:3001/api/v1/payment', {
      data: {
        amount: 8200,
        month: 5,
        year: 2026,
        due_date: '2026-05-31',
        member_id: memberId
      }
    });
    expect(paymentResponse.ok()).toBeTruthy();
  });

  test('debe confirmar un pago pendiente y actualizar su estado a Pagado en la tabla', async ({ page }) => {
    // Se configura el manejador de diálogos (confirm) del navegador para que acepte la confirmación automáticamente
    page.on('dialog', async (dialog) => {
      expect(dialog.message()).toContain('¿Confirmar que el pago ha sido recibido?');
      await dialog.accept();
    });

    // Se navega a la pantalla de pagos
    await page.goto('/payments');

    // Se localiza la fila específica correspondiente al socio del test
    const paymentRow = page.locator('tr', { hasText: 'Socio Confirmacion E2E' });
    await expect(paymentRow).toBeVisible({ timeout: 10000 });

    // Se verifica que el estado inicial en la tabla sea "Pendiente"
    await expect(paymentRow.getByText('Pendiente')).toBeVisible();

    // Se pulsa el botón para confirmar el pago (LuCheck)
    await paymentRow.getByRole('button', { name: 'Confirmar pago' }).click();

    // Se verifica que el estado cambie a "Pagado" y los botones de acción desaparezcan de la fila
    await expect(paymentRow.getByText('Pagado')).toBeVisible({ timeout: 10000 });
    await expect(paymentRow.getByRole('button', { name: 'Confirmar pago' })).toBeHidden();
  });
});
