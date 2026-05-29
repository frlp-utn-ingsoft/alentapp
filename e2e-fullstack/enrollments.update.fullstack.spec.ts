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
    
    // Clic en Editar
    await row.getByRole('button', { name: /Editar/i }).first().click();
    
    await expect(page.getByText('Editar Inscripción')).toBeVisible();

    // Cambiar estado a inactivo (depende de cómo se implemente en el frontend: un switch, un checkbox, etc.)
    // Asumimos un checkbox que se llama "Inscripción Activa" o similar
    const activeCheckbox = page.getByLabel(/Activa/i);
    if (await activeCheckbox.isChecked()) {
        await activeCheckbox.uncheck();
    }

    // Guardar
    await page.getByRole('button', { name: 'Guardar Cambios' }).click();
    await expect(page.getByRole('button', { name: 'Guardar Cambios' })).toBeHidden();

    // Verificar cambio en la tabla, el estado debería decir "Inactivo"
    await expect(row.getByText('Inactivo')).toBeVisible({ timeout: 10000 }); 
  });
});
