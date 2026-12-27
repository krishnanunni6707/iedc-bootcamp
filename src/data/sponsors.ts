/**
 * The Sponsors section appears once there is a title sponsor or a partner here.
 * Set `logo` to a file under `/public/assets/sponsors/` to show it; otherwise a royal crest stands in.
 */
export type Sponsor = {
  name: string;
  tier: string;
  tagline?: string;
  logo?: string;
  url?: string;
};

export const titleSponsor: Sponsor | null = null as Sponsor | null;

export const otherSponsors: Sponsor[] = [];
