import { test, expect } from '@playwright/test';

test.describe('Enrollments Full-Stack E2E - Update', () => {
  test.beforeAll(async ({ request }) => {
    // 1. Crear miembro
    const memberRes = await request.post('http://localhost:3001/api/v1/socios', {
      data: {
        name: 'Socio Para Update',
        dni: '44556677',
        email: 'update_enrollment@test.com',
        birthdate: '1990-01-01',
        category: 'Pleno'
      }
    });
    const member = await memberRes.json();

    // 2. Crear deporte
    const sportRes = await request.post('http://localhost:3001/api/v1/sports', {
      data: {
        name: 'Deporte Para Update',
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

  test('debe dar de baja (desactivar) una inscripción y ver el cambio en la tabla', async ({ page }) => {
    await page.goto('/enrollments');

    // Esperar que la inscripción esté en la tabla
    await expect(page.getByText('Socio Para Update')).toBeVisible({ timeout: 10000 });

    const row = page.locator('tr').filter({ hasText: 'Socio Para Update' });
    
    // Clic en Desactivar inscripción
    await row.getByRole('button', { name: 'Desactivar inscripción' }).click();
    
    // Verificar cambio en la tabla, el estado debería decir "Inactiva"
    await expect(row.getByText('Inactiva')).toBeVisible({ timeout: 10000 }); 
  });
});
