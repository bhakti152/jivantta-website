# Jivantta Universal website

Ready to go live on Cloudflare from this GitHub repository. There is nothing to build.

## 1. Put the files on GitHub

Upload everything in this folder to the top level of the repository, so that `wrangler.jsonc` and the `public` folder sit on its first page.

## 2. Connect the repository to Cloudflare

1. In the Cloudflare dashboard, open **Workers & Pages**, then **Create application**, and choose **GitHub**.
2. Pick this repository. Name the project `jivantta-universal`.
3. Leave the build command empty. The deploy command is `npx wrangler deploy`.
4. Select **Save and Deploy**. The site opens on a `workers.dev` address first.

Use a different project name only if you also change `"name"` in `wrangler.jsonc` to match.

## 3. Add the domain

The domain has to be active in the same Cloudflare account.

1. Open the project, then **Settings**, **Domains & Routes**, **Add**, **Custom Domain**.
2. Enter the domain without `www` and confirm.
3. To make `www` work too, add a redirect rule from `www` to the main domain, and a proxied `A` record named `www` pointing to `192.0.2.0`.

## 4. Turn on quote emails

Quote requests go to jivanttauniversal@gmail.com. Cloudflare needs two one-time approvals:

1. **Compute**, **Email Service**, **Email Sending**: select **Onboard Domain**, choose the domain, then **Done**. It can take 5 to 15 minutes.
2. **Email Routing**, **Destination Addresses**: add jivanttauniversal@gmail.com, then open that inbox and click the link in Cloudflare's email.

Then send a test request from the live website, and look in Spam as well.

Until this is done, the form tells visitors it could not send, and offers a ready-written email and a phone number instead. The test must be done on the real domain, not on the `workers.dev` address.

## Changing something later

| What | Where |
| --- | --- |
| Words on a page | `public/`, one `.html` file for each page |
| Menu, top bar and footer | repeated in every `.html` file |
| Colours and layout | `public/css/site.css` |
| Photos | `public/img/` |
| Inbox for quote requests | `QUOTE_EMAIL` in `wrangler.jsonc` (approve the new address as in step 4) |

Saving a change on GitHub updates the live website by itself.

## If the project is a Cloudflare Pages project

Set the build output directory to `public`. The pages work, but the quote form can only offer the email and phone option, so the steps above are recommended.
