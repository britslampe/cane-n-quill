# Cane & Quill

Caribbean focused e-book catalog curated from public domain content.

## About the Project

Cane & Quill is an open source project that curates Caribbean literature using public domain content from [Project Gutenberg](https://www.gutenberg.org/). The targeted countries list can be updated with any supported country.

## Tools

* [![Cloudflare Pages][cloudflare-pages]][cloudflare-pages-url]
* [![Supabase][supabase]][supabase-url]
* [![Backblaze B2][backblaze-b2]][backblaze-b2-url]
* [![Brave Leo AI][brave-leo]][brave-leo-url]

## Deployment

### Prerequisites

- [NodeJS](https://nodejs.org/en/download)
- [VSCode](https://code.visualstudio.com/) - or another IDE
- [rclone](https://rclone.org/)
- Cloudflare Pages account
- Supabase account
- Backblaze account

### Seeding the Content

Create the database content and pull the epubs

```sh
node scripts/scrape.js
```

Add the required tables in Supabase using `./sql`

Project → SQL Editor → paste and run → Save (optional)

### Deployment


1. Update Supabase's site and redirect URLs to either the Cloudflare Pages worker endpoint or to a custom domain.

Supabase → Authentication → URL Configuration

- Site URL → https://canenquill.com
- Redirect URL → https://canenquill.com/reset-password.html

2. Update `supabase.js` with Supabase endpoint and publishable key. **Do NOT use the private key.**

3. Use Cloudflare Pages drag and drop or select the folder with the project to upload all HTML, JS, and the entire epub folder. Expect that some books over 25MB will not be able to be uploaded.

## Upcoming

- [ ] switch to Github auto-deploy
- [ ] geofencing
- [ ] integrate with Backblaze B2
- [ ] paid tier support - DRM content

## Support

[![Buy Me a Coffee][buy-me-a-coffee]][buy-me-a-coffee-url]

<!-- Images and Links -->
[cloudflare-pages]: https://img.shields.io/badge/Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white
[cloudflare-pages-url]: https://pages.cloudflare.com
[supabase]: https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white
[supabase-url]: https://supabase.com
[brave-leo]: https://img.shields.io/badge/Brave%20Leo%20AI-FB542B?style=for-the-badge&logo=brave&logoColor=white
[brave-leo-url]: https://brave.com/leo
[backblaze-b2]: https://img.shields.io/badge/Backblaze%20B2-E21E29?style=for-the-badge&logo=backblaze&logoColor=white
[backblaze-b2-url]: https://www.backblaze.com/cloud-storage
[buy-me-a-coffee]: https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black
[buy-me-a-coffee-url]: https://buymeacoffee.com/britslampe
