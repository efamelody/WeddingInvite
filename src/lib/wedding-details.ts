export type WeddingScheduleItem = {
  time: string
  name: string
}

export const wedding = {
  bride: 'Aisyah',
  groom: 'Hakim',
  event: new Date(new Date().getFullYear() + 1, 5, 20, 11),
  timeLabel: '11:00 AM',
  timezoneLabel: 'Malaysia time',
  venue: {
    name: 'Dewan Seri Melati',
    address: 'Kuala Lumpur, Malaysia',
    note: 'Sample venue — the exact address and map pin will be confirmed soon.',
    mapQuery: 'Kuala Lumpur',
    mapEmbedUrl: 'https://www.google.com/maps?q=Kuala%20Lumpur&output=embed',
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kuala+Lumpur',
    wazeUrl: 'https://www.waze.com/ul?q=Kuala%20Lumpur',
  },
  schedule: [
    { time: '11:00 AM', name: 'Jamuan Makan' },
    { time: '12:30 PM', name: 'Ketibaan Pengantin' },
    { time: '1:00 PM', name: 'Sesi Bergambar' },
  ] satisfies WeddingScheduleItem[],
  gifts: ['Air fryer', 'Cotton bedsheets', 'Coffee machine'],
  hallCta: 'Join us virtually',
} as const
