# Waggin Tails Pets Care

Static website for pet grooming, small-breed daycare and a pet boutique in Jumeirah Village Circle, Dubai.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| About | `about.html` |
| Contact | `contact.html` |
| FAQ & booking | `faq.html` |
| Happy regulars | `gallery.html` |
| A grooming visit | `grooming-visit.html` |
| Services | `services.html` |
| Asian-style grooming | `services/asian-style-grooming.html` |
| Small-breed daycare | `services/daycare.html` |
| Pet boutique | `services/pet-boutique.html` |

The sitemap lists these ten pages. Missing URLs use `404.html`.

## Deploy on Vercel

Import the repository with the **Other** framework preset. Use the repository root, leave the install and build commands empty, and set the output directory to `.`.

The initial site URL is `https://waggin-tails-uae.vercel.app/`. When connecting a permanent domain, run the following command from the repo and redeploy the updated files.

```sh
node scripts/set-site-url.mjs https://real-domain
```

The script updates absolute URLs in the HTML, sitemap, robots file and this README. Running it again with the same origin leaves those files unchanged.

## Images

Serve responsive WebP photos with explicit width, height and alt text. Preload the matching hero image for each viewport and lazy-load images below the hero. Social previews use a shared 1200 × 630 JPEG. Use a new filename when replacing an immutably cached asset.

## Owner checks

The owner still needs to confirm the WhatsApp number **050 862 1688**. The site links to Google reviews and omits the numeric rating because it could not be verified live. Gallery images are **Style inspiration** and do not depict the client’s work.
