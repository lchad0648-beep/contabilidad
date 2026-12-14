This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

## Bodegas e inventario

En **Empresa → Logística** se crean bodegas y se asigna cada material a una de ellas. Las entradas y salidas se registran como movimientos; el saldo de cada material se actualiza de forma atómica y una salida no puede dejarlo negativo. La página consulta de nuevo los datos cada 5 segundos mientras está visible, además de actualizarse al registrar un cambio.

El esquema en `db/schema.sql` se aplica al iniciar la conexión a Postgres. Durante la primera ejecución de esta versión, los materiales existentes pasan a una bodega **General** de su empresa y reciben un movimiento de saldo inicial. Configura `DATABASE_URL` como indica `.env.example` antes de iniciar la aplicación.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
