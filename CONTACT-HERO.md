# Contact office hero

Updated only the Contact hero. The existing six Contact paths, project requirements, closing CTA, Navbar, Footer and chat remain in place.

- Component: `src/components/contact-office-hero.tsx`
- Scoped styles: `src/components/contact-office-hero.css`
- Image: `public/images/contact-office-hero-v1.png`
- Localized hero copy: `ContactHero` in the five active message catalogs.
- Six scene cards reuse the existing translated Contact titles, email configuration, topic IDs and email template. Meeting links request a discussion by email; no calendar availability is implied.
- Existing response/discussion/prototype information is reused without new metrics.
- Tablet/mobile place the photo after the copy and use a normal grid of links, avoiding tiny text and face overlays.
- Hover effects stop under reduced-motion preferences. No new animation or dependencies.

## Image generation

Created using the built-in image generation tool, identity-preserve mode. The Company hero was the facial identity reference; the supplied Contact screenshot was the composition reference. The generated scene is illustrative, not a photograph documenting an actual office or staff role. The source Company asset was preserved.

Final prompt:

> Use case: identity-preserve / website hero background. Image 1 is the facial identity reference: preserve this woman's face, distinctive features, hairstyle, white shirt, natural friendly smile. Image 2 is the composition and office mood reference, NOT the facial identity. Produce a premium photorealistic wide 16:9 Native AI contact hero BACKGROUND ONLY. Recreate the office and seated woman at laptop composition from Image 2, replacing her with the exact woman from Image 1. Woman seated at a dark desk on right at x72%, smiling naturally toward camera, hands naturally on laptop. Deep black and forest-green modern technology office, glass windows and plants. Native AI physical circular striped N sign and exact NATIVE AI lettering on wall upper right behind woman, restrained green illumination. Fine sparse lime light trails around desk, subtle and professional. Left 43% clean dark almost-black #050B08 negative space for HTML copy. Keep woman's entire head visible, laptop and desk visible. IMPORTANT omit ALL website UI: no navbar, no headline, no buttons, no statistics, no floating cards, no labels, no UI icons. Those will be actual accessible HTML overlays. Only text allowed is physical NATIVE AI wall signage. Preserve facial identity from first image faithfully, realistic skin and hands, neutral white shirt. No watermark, no excessive bloom. High resolution landscape.
