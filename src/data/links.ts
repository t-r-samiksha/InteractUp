export const wa = (text: string) => `https://wa.me/918383848516?text=${encodeURIComponent(text)}`
export const phone = '+91 83838 48516'
export const community = 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0'
/** The free membership form. The team adds people to the group from it. */
export const membership = 'https://forms.gle/Kcynny11f4LNqkob7'
export const internship = 'https://forms.gle/cqFs5N8Z9RLqDD587'
export const linkedin = 'https://www.linkedin.com/company/interactup/'
export const instagram = 'https://www.instagram.com/interactup/'
export const volunteer = wa('I want to volunteer for the NGO, please let me know if there is any space and also let me know Round 1 of selection process.')
// The one-file build carries its media inside the page (see scripts/inline.mjs); normally these are plain URLs.
const packed = (globalThis as { __media?: Record<string, string> }).__media
export const media = (p: string) => packed?.[p] ?? `${import.meta.env.BASE_URL}media/${p}`
