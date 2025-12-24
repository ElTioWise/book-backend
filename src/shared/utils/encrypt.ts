import * as bcrypt from 'bcrypt';
import { CONSTANTS } from '@src/shared/constants';

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = CONSTANTS.BCRYPT_SALT_ROUNDS;
  return bcrypt.hash(password, saltRounds);
}
export async function comparePasswords(
  plainPassword: string,
  hashedPassword: string,
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}
