# Exchange Link

## Run locally

```powershell
npm start
```

Then open `http://localhost:3000`. The local server handles submissions too,
provided `FORMSPARK_FORM_ID` is set in `.env`.

Create a form in Formspark, add notification recipients in its dashboard, and
set `FORMSPARK_FORM_ID` in the Vercel project's environment variables. Redeploy
after changing the variable. The `/api/submit` endpoint forwards the name and
favorite color to Formspark; Formspark stores the submission and sends the
configured notifications.
