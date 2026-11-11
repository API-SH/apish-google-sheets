# API.SH for Google Sheets (Editor add-on)

Pull public web data from around 1,000 websites (search engines, social media, e-commerce, real estate, jobs, news and more) into a sheet: sidebar (Extensions → API.SH) or the `=APISH(endpoint, name, value, …)` formula. Results use the API's CSV output (the response's main list, flattened).

Files: `appsscript.json` (scopes: current spreadsheet only, external requests to api.api.sh, sidebar UI), `Code.gs`, `Sidebar.html`, `Endpoints.gs` (generated list of platforms/endpoints).

The API key is stored in the user's own Apps Script user properties and is sent only to api.api.sh.

## Install

- From the [Google Workspace Marketplace](https://workspace.google.com/marketplace/app/apish_web_data_for_google_sheets/1036375657482), or
- from source: create an Apps Script project (Extensions → Apps Script in any sheet), add these files, and run it as a test deployment.

Formula examples and the full guide: [api.sh/google-sheets](https://api.sh/google-sheets?utm_source=github&utm_medium=readme).

## License

MIT
