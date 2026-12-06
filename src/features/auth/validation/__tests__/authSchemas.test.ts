import { loginSchema, registerSchema } from '../authSchemas';

const firstError = (result: { success: boolean; error?: { issues: { message: string; path: PropertyKey[] }[] } }, field: string) =>
  result.error?.issues.find((i) => i.path[0] === field)?.message;

describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    expect(loginSchema.safeParse({ username: 'emilys', password: 'emilyspass' }).success).toBe(true);
  });

  it('requires a username and password with clear messages', () => {
    const result = loginSchema.safeParse({ username: '', password: '' });
    expect(result.success).toBe(false);
    expect(firstError(result, 'username')).toBe('Username is required');
    expect(firstError(result, 'password')).toBe('Password is required');
  });

  it('rejects short passwords and invalid username characters', () => {
    const result = loginSchema.safeParse({ username: 'bad name!', password: '123' });
    expect(firstError(result, 'username')).toBe('Only letters, numbers, dots and underscores');
    expect(firstError(result, 'password')).toBe('Password must be at least 6 characters');
  });

  it('trims whitespace around the username', () => {
    const result = loginSchema.safeParse({ username: '  emilys  ', password: 'emilyspass' });
    expect(result.success && result.data.username).toBe('emilys');
  });
});

describe('registerSchema', () => {
  const valid = {
    firstName: 'Nimal',
    lastName: 'Perera',
    username: 'nimal_p',
    email: 'nimal@example.com',
    password: 'secret123',
    confirmPassword: 'secret123',
  };

  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects an invalid email', () => {
    const result = registerSchema.safeParse({ ...valid, email: 'not-an-email' });
    expect(firstError(result, 'email')).toBe('Enter a valid email address');
  });

  it('requires the password to contain a number', () => {
    const result = registerSchema.safeParse({ ...valid, password: 'onlyletters', confirmPassword: 'onlyletters' });
    expect(firstError(result, 'password')).toBe('Password must contain a number');
  });

  it('reports mismatched passwords on the confirm field', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'different1' });
    expect(firstError(result, 'confirmPassword')).toBe('Passwords do not match');
  });
});
