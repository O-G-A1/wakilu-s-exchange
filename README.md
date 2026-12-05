# Exchange Link referral form

## Configure email delivery

Submissions are sent through [Resend](https://resend.com) and are not saved by this app. Create a Resend API key and verify the sending domain used by `EMAIL_FROM`. Copy `.env.example` to `.env`, then set:

- `RESEND_API_KEY`: your Resend API key
- `EMAIL_TO`: the inbox that should receive submissions
- `EMAIL_FROM`: a sender address on your verified domain
- `PORT`: optional; defaults to `3000`

Keep `.env` private and never commit it. The form requests a name and public referral code. The code is masked while entered and emailed to the membership team with the request.

## Run locally

```powershell
npm start
```

Then open `http://localhost:3000`. To receive submissions from other people, deploy the Node app to a server and configure the same environment variables there. Email delivery requires a valid Resend API key and verified sender address.
