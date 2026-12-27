# VAYNEX — Official Website

Premium, responsive public website for VAYNEX, built as a lightweight static site for Cloudflare Pages.

## Deploy with Cloudflare Pages

1. Open Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git.
2. Select `sohamdeb0720-lgtm/vaynex-website`.
3. Production branch: `main`.
4. Framework preset: `None`.
5. Build command: leave blank.
6. Build output directory: `/`.
7. Save and deploy.

## Before launch

Edit `index.html` and replace the contact placeholders in the script:
- `YOUR_EMAIL_HERE` with the official VAYNEX enquiry email.
- `91XXXXXXXXXX` with the WhatsApp number in international format, digits only (India example: 91 followed by the 10-digit mobile number).

The enquiry form currently prepares an email using the visitor's email app. It does not store submissions on a server. A hosted form endpoint or backend is needed for direct form submissions without opening an email app.

## Stack

- HTML, CSS and vanilla JavaScript
- Google Fonts
- Unsplash-hosted photography
- Cloudflare Pages static hosting
