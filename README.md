# Exchange Link

## Run locally

```powershell
npm start
```

Then open `http://localhost:3000` for the static page. This local server does
not run the notification function; deploy to Vercel to test email delivery.

Configure `RESEND_API_KEY`, `EMAIL_TO`, and `EMAIL_FROM` in the Vercel project's
environment variables, then redeploy. `EMAIL_FROM` must use a sender address
verified with Resend. The form posts submissions to the Vercel function at
`/api/submit`, which emails the name and favorite color to `EMAIL_TO`.
