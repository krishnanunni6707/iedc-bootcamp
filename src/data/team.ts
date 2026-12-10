import type { Person } from "./speakers";

/** PLACEHOLDER organising team. */
export const team: { group: string; members: Person[] }[] = [
  {
    group: "Faculty Coordinators",
    members: [
      { name: "Faculty Name", designation: "Nodal Officer, IEDC" },
      { name: "Faculty Name", designation: "Faculty Coordinator" },
    ],
  },
  {
    group: "IEDC Coordinators",
    members: [
      { name: "Coordinator Name", designation: "CEO, IEDC ASIET" },
      { name: "Coordinator Name", designation: "CTO, IEDC ASIET" },
      { name: "Coordinator Name", designation: "COO, IEDC ASIET" },
    ],
  },
  {
    group: "Student Coordinators",
    members: [
      { name: "Student Name", designation: "Event Lead" },
      { name: "Student Name", designation: "Design Lead" },
      { name: "Student Name", designation: "Outreach Lead" },
      { name: "Student Name", designation: "Tech Lead" },
    ],
  },
];
