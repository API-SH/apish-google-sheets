# Publishing the Google Sheets add-on

Set up 28 Oct 2026 under caesar@api.sh.

| What | Value |
|---|---|
| Apps Script project | "API.SH for Sheets", script ID `1H1SK_aencsI7E0NPeS4w90BlY6tyC8iYP38Ci0jIzkmZL3JpAkEG0ycz` (files = this folder) |
| Google Cloud project | `apish-sheets-add-on` (number 1036375657482), org scrapy.io |
| Add-on deployment | version 1, deployment ID `AKfycbwUdjKYFio3InRN1gWNxGzF9xrpAB_PXAau3Z6fwoMtpgpwZ8Tqh_n1ibRxc_8kcWOw` |
| OAuth branding | API.SH, logo `store/oauth-logo-120.png`, home/privacy/terms on api.sh, authorised domain api.sh |
| Scopes | spreadsheets.currentonly (non-sensitive); script.external_request and script.container.ui (sensitive: need Google verification) |
| Store listing (draft saved) | "API.SH: Web Data to Sheets", Marketing and Analytics, free with paid features, icons/banner/screenshot in `store/` |

## Left to do (owner, in the Cloud console)
1. Google Auth Platform → Audience → **Publish app** (moves it from Testing to In production).
2. Marketplace SDK → App configuration: Public, Individual + admin install, tick **Sheets add-on** with script ID above and version `1`;
   Trader status = Trader, developer name API.SH, **postal address**, website https://api.sh, email contact@api.sh, app website https://api.sh → Save.
3. Marketplace SDK → Store listing → **Submit for review**.
4. Google Auth Platform → Verification centre → submit for verification. Sensitive scopes need a justification
   (external_request: "calls the API.SH API, the add-on's only backend"; container.ui: "shows the add-on's sidebar") and a short
   unlisted YouTube demo of the install/consent flow and the sidebar inserting data.

When the code changes: update the files in the Apps Script project, then Deploy → Manage deployments → edit → new version, and
put the new version number in App configuration.
