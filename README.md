# Exchange Link

## Run locally

```powershell
npm start
```

Then open `http://localhost:3000`. The local server handles submissions too,
provided the required email variables are set in `.env`.

Configure `RESEND_API_KEY`, `EMAIL_TO`, and `EMAIL_FROM` in the Vercel project's
environment variables, then redeploy. `EMAIL_FROM` must use a sender address
verified with Resend. The form posts submissions to the Vercel function at
`/api/submit`, which emails the name and favorite color to `EMAIL_TO`.
