import { test, expect } from '@playwright/test';

test.describe('Enrollments Full-Stack E2E - Delete', () => {
  test.beforeAll(async ({ request }) => {
    // 1. Crear miembro
    const memberRes = await request.post('http://localhost:3001/api/v1/socios', {
      data: {
        name: 'Socio Para Eliminar',
        dni: '55667788',
        email: 'delete_enrollment@test.com',
        birthdate: '1990-01-01',
        category: 'Pleno'
      }
    });
    const member = await memberRes.json();

    // 2. Crear deporte
    const sportRes = await request.post('http://localhost:3001/api/v1/sports', {
      data: {
        name: 'Deporte Para Eliminar',
        max_capacity: 5,
        additional_price: 100,
        requires_medical_certificate: false
      }
    });
    const sport = await sportRes.json();

    // 3. Crear inscripción
    await request.post('http://localhost:3001/api/v1/enrollments', {
      data: {
        member_id: member.data.id,
        sport_id: sport.data.id
      }
    });
  });

  test('debe eliminar la inscripción y mostrar el cambio en la tabla', async ({ page }) => {
    await page.goto('/enrollments');

    // Esperar que la inscripción esté en la tabla
    await expect(page.getByText('Socio Para Eliminar')).toBeVisible({ timeout: 10000 });

    // Aceptar el confirm del navegador automáticamente
    page.on('dialog', (dialog) => dialog.accept());

    const row = page.locator('tr').filter({ hasText: 'Socio Para Eliminar' });
    
    // Clic en borrar
    await row.getByRole('button', { name: /Eliminar/i }).first().click();

    // La tabla ya no debería mostrar la inscripción de ese socio
    await expect(page.getByText('Socio Para Eliminar')).toBeHidden({ timeout: 10000 });
  });
});
