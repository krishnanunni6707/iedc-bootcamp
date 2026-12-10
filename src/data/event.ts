/**
 * Central event configuration.
 * Everything here is PLACEHOLDER content — replace with the final details.
 */
export const eventInfo = {
  name: "IEDC BOOTCAMP",
  organiser: "IEDC ASIET",
  institution: "Adi Shankara Institute of Engineering and Technology",
  tagline: ["Learn", "Build", "Innovate"],
  intro:
    "A royal gathering of curious minds — days of hands-on building, mentorship and bold ideas, hosted by the Innovation and Entrepreneurship Development Centre at ASIET.",
  dateLabel: "Dates to be announced",
  dateShort: "TBA · 2027",
  venueLabel: "ASIET Campus, Kalady",
  logo: {
    src: "/assets/logos/IEDC BLACK@3x.png",
    lightSrc: "/assets/logos/IEDC white.png",
    alt: "IEDC ASIET logo",
  },
} as const;

export const registration = {
  /** "open" | "soon" | "closed" — drives the status badge */
  status: "soon" as "open" | "soon" | "closed",
  statusNote: "Registrations open soon. Seats are limited.",
  /**
   * Registration form link (Google Form, Makemypass, …). The "Register Now" buttons open it
   * in a new tab. Leave empty until the link is ready — the button shows as "coming soon".
   */
  externalUrl: "",
  fee: "Fee details to be announced",
  perks: [
    "Certificate of participation",
    "Mentorship from industry experts",
    "Goodies & swags for winners",
    "Access to the IEDC startup network",
  ],
};

export const venue = {
  name: "ASIET Campus",
  address: "Address placeholder — ASIET Campus, Kalady, Kerala",
  description:
    "Campus description placeholder — modern labs, open courtyards and collaborative spaces that make the perfect court for a bootcamp. Replace this text with the final venue description.",
  /** Google Maps embed URL (Share → Embed a map → copy the src). Empty shows an illustrated placeholder. */
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4658.23543921143!2d76.430458!3d10.178164!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0807bfa8906d61%3A0x11ad08dbd85357dc!2sAdi%20Shankara%20Institute%20of%20Engineering%20and%20Technology!5e1!3m2!1sen!2sin!4v1796735442495!5m2!1sen!2sin",
  directionsUrl: "https://www.google.com/maps/search/?api=1&query=Adi+Shankara+Institute+of+Engineering+and+Technology",
};

export const contact = {
  email: "iedc@example.com",
  phone: "+91 00000 00000",
  socials: [
    { label: "Instagram", href: "https://instagram.com/", handle: "@iedc_asiet" },
    { label: "LinkedIn", href: "https://linkedin.com/", handle: "IEDC ASIET" },
    { label: "YouTube", href: "https://youtube.com/", handle: "IEDC ASIET" },
    { label: "X", href: "https://x.com/", handle: "@iedc_asiet" },
  ],
} as const;
