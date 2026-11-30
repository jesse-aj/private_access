# Lectra waitlist landing page

A responsive, static landing page for the Lectra AI lecture-note app. No build step is required: serve this folder with any static web server and open `index.html`.

## Connect the waitlist

The form sends a JSON `POST` request from `script.js`. Before publishing, set `WAITLIST_ENDPOINT` near the top of that file to your form service URL:

```js
const WAITLIST_ENDPOINT = "https://formspree.io/f/your-form-id";
```

For **Formspree**, create a form in your dashboard and use its endpoint URL. For **Web3Forms**, set `WAITLIST_ENDPOINT` to `https://api.web3forms.com/submit` and set `WEB3FORMS_ACCESS_KEY` to the public access key from your Web3Forms dashboard. The page adds that key to the request automatically. Do not put private API or provider secrets in frontend code; use a serverless function or your own API for integrations that require a secret.

The request contains `email`, `university`, `course`, `device`, and `price`. The form expects a successful 2xx response. To show a confirmed queue number, have your endpoint return JSON with a `queue_position` or `position` field, for example:

```json
{
  "success": true,
  "queue_position": 42
}
```

If the form provider does not return a queue number, the success screen confirms signup and says the place is being confirmed rather than inventing a position. Until `WAITLIST_ENDPOINT` is configured, the form explains that it is not connected and does not send user data.
