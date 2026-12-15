# Footer configuration

Set the official profile URLs in the server environment before building:

- NEXT_PUBLIC_SOCIAL_FACEBOOK_URL
- NEXT_PUBLIC_SOCIAL_TIKTOK_URL
- NEXT_PUBLIC_SOCIAL_YOUTUBE_URL
- NEXT_PUBLIC_SOCIAL_GITHUB_URL

Only HTTPS URLs are accepted. Facebook and TikTok default to the official profiles supplied by the owner. Environment variables can override them; explicitly empty settings disable the respective link. YouTube and GitHub remain unlinked until its official URL is provided. Rebuild after changing settings.

Contact content is maintained in messages/*.json (Home.footer and Profiles.contact). The original address is intentionally preserved. Privacy and terms pages are available at /privacy-policy and /terms-of-service, with Thai equivalents under /th. Their text describes current website behavior; review it when operational practices change.
