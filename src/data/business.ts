export const BUSINESS = {
  name: "Fit Wit Weir",
  coach: "Andre Weir",
  location: "Kingston, Jamaica",
  whatsappNumber: "18765129755",
  whatsappDisplay: "+1 (876) 512-9755",
  email: "fitwitweir321@gmail.com",
  instagramHandle: "@fit._wit_.weir",
  instagramUrl: "https://instagram.com/fit._wit_.weir",
} as const;

export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${BUSINESS.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function mailtoLink(subject?: string): string {
  const base = `mailto:${BUSINESS.email}`;
  return subject ? `${base}?subject=${encodeURIComponent(subject)}` : base;
}
