export interface SocialLink {
  label: string;
  href: string | null;
}

/**
 * Central studio configuration for contact and social channels.
 * Replace placeholder values with official DAZAI Studios details when ready.
 */
export const STUDIO_CONFIG = {
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "dazaistudios23@gmail.com",
  socials: [
    { label: "Instagram", href: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM ?? null },
    { label: "X / Twitter", href: process.env.NEXT_PUBLIC_SOCIAL_X ?? null },
    { label: "LinkedIn", href: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN ?? null },
  ] satisfies readonly SocialLink[],
} as const;
