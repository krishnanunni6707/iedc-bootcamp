/** PLACEHOLDER speakers. Set `image` to a file under /public/assets/speakers to show a photo. */
export type Person = {
  name: string;
  designation: string;
  organization?: string;
  bio?: string;
  image?: string;
  link?: string;
};

export const speakers: Person[] = [
  { name: "Speaker Name", designation: "Founder & CEO", organization: "Startup Placeholder", bio: "Serial entrepreneur and mentor to early-stage founders. Bio to be updated.", link: "https://linkedin.com/" },
  { name: "Speaker Name", designation: "AI Research Engineer", organization: "Tech Company Placeholder", bio: "Works on applied machine learning systems at scale. Bio to be updated.", link: "https://linkedin.com/" },
  { name: "Speaker Name", designation: "Product Lead", organization: "Product Studio Placeholder", bio: "Has shipped products used by millions. Bio to be updated." },
  { name: "Mentor Name", designation: "Startup Mentor", organization: "Incubator Placeholder", bio: "Guides student ventures from idea to incubation. Bio to be updated." },
];
