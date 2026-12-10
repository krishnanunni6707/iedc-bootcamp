/** Multi-day schedule, pinned cleanly at well-spaced coordinates around the antique world map. */
export type ScheduleItem = {
  time: string;
  title: string;
  description: string;
  region: string;
  coords: [number, number];
};

export type ScheduleDay = { day: string; date: string; items: ScheduleItem[] };

export const schedule: ScheduleDay[] = [
  {
    day: "Day 1",
    date: "Date TBA",
    items: [
      {
        time: "09:00 AM",
        title: "Royal Welcome & Registration",
        description: "Collect your kit, meet your cohort and settle into the court.",
        region: "01 · Welcome",
        coords: [12, 77],
      },
      {
        time: "10:00 AM",
        title: "Inaugural Ceremony",
        description: "Opening address and the story behind IEDC Bootcamp.",
        region: "02 · Inaugural",
        coords: [42, 42],
      },
      {
        time: "11:30 AM",
        title: "Keynote: The Builder's Mindset",
        description: "An expert session on turning curiosity into creation.",
        region: "03 · Keynote",
        coords: [-18, 125],
      },
      {
        time: "02:00 PM",
        title: "Workshop: Design Thinking",
        description: "Hands-on ideation to find problems worth solving.",
        region: "04 · Design Lab",
        coords: [52, 8],
      },
      {
        time: "04:30 PM",
        title: "Team Formation",
        description: "Form teams across tracks and pick your challenge.",
        region: "05 · Guilds",
        coords: [-26, 28],
      },
    ],
  },
  {
    day: "Day 2",
    date: "Date TBA",
    items: [
      {
        time: "09:30 AM",
        title: "Track Sessions",
        description: "Parallel deep-dives into AI, ML, product and entrepreneurship.",
        region: "06 · Tracks",
        coords: [36, 139],
      },
      {
        time: "12:00 PM",
        title: "Mentor Office Hours",
        description: "One-on-one guidance for every team.",
        region: "07 · Mentors",
        coords: [44, -74],
      },
      {
        time: "02:00 PM",
        title: "Build Sprint",
        description: "Prototype your idea with support from mentors.",
        region: "08 · Sprint",
        coords: [-12, -52],
      },
      {
        time: "06:00 PM",
        title: "Cultural Evening",
        description: "Music, games and a celebration of makers.",
        region: "09 · Gala",
        coords: [22, -104],
      },
    ],
  },
  {
    day: "Day 3",
    date: "Date TBA",
    items: [
      {
        time: "09:30 AM",
        title: "Pitch Clinic",
        description: "Craft a story investors and judges remember.",
        region: "10 · Pitch Prep",
        coords: [54, -128],
      },
      {
        time: "11:30 AM",
        title: "Final Pitches",
        description: "Teams present their prototypes to the jury.",
        region: "11 · Finals",
        coords: [-36, 174],
      },
      {
        time: "03:00 PM",
        title: "Valedictory & Awards",
        description: "Certificates, prizes and the road ahead.",
        region: "12 · Awards",
        coords: [26, 108],
      },
    ],
  },
];
