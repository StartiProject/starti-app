import { z } from 'zod';

/** As mesmas regras do `PasswordRules` da API (cadastro e troca de senha), para o erro aparecer antes do envio. */
export const passwordSchema = z
  .string()
  .min(8, 'A senha precisa ter pelo menos 8 caracteres.')
  .max(128, 'A senha pode ter até 128 caracteres.')
  .regex(/^(?=.*\p{L})(?=.*\d).*$/u, 'Use letras e números na senha.');

export const PASSWORD_HINT = 'Pelo menos 8 caracteres, com letras e números.';
