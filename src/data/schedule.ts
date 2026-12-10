/** Multi-day schedule, shown as one continuous timeline (no day labels). PLACEHOLDER data. */
export type ScheduleItem = { time: string; title: string; description: string };
export type ScheduleDay = { day: string; date: string; items: ScheduleItem[] };

export const schedule: ScheduleDay[] = [
  {
    day: "Day 1",
    date: "Date TBA",
    items: [
      { time: "09:00 AM", title: "Royal Welcome & Registration", description: "Collect your kit, meet your cohort and settle into the court." },
      { time: "10:00 AM", title: "Inaugural Ceremony", description: "Opening address and the story behind IEDC Bootcamp." },
      { time: "11:30 AM", title: "Keynote: The Builder's Mindset", description: "An expert session on turning curiosity into creation." },
      { time: "02:00 PM", title: "Workshop: Design Thinking", description: "Hands-on ideation to find problems worth solving." },
      { time: "04:30 PM", title: "Team Formation", description: "Form teams across tracks and pick your challenge." },
    ],
  },
  {
    day: "Day 2",
    date: "Date TBA",
    items: [
      { time: "09:30 AM", title: "Track Sessions", description: "Parallel deep-dives into AI, ML, product and entrepreneurship." },
      { time: "12:00 PM", title: "Mentor Office Hours", description: "One-on-one guidance for every team." },
      { time: "02:00 PM", title: "Build Sprint", description: "Prototype your idea with support from mentors." },
      { time: "06:00 PM", title: "Cultural Evening", description: "Music, games and a celebration of makers." },
    ],
  },
  {
    day: "Day 3",
    date: "Date TBA",
    items: [
      { time: "09:30 AM", title: "Pitch Clinic", description: "Craft a story investors and judges remember." },
      { time: "11:30 AM", title: "Final Pitches", description: "Teams present their prototypes to the jury." },
      { time: "03:00 PM", title: "Valedictory & Awards", description: "Certificates, prizes and the road ahead." },
    ],
  },
];
