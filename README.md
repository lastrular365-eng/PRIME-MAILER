# Prime Mailer — simple Netlify version

## Features
- No CSV/TXT upload.
- Visible fields: sender Gmail, Gmail App Password, target emails, subject, message, count, submit, dashboard and reset.
- Netlify Function sends through Gmail SMTP using Nodemailer.
- Maximum 25 recipients per campaign; one email at a time.
- The password is sent over HTTPS to the function for that request and is not stored by this app.

## Deploy
1. Upload this project to a GitHub repository.
2. In Netlify, choose **Add new site → Import an existing project** and connect the repository.
3. Netlify reads `netlify.toml` and publishes `public/`, which contains `index.html`. It discovers the mail handler in `netlify/functions/`. No build command is needed.
4. Deploy. No Resend API key, MAIL_FROM, or MAILER_ACCESS_CODE environment variables are needed in this version.

## Gmail setup
1. Use a Gmail account with 2-Step Verification enabled.
2. Create an App Password in your Google Account security settings.
3. Enter the 16-character App Password in the form, not your normal Gmail password.
4. This version supports `@gmail.com` sender accounts only.

## Important limitations
- Netlify Functions may not permit outbound SMTP connections in every account/runtime/region. If Gmail SMTP connection times out or is refused, use an email API provider (such as Resend) instead; changing UI code cannot fix a platform network restriction.
- Gmail sending limits apply. This tool deliberately caps each campaign at 25 recipients and sends sequentially. Do not use it for unsolicited/bulk spam.
- Send only to recipients who explicitly opted in; include your identity and a clear way to unsubscribe in the message, and honor opt-outs.
- No campaign history is stored after the page is refreshed.
- Never share your App Password. Revoke it in Google Account settings if exposed.
