import { eventInfo, registration } from "./event";

export const faqs = [
  { q: "Who can participate?", a: "The bootcamp is exclusively for first-year students of ASIET." },
  { q: "What is the registration fee?", a: `The registration fee is ${registration.fee}.` },
  { q: "Will participants receive certificates?", a: "Yes — participants who complete the bootcamp will receive a certificate of participation." },
  { q: "What is the schedule?", a: `It is a one-day event on ${eventInfo.dateLabel}. Entry opens at 5:00 PM and it runs overnight until 7:00 AM. The timings are listed in the Schedule section above.` },
  { q: "Can students from other colleges participate?", a: "No. This bootcamp is only for first-year students of ASIET." },
  { q: "What should participants bring?", a: `${registration.idNote} Bring a notebook and plenty of ideas too.` },
];
