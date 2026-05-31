# Serverless Form Builder

Projekt per lenden **Kompjutimi Cloud dhe Mobile Cloud**.

Ky aplikacion lejon perdoruesit te krijojne forma dinamike, t'i publikojne si endpoint-e te hostuara, te mbledhin submissions dhe t'i eksportojne si CSV. Stack-u eshte **Next.js + Serverless API Routes**.

## Funksionalitetet

- Form builder me fusha `text`, `email`, `number`, `textarea` dhe `select`
- Publikim i formes ne URL publike: `/f/[slug]`
- Endpoint serverless per krijim/listim formash: `/api/forms`
- Endpoint serverless per pranimin e submissions: `/api/submit/[slug]`
- Ruajtje submissions ne local storage per zhvillim ose Neon Postgres per cloud
- Export CSV per cdo forme: `/api/forms/[id]/export`
- Automation endpoint per raport/digest: `/api/automation/digest`

## Si ta hapesh

```bash
npm install
npm run dev
```

Pastaj hap:

```text
http://localhost:3000
```

## Login per dashboard

Dashboard-i kryesor ka login demo:

```text
Username: admin
Password: admin123
```

Format publike `/f/[slug]` mbeten te hapura qe perdoruesit t'i plotesojne nga telefoni.

## Ideja Cloud

Ne deploy real, API routes ekzekutohen si serverless functions. `src/lib/storage.ts` zgjedh automatikisht storage-in:

- Pa `DATABASE_URL`: perdor file lokal `data/storage.json` per testim.
- Me `DATABASE_URL`: perdor Neon Postgres cloud database per forma dhe submissions.

Kjo e ben aplikacionin te hapet nga telefoni dhe nga persona te tjere, sepse te dhenat ruhen ne cloud.

## Deploy ne Cloud

Opsioni i rekomanduar eshte **Vercel + Neon Postgres**:

1. Krijo nje llogari ne Vercel.
2. Krijo nje database falas ne Neon dhe kopjo connection string.
3. Ne Vercel, shto environment variable:

```text
DATABASE_URL=postgresql://...
```

4. Deploy projektin ne Vercel.
5. Linku publik i Vercel mund te hapet ne laptop dhe telefon.

Me Vercel CLI:

```bash
npx vercel login
npx vercel
npx vercel env add DATABASE_URL production
npx vercel --prod
```

## Arkitektura

```text
Browser UI
  -> Next.js App Router
  -> Serverless API Routes
  -> Storage Adapter
  -> CSV Export / Automation Digest
```

## Serverless APIs

- `GET /api/forms` - kthen format
- `POST /api/forms` - krijon forme te re
- `GET /api/forms/[id]` - kthen nje forme
- `PATCH /api/forms/[id]` - perditeson forme
- `DELETE /api/forms/[id]` - fshin forme
- `GET /api/forms/[id]/submissions` - kthen submissions
- `GET /api/forms/[id]/export` - shkarkon CSV
- `POST /api/submit/[slug]` - pranon submission publik
- `GET /api/automation/digest` - gjeneron raport automatik

## Per prezantim

1. Krijo nje forme ne dashboard.
2. Hape linkun publik `/f/slug`.
3. Ploteso formen dhe dergo submission.
4. Kthehu ne dashboard dhe shkarko CSV.
5. Trego `/api/automation/digest` si shembull automation/serverless scheduled job.
