import { test, expect } from '@playwright/test';

test.describe('Enrollments Full-Stack E2E - Create', () => {
  // Precondición: Necesitamos tener al menos un socio y un deporte en la base de datos
  test.beforeAll(async ({ request }) => {
    // Crear miembro
    await request.post('http://localhost:3001/api/v1/socios', {
      data: {
        name: 'Socio Para Inscripcion',
        dni: '11223344',
        email: 'inscripcion@test.com',
        birthdate: '1990-01-01',
        category: 'Pleno'
      }
    });

    // Crear deporte
    await request.post('http://localhost:3001/api/v1/sports', {
      data: {
        name: 'Deporte Para Inscripcion',
        max_capacity: 5,
        additional_price: 100,
        requires_medical_certificate: false
      }
    });
  });

  test('debe mostrar el estado vacío cuando no hay inscripciones', async ({ page }) => {
    await page.goto('/enrollments');
    await expect(page.getByText('No se encontraron inscripciones.')).toBeVisible({ timeout: 10000 });
  });

  test('debe crear una inscripción real y mostrarla en la tabla', async ({ page }) => {
    await page.goto('/enrollments');

    // Abrir modal de creación
    await page.locator('button:has-text("Nueva Inscripción")').click();
    await expect(page.getByRole('heading', { name: 'Nueva Inscripción' })).toBeVisible();

    // Seleccionar socio (Chakra UI Select)
    await page.getByRole('combobox', { name: 'Socio' }).click();
    await page.getByRole('option', { name: 'Socio Para Inscripcion' }).click();
    
    // Seleccionar deporte (Chakra UI Select)
    await page.getByRole('combobox', { name: 'Deporte' }).click();
    await page.getByRole('option', { name: 'Deporte Para Inscripcion' }).click();

    // Guardar
    await page.getByRole('button', { name: 'Crear Inscripción' }).click();

    // Esperar que el modal se cierre
    await expect(page.getByRole('button', { name: 'Crear Inscripción' })).toBeHidden();
    
    // Verificar que la inscripción aparece en la tabla
    await expect(page.getByText('Socio Para Inscripcion')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Deporte Para Inscripcion')).toBeVisible();
  });
});
