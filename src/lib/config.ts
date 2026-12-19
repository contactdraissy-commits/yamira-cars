// Numéro WhatsApp de l'agence (format international, sans + ni espaces)
export const WHATSAPP_NUMBER = '212606009836'
export const PHONE_DISPLAY = '06 06 00 98 36'
export const INSTAGRAM_URL = 'https://www.instagram.com/yamiracar_/'
export const MAPS_URL = 'https://maps.app.goo.gl/2qi7Y99cqPv1Cvqe6'
export const LOCATIONS = ['Agence Casablanca', 'Aéroport Mohammed V', 'Rabat', 'Marrakech', 'Livraison à domicile']

export const waLink = (text: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
