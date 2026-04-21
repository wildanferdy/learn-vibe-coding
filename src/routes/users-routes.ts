import { Elysia } from 'elysia';
import { createUser, findUserByEmail } from '../services/users-services';

export const usersRoutes = new Elysia({ prefix: '/api' }).post(
  '/users',
  async ({ body, set }) => {
    const { name, email, password } = body as {
      name: string;
      email: string;
      password: string;
    };

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      set.status = 400;
      return { error: 'EMAIL SUDAH TERDAFTAR' };
    }

    await createUser({ name, email, password });
    set.status = 201;
    return { data: 'OK' };
  }
);
