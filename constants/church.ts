export const CHURCH = {
  name: 'Victory Tabernacle City Church',
  tagline: 'A Place of Restoration & Transformation',
  bishop: 'T.E.C Manhanga',
  vision: 'To impact the nations through the restoration of the family, the empowerment of the youth, and the establishment of kingdom principles.',
  mission: 'To win the lost, disciple the saved, and send the equipped.',
  heroImage: require('../assets/images/banner.png'),
  
  isLive: true,
  liveStreamUrl: 'https://youtube.com/live',
  
  serviceTimes: [
    { day: 'Sunday', time: '10:00 AM - 12:30 PM', name: 'Main Service' },
    { day: 'Wednesday', time: '7:00 PM - 8:30 PM', name: 'Midweek Service' },
  ],
  
  location: {
    address: 'Victoria Tabernacle City Church',
    city: 'Harare',
    country: 'Zimbabwe',
    coordinates: { lat: -17.8252, lng: 31.0335 },
    googleMapsUrl: 'https://maps.google.com/?q=Victoria+Tabernacle+City+Church+Harare',
  },
  
  contact: {
    phone: '+263 000 000 000',
    email: 'info@victorytabernacle.org',
  },
  
  social: {
    youtube: 'https://youtube.com/@victorytabernacle',
    x: 'https://x.com/victorytabernacle',
    instagram: 'https://instagram.com/victorytabernacle',
    facebook: 'https://facebook.com/victorytabernacle',
    website: 'https://victorytabernacle.org',
  },
  
  roles: {
    admin: 'admin',
    pastor: 'pastor',
    leader: 'leader',
    member: 'member',
  },
};

export const ROLE_PERMISSIONS = {
  admin: [
    'manage_users',
    'manage_content',
    'view_finances',
    'manage_groups',
    'post_announcements',
    'manage_sermons',
    'live_stream',
    'manage_events',
  ],
  pastor: [
    'post_announcements',
    'manage_sermons',
    'live_stream',
    'view_members',
    'manage_groups',
  ],
  leader: [
    'manage_groups',
    'view_members',
    'post_testimonies',
  ],
  member: [
    'view_groups',
    'post_testimonies',
    'prayer_requests',
    'view_sermons',
    'view_announcements',
  ],
};

export type UserRole = 'admin' | 'pastor' | 'leader' | 'member';
