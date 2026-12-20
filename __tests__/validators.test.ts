import {
  validateLoginForm,
  validateRegisterForm,
  validateTaskForm,
} from '../src/core/utils/validators';

describe('validators', () => {
  describe('validateLoginForm', () => {
    it('flags invalid email and missing password', () => {
      const result = validateLoginForm('not-an-email', '');
      expect(result.hasErrors).toBe(true);
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
    });

    it('passes with valid credentials', () => {
      const result = validateLoginForm('worker@example.com', 'secret');
      expect(result.hasErrors).toBe(false);
    });
  });

  describe('validateRegisterForm', () => {
    it('flags mismatched passwords and short password', () => {
      const result = validateRegisterForm(
        'A',
        'bad-email',
        '123',
        '456'
      );
      expect(result.hasErrors).toBe(true);
      expect(result.errors.displayName).toBeDefined();
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
      expect(result.errors.confirmPassword).toBeDefined();
    });

    it('passes with valid registration fields', () => {
      const result = validateRegisterForm(
        'Aarav Sharma',
        'aarav@example.com',
        'password123',
        'password123'
      );
      expect(result.hasErrors).toBe(false);
    });
  });

  describe('validateTaskForm', () => {
    it('flags invalid dates and short titles', () => {
      const result = validateTaskForm({
        title: 'Hi',
        description: '',
        dueDateInput: '2026-02-31',
        priority: 'high',
      });
      expect(result.hasErrors).toBe(true);
      expect(result.errors.title).toBeDefined();
      expect(result.errors.description).toBeDefined();
      expect(result.errors.dueDateInput).toBeDefined();
    });

    it('passes with valid task fields', () => {
      const result = validateTaskForm({
        title: 'Airport pickup gig',
        description: 'Meet passenger at Terminal 2 arrival gate.',
        dueDateInput: '2026-12-20',
        priority: 'high',
      });
      expect(result.hasErrors).toBe(false);
    });
  });
});
