import type {
  AuthRepository,
  RegisterCredentials,
} from '../../repositories/AuthRepository';
import type { AuthUser } from '../../entities/User';

export class RegisterUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(credentials: RegisterCredentials): Promise<AuthUser> {
    return this.authRepository.register({
      displayName: credentials.displayName.trim(),
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    });
  }
}
