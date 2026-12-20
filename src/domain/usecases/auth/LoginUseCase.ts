import type {
  AuthRepository,
  LoginCredentials,
} from '../../repositories/AuthRepository';
import type { AuthUser } from '../../entities/User';

export class LoginUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(credentials: LoginCredentials): Promise<AuthUser> {
    return this.authRepository.login({
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    });
  }
}
