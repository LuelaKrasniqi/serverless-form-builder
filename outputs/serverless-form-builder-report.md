# Serverless Form Builder

## Tema

**Serverless Form Builder** eshte nje aplikacion cloud/mobile-cloud ku perdoruesi mund te krijoje forma dinamike, t'i publikoje si faqe te hostuara, te pranoje submissions permes endpoint-eve serverless dhe te eksportoje te dhenat ne format CSV.

## Stack-u i zgjedhur

- **Next.js** per frontend dhe backend ne te njejtin projekt
- **Serverless API Routes** per logjiken backend
- **React** per dashboard-in interaktiv
- **Storage adapter** lokal per zhvillim dhe **Neon Postgres** per cloud database
- **CSV export** per shkarkimin e submissions
- **Automation endpoint** per raport automatik/digest

## Qellimi i projektit

Qellimi eshte te demonstrohet se si nje aplikacion modern mund te ndertohet pa server tradicional te menaxhuar manualisht. Ne deploy cloud, cdo API route funksionon si serverless function qe aktivizohet vetem kur vjen kerkesa.

## Funksionalitetet kryesore

1. Krijimi i formave me fusha dinamike.
2. Login per dashboard-in administrativ.
3. Publikimi i formes ne URL publike `/f/[slug]`.
4. Pranimi i submissions permes endpoint-it `/api/submit/[slug]`.
5. Ruajtja e submissions ne storage.
6. Shfaqja e submissions ne dashboard.
7. Export CSV per cdo forme.
8. Automation endpoint `/api/automation/digest` per raport te permbledhur.

## Arkitektura

```text
Perdoruesi
  -> Dashboard Next.js
  -> Serverless API Routes
  -> Storage Adapter
  -> Submissions / CSV / Automation
```

## Serverless APIs

| Endpoint | Metoda | Pershkrimi |
| --- | --- | --- |
| `/api/forms` | GET | Liston te gjitha format |
| `/api/forms` | POST | Krijon nje forme te re |
| `/api/forms/[id]` | GET | Merr nje forme specifike |
| `/api/forms/[id]` | PATCH | Perditeson nje forme |
| `/api/forms/[id]` | DELETE | Fshin formen dhe submissions |
| `/api/forms/[id]/submissions` | GET | Liston submissions per nje forme |
| `/api/forms/[id]/export` | GET | Eksporton submissions si CSV |
| `/api/submit/[slug]` | POST | Pranon submission nga forma publike |
| `/api/automation/digest` | GET/POST | Gjeneron raport automatik |

## Cloud Focus

Ky projekt fokusohet ne konceptet kryesore te cloud computing:

- **Serverless execution:** API routes ekzekutohen vetem kur ka kerkesa.
- **Hosted endpoints:** cdo forme ka endpoint publik per submissions.
- **Cloud storage pattern:** ruajtja eshte e izoluar ne `src/lib/storage.ts`; ne local perdor file storage, ndersa ne cloud perdor Neon Postgres permes `DATABASE_URL`.
- **Export nga storage:** submissions lexohen nga storage dhe kthehen si CSV.
- **Automation:** digest endpoint mund te thirret nga cron jobs ose cloud schedulers.

## Si testohet projekti

1. Instalo varesite me `npm install`.
2. Nise aplikacionin me `npm run dev`.
3. Hape `http://localhost:3000`.
4. Krijo nje forme dhe publikoje.
5. Hape URL-ne publike te formes.
6. Dergo nje submission.
7. Kthehu ne dashboard dhe shkarko CSV.
8. Hape `/api/automation/digest` per te pare raportin automatik.

## Perfundim

Serverless Form Builder demonstron nje rast praktik te cloud computing ku frontend-i, API-t, ruajtja e te dhenave, export-i dhe automation bashkohen ne nje aplikacion te vetem. Projekti eshte i pershtatshem per deploy ne Vercel me Neon Postgres, ku linku publik mund te hapet edhe nga telefoni.
