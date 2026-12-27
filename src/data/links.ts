export const wa = (text: string) => `https://wa.me/918383848516?text=${encodeURIComponent(text)}`
export const phone = '+91 83838 48516'
export const community = 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0'
export const linkedin = 'https://www.linkedin.com/company/interactup/'
export const instagram = 'https://www.instagram.com/interactup/'
export const official = 'https://interactup.in'
export const volunteer = wa('I want to volunteer for the NGO, please let me know if there is any space and also let me know Round 1 of selection process.')
// The one-file build carries its media inside the page (see scripts/inline.mjs); normally these are plain URLs.
const packed = (globalThis as { __media?: Record<string, string> }).__media
export const media = (p: string) => packed?.[p] ?? `${import.meta.env.BASE_URL}media/${p}`
