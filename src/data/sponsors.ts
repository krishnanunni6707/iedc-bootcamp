/**
 * PLACEHOLDER sponsor configuration.
 * Set `logo` to a file under `/public/assets/sponsors/` to show an official logo;
 * otherwise an illustrated royal crest placeholder is shown.
 */
export type Sponsor = {
  name: string;
  tier: string;
  tagline?: string;
  logo?: string;
  url?: string;
};

export const titleSponsor: Sponsor = {
  name: "Title Sponsor Name",
  tier: "Title Sponsor",
  tagline: "Headline patron of IEDC Bootcamp · Sponsor details will be updated soon.",
  logo: "",
  url: "",
};

export const otherSponsors: Sponsor[] = [
  { name: "Sponsor Partner 01", tier: "Associate Sponsor", logo: "", url: "" },
  { name: "Sponsor Partner 02", tier: "Technology Partner", logo: "", url: "" },
  { name: "Sponsor Partner 03", tier: "Innovation Partner", logo: "", url: "" },
  { name: "Sponsor Partner 04", tier: "Ecosystem Partner", logo: "", url: "" },
  { name: "Sponsor Partner 05", tier: "Community Partner", logo: "", url: "" },
  { name: "Sponsor Partner 06", tier: "Merchandise Partner", logo: "", url: "" },
];
