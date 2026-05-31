# Cloud Deploy Guide

Ky projekt eshte gati per cloud me **Vercel + Neon Postgres**.

## Pse duhen keto dy sherbime?

- **Vercel** e ben aplikacionin publik me link, p.sh. `https://serverless-form-builder.vercel.app`.
- **Neon Postgres** ruan format dhe submissions ne cloud, qe te dhenat te mos humbin dhe te shihen nga laptopi ose telefoni.

## Hapat

1. Hyr ne Vercel: `https://vercel.com/login`
2. Hyr ne Neon: `https://console.neon.tech/signup`
3. Ne Neon krijo nje project/database.
4. Kliko **Connect** dhe kopjo connection string qe duket keshtu:

```text
postgresql://USER:PASSWORD@HOST/DB?sslmode=require
```

5. Ne Vercel, gjate deploy ose te Project Settings -> Environment Variables, shto:

```text
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
```

6. Deploy projektin.
7. Hape linkun publik ne telefon dhe provo:

- Krijo forme nga dashboard-i.
- Hape linkun publik te formes.
- Dergo submission nga telefoni.
- Kthehu ne dashboard dhe shiko submission.
- Shkarko CSV.

## Komandat lokale

```bash
npm install
npm run build
npm run dev
```

## Komandat per Vercel CLI

```bash
npx vercel login
npx vercel
npx vercel env add DATABASE_URL production
npx vercel --prod
```

Nese deploy behet nga Vercel Dashboard, nuk ke nevoje per CLI.

## Linku i projektit te publikuar

```text
https://serverless-form-builder.vercel.app
```

Forma testuese e publikuar:

```text
https://serverless-form-builder.vercel.app/f/customer-feedback
```

## Login

Dashboard-i hapet me:

```text
Username: admin
Password: admin123
```

Linku publik i formes nuk kerkon login.
