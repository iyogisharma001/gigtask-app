import { mapFirebaseError } from '../src/core/errors/AppError';

describe('mapFirebaseError', () => {
  it('maps auth/invalid-credential to a user-friendly message', () => {
    const mapped = mapFirebaseError({ code: 'auth/invalid-credential' });
    expect(mapped.code).toBe('AUTH_INVALID_CREDENTIALS');
    expect(mapped.message.toLowerCase()).toContain('invalid email or password');
  });

  it('maps auth/email-already-in-use correctly', () => {
    const mapped = mapFirebaseError({ code: 'auth/email-already-in-use' });
    expect(mapped.code).toBe('AUTH_EMAIL_IN_USE');
    expect(mapped.message.toLowerCase()).toContain('already exists');
  });

  it('maps auth/weak-password correctly', () => {
    const mapped = mapFirebaseError({ code: 'auth/weak-password' });
    expect(mapped.code).toBe('AUTH_WEAK_PASSWORD');
  });

  it('maps auth/network-request-failed correctly', () => {
    const mapped = mapFirebaseError({ code: 'auth/network-request-failed' });
    expect(mapped.code).toBe('AUTH_NETWORK');
  });

  it('maps unknown errors safely', () => {
    const mapped = mapFirebaseError(new Error('Unexpected failure'));
    expect(mapped.code).toBe('UNKNOWN');
    expect(mapped.message).toBe('Unexpected failure');
  });
});
