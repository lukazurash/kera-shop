// Store-wide settings. Every value marked PLACEHOLDER must be replaced before launch.
export const site = {
  name: "Kera",
  tagline: "Furniture and home goods, delivered across Georgia",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  currency: "GEL",
  contact: {
    email: "hello@kera.example", // PLACEHOLDER
    phone: null as string | null, // PLACEHOLDER: add the real number, e.g. "+995 5XX XX XX XX"
    district: "Vake, Tbilisi", // PLACEHOLDER
  },
  // PLACEHOLDER: replace with the store's own profile pages.
  social: {
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
  },
  // PLACEHOLDER demo delivery rules, in GEL.
  delivery: {
    tbilisi: 10,
    regions: 15,
    freeFrom: 300,
  },
} as const;
