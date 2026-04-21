import { Elysia } from 'elysia';

const app = new Elysia()
  .get('/', () => 'Hello World')
  .get('/users', () => {
    return [
      { id: 1, name: 'John Doe', email: 'john@example.com' }
    ];
  })
  .listen(process.env.PORT || 3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
