// Centralized Business NAP & Operational Delivery Policy Source of Truth
// Mirrors actual checkout & backend deliveryService.js settings (never invent policies).

export const BUSINESS_NAP = {
  name: 'Spring Blossoms Florist',
  shortName: 'SBFlorist',
  tagline: 'A Reason to Express',
  foundingDate: '2006-07',
  website: 'https://sbflorist.in',
  streetAddress:
    'Pillar Number 32, Najam Centre, A/B, Door No. 12-2, 786, Rethi Bowli Road, Mehdipatnam',
  city: 'Hyderabad',
  state: 'Telangana',
  postalCode: '500006',
  country: 'IN',
  fullAddress:
    'Pillar Number 32, Najam Centre, A/B, Door No. 12-2, 786, Rethi Bowli Road, Mehdipatnam, Hyderabad, Telangana 500006',
  phoneDisplay: '+91 99496 83222',
  phoneE164: '+919949683222',
  whatsappDigits: '919949683222',
  email: 'contact@sbflorist.in',
  hoursDisplay: 'Monday – Sunday, 8:00 AM – 11:00 PM IST',
  opens: '08:00',
  closes: '23:00',
  geo: {
    latitude: 17.395077,
    longitude: 78.433996,
  },
  googleMapsUrl: 'https://www.google.com/maps?cid=8660521669298042697',
  instagramUrl: 'https://www.instagram.com/sbf_india/',
  facebookUrl: 'https://www.facebook.com/share/1FLus6zoDB/',
  pinterestUrl: 'https://pin.it/1fXdA2YN4',
} as const;

export const DELIVERY_POLICY = {
  serviceAreaLabel: 'Hyderabad and Secunderabad, Telangana',
  serviceCities: ['Hyderabad', 'Secunderabad'] as const,
  serviceablePincodesCount: 94,
  sameDayCutoffTime: '6:00 PM IST',
  sameDayCutoffHour: 18,
  midnightCutoffTime: '8:00 PM IST',
  midnightCutoffHour: 20,
  standardWindow: '9:00 AM – 9:00 PM IST',
  midnightWindow: '10:00 PM – 12:00 AM IST',
  fixedTimeSlots: [
    { id: 'morning', label: 'Morning', time: '9:00 AM – 12:00 PM IST', cutoff: '9:00 AM IST', feeInr: 150 },
    { id: 'afternoon', label: 'Afternoon', time: '1:00 PM – 4:00 PM IST', cutoff: '1:00 PM IST', feeInr: 150 },
    { id: 'evening', label: 'Evening', time: '5:00 PM – 8:00 PM IST', cutoff: '5:00 PM IST', feeInr: 150 },
  ] as const,
  charges: {
    standardAndFixedInr: 150,
    midnightInr: 300,
    firstOrderFree: true,
  },
  freeDeliverySummary: 'Free delivery on your 1st order for all customers',
  standardDeliverySummary:
    'Same-day standard delivery (9:00 AM – 9:00 PM IST) for orders placed before 6:00 PM IST — ₹150 (free on your 1st order)',
  midnightDeliverySummary:
    'Midnight Express delivery (10:00 PM – 12:00 AM IST) for orders placed before 8:00 PM IST — ₹300 (free on your 1st order)',
} as const;

export function normalizeStudioAddress(rawAddress?: string): string {
  if (!rawAddress || !rawAddress.trim()) return BUSINESS_NAP.fullAddress;
  return rawAddress.replace(
    /(Mehdipatnam,\s*Hyderabad(?:,\s*Telangana)?\s*)500028/gi,
    `$1${BUSINESS_NAP.postalCode}`
  );
}
