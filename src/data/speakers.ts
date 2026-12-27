/** The Speakers section appears once this list has entries. Set `image` to a file under /public/assets/speakers to show a photo. */
export type Person = {
  name: string;
  designation: string;
  organization?: string;
  bio?: string;
  image?: string;
  link?: string;
};

export const speakers: Person[] = [];
