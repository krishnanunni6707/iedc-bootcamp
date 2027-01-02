/**
 * Central event configuration.
 */
export const eventInfo = {
  name: "IEDC BOOTCAMP",
  organiser: "IEDC ASIET",
  institution: "Adi Shankara Institute of Engineering and Technology",
  tagline: ["Learn", "Build", "Innovate"],
  dateLabel: "23 January 2027",
  /** Countdown target: participant entry opens (India time) */
  startsAt: "2027-01-23T17:00:00+05:30",
  audience: "Exclusively for first-year students of ASIET",
  venueLabel: "ASIET Campus, Kalady",
  logo: {
    src: "/assets/logos/iedc-black-256.webp",
    lightSrc: "/assets/logos/iedc-white-256.webp",
    alt: "IEDC ASIET logo",
  },
} as const;

export const registration = {
  /** "open" | "soon" | "closed" — drives the status badge */
  status: "open" as "open" | "soon" | "closed",
  fee: "₹499",
  idNote: "Keep your valid college ID in hand.",
  statusNote: "Seats are limited.",
  /**
   * Registration form link (Google Form, Makemypass, …). The "Register Now" buttons open it
   * in a new tab. Leave empty until the link is ready — the button shows as "coming soon".
   */
  externalUrl: "https://iedc.adishankara.ac.in/events/iedc-bootcamp-2027/register",
  perks: [
    "Certificate of participation",
    "Mentorship from industry experts",
    "Goodies & swags for winners",
    "Access to the IEDC startup network",
  ],
};

export const venue = {
  name: "ASIET Campus",
  address: "ASIET Campus, Kalady, Kerala",
  description:
    "Modern labs, open courtyards and collaborative spaces make our campus the perfect court for a bootcamp.",
  /** Google Maps embed URL (Share → Embed a map → copy the src). Empty shows an illustrated placeholder. */
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4658.23543921143!2d76.430458!3d10.178164!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0807bfa8906d61%3A0x11ad08dbd85357dc!2sAdi%20Shankara%20Institute%20of%20Engineering%20and%20Technology!5e1!3m2!1sen!2sin!4v1796735442495!5m2!1sen!2sin",
  directionsUrl: "https://www.google.com/maps/search/?api=1&query=Adi+Shankara+Institute+of+Engineering+and+Technology",
};

export const contact = {
  email: "iedc@adishankara.ac.in",
  website: "https://iedc.adishankara.ac.in",
  coordinators: [
    {
      role: "Student Coordinators",
      people: [
        { name: "Harikrishnan S S", phone: "8281368132" },
        { name: "Gayathri J K", phone: "8714910222" },
      ],
    },
    {
      role: "Faculty Coordinators",
      people: [
        { name: "Dr. Eldhose K.K", phone: "9847664564" },
        { name: "Sneha Prakash", phone: "8714910222" },
      ],
    },
  ],
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/asiet_iedc", handle: "@asiet_iedc" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/iedc-asiet/home/", handle: "IEDC ASIET" },
  ],
} as const;
