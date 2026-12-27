/** The five events of the night; the activity count on the site follows this list. */
export const experiences = [
  {
    title: "Icebreakers & Team Challenges",
    description: "Meet your batch through quick games, then take on challenges as a team.",
    icon: "Users",
  },
  {
    title: "Interactive Talk Sessions",
    description: "Inspiring conversations about innovation and entrepreneurship, not lectures.",
    icon: "Mic2",
  },
  {
    title: "Innovation & Idea Pitching",
    description: "Shape an idea with your team and pitch it to the room.",
    icon: "Lightbulb",
  },
  {
    title: "Musical Night",
    description: "Music and laughter that carry on well into the night.",
    icon: "Music",
  },
  {
    title: "Campfire",
    description: "Gather around a lively campfire and bond under the stars.",
    icon: "Flame",
  },
] as const;

export const about = {
  heading: "More Than a Camp, an Experience to Remember",
  eyebrow: "About the Bootcamp",
  intro:
    "This is where new friendships are formed, ideas come alive, and your college journey gets a whole new beginning!",
  story: [
    "The IEDC Bootcamp at Adi Shankara Institute of Engineering & Technology is an immersive overnight experience designed exclusively for first-year students of ASIET. It brings together curious minds, creative thinkers and aspiring innovators for a night of exploration, collaboration and discovery.",
    "Step beyond the classroom, connect with like-minded people, explore the world of innovation and entrepreneurship, and experience learning in an entirely different way.",
    "From exciting challenges and inspiring interactions to creative showcases and unforgettable moments, the experience continues well into the night with a lively campfire, music, laughter and bonding under the stars.",
  ],
  stats: [
    { value: "1", label: "Day" },
    { value: String(experiences.length), label: "Activities" },
  ],
};
