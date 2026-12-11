import type { City, TimezoneDefinition } from '../types';
import { INDIA_DISTRICTS } from './indiaDistricts';

export const TIMEZONES: TimezoneDefinition[] = [
  {
    id: 'imt',
    code: 'IMT',
    label: 'IMT · Indian Mean / Standard Time',
    offset: 'UTC+05:30',
    iana: 'Asia/Kolkata',
    regionLabel: 'All Indian States & Union Territories',
    aliases: ['imt', 'ist', 'india', 'indian', 'kolkata', 'mumbai', 'delhi', 'utc+5:30', 'utc+05:30', 'gmt+5:30', '+05:30', 'asia/kolkata'],
    defaultCityId: 'in-mumbai',
  },
  {
    id: 'gmt',
    code: 'GMT',
    label: 'GMT / UTC · Greenwich Mean Time',
    offset: 'UTC+00:00',
    iana: 'Europe/London',
    regionLabel: 'UK, Ireland, Portugal & Iceland',
    aliases: ['gmt', 'utc', 'bst', 'london', 'uk', 'england', 'scotland', 'ireland', 'utc+0', 'utc+00:00', 'europe/london'],
    defaultCityId: 'gb-london',
  },
  {
    id: 'est',
    code: 'EST',
    label: 'EST · Eastern Standard Time',
    offset: 'UTC-05:00',
    iana: 'America/New_York',
    regionLabel: 'US East Coast & Eastern Canada',
    aliases: ['est', 'edt', 'eastern', 'new york', 'boston', 'miami', 'toronto', 'utc-5', 'utc-05:00', 'america/new_york'],
    defaultCityId: 'us-new-york',
  },
  {
    id: 'cst',
    code: 'CST',
    label: 'CST · Central Standard Time',
    offset: 'UTC-06:00',
    iana: 'America/Chicago',
    regionLabel: 'US Central States & Mexico',
    aliases: ['cst', 'cdt', 'central', 'chicago', 'texas', 'houston', 'dallas', 'austin', 'utc-6', 'utc-06:00', 'america/chicago'],
    defaultCityId: 'us-chicago',
  },
  {
    id: 'pst',
    code: 'PST',
    label: 'PST · Pacific Standard Time',
    offset: 'UTC-08:00',
    iana: 'America/Los_Angeles',
    regionLabel: 'US West Coast & British Columbia',
    aliases: ['pst', 'pdt', 'pacific', 'california', 'los angeles', 'san francisco', 'seattle', 'vancouver', 'utc-8', 'utc-08:00', 'america/los_angeles'],
    defaultCityId: 'us-los-angeles',
  },
  {
    id: 'cet',
    code: 'CET',
    label: 'CET · Central European Time',
    offset: 'UTC+01:00',
    iana: 'Europe/Paris',
    regionLabel: 'Western & Central Europe',
    aliases: ['cet', 'cest', 'europe', 'paris', 'berlin', 'munich', 'rome', 'madrid', 'barcelona', 'amsterdam', 'zurich', 'utc+1', 'utc+01:00', 'europe/paris'],
    defaultCityId: 'fr-paris',
  },
  {
    id: 'gst',
    code: 'GST',
    label: 'GST · Gulf Standard Time',
    offset: 'UTC+04:00',
    iana: 'Asia/Dubai',
    regionLabel: 'UAE & Gulf States',
    aliases: ['gst', 'dubai', 'abu dhabi', 'uae', 'muscat', 'oman', 'gulf', 'utc+4', 'utc+04:00', 'asia/dubai'],
    defaultCityId: 'ae-dubai',
  },
  {
    id: 'sgt',
    code: 'SGT',
    label: 'SGT · Singapore & East Asia Time',
    offset: 'UTC+08:00',
    iana: 'Asia/Singapore',
    regionLabel: 'Southeast & East Asia',
    aliases: ['sgt', 'singapore', 'malaysia', 'kuala lumpur', 'hong kong', 'taipei', 'perth', 'utc+8', 'utc+08:00', 'asia/singapore'],
    defaultCityId: 'sg-singapore',
  },
  {
    id: 'jst',
    code: 'JST',
    label: 'JST · Japan & Korea Standard Time',
    offset: 'UTC+09:00',
    iana: 'Asia/Tokyo',
    regionLabel: 'Japan & South Korea Prefectures',
    aliases: ['jst', 'kst', 'japan', 'tokyo', 'osaka', 'kyoto', 'seoul', 'korea', 'utc+9', 'utc+09:00', 'asia/tokyo'],
    defaultCityId: 'jp-tokyo',
  },
  {
    id: 'aest',
    code: 'AEST',
    label: 'AEST · Australian Eastern Time',
    offset: 'UTC+10:00',
    iana: 'Australia/Sydney',
    regionLabel: 'Eastern Australian States',
    aliases: ['aest', 'aedt', 'australia', 'sydney', 'melbourne', 'brisbane', 'utc+10', 'utc+10:00', 'australia/sydney'],
    defaultCityId: 'au-sydney',
  },
];

export const DEFAULT_TIMEZONE_ID = 'imt';

function inCity(id: string, name: string, state: string, latitude: number, longitude: number): City {
  return {
    id,
    name,
    state,
    country: 'India',
    country_code: 'IN',
    timezone: 'Asia/Kolkata',
    timezone_code: 'IMT',
    latitude,
    longitude,
  };
}

export const DIRECTORY_CITIES: City[] = [
  // === IMT (India - All 28 States + 6 Union Territories) ===
  inCity('in-visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', 17.6868, 83.2185),
  inCity('in-vijayawada', 'Vijayawada', 'Andhra Pradesh', 16.5062, 80.648),
  inCity('in-tirupati', 'Tirupati', 'Andhra Pradesh', 13.6288, 79.4192),

  inCity('in-itanagar', 'Itanagar', 'Arunachal Pradesh', 27.0844, 93.6053),
  inCity('in-tawang', 'Tawang', 'Arunachal Pradesh', 27.586, 91.8594),

  inCity('in-guwahati', 'Guwahati', 'Assam', 26.1445, 91.7362),
  inCity('in-dibrugarh', 'Dibrugarh', 'Assam', 27.4728, 94.912),

  inCity('in-patna', 'Patna', 'Bihar', 25.5941, 85.1376),
  inCity('in-gaya', 'Gaya', 'Bihar', 24.7914, 85.0002),

  inCity('in-raipur', 'Raipur', 'Chhattisgarh', 21.2514, 81.6296),
  inCity('in-bilaspur', 'Bilaspur', 'Chhattisgarh', 22.0797, 82.1409),

  inCity('in-panaji', 'Panaji', 'Goa', 15.4909, 73.8278),
  inCity('in-margao', 'Margao', 'Goa', 15.2832, 73.9862),

  inCity('in-ahmedabad', 'Ahmedabad', 'Gujarat', 23.0225, 72.5714),
  inCity('in-surat', 'Surat', 'Gujarat', 21.1702, 72.8311),
  inCity('in-vadodara', 'Vadodara', 'Gujarat', 22.3072, 73.1812),

  inCity('in-gurugram', 'Gurugram', 'Haryana', 28.4595, 77.0266),
  inCity('in-faridabad', 'Faridabad', 'Haryana', 28.4089, 77.3178),

  inCity('in-shimla', 'Shimla', 'Himachal Pradesh', 31.1048, 77.1734),
  inCity('in-manali', 'Manali', 'Himachal Pradesh', 32.2432, 77.1892),
  inCity('in-dharamshala', 'Dharamshala', 'Himachal Pradesh', 32.219, 76.3234),

  inCity('in-ranchi', 'Ranchi', 'Jharkhand', 23.3441, 85.3096),
  inCity('in-jamshedpur', 'Jamshedpur', 'Jharkhand', 22.8046, 86.2029),

  inCity('in-bengaluru', 'Bengaluru', 'Karnataka', 12.9716, 77.5946),
  inCity('in-mysuru', 'Mysuru', 'Karnataka', 12.2958, 76.6394),
  inCity('in-mangaluru', 'Mangaluru', 'Karnataka', 12.9141, 74.856),

  inCity('in-thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 8.5241, 76.9366),
  inCity('in-kochi', 'Kochi', 'Kerala', 9.9312, 76.2673),
  inCity('in-kozhikode', 'Kozhikode', 'Kerala', 11.2588, 75.7804),

  inCity('in-bhopal', 'Bhopal', 'Madhya Pradesh', 23.2599, 77.4126),
  inCity('in-indore', 'Indore', 'Madhya Pradesh', 22.7196, 75.8577),
  inCity('in-gwalior', 'Gwalior', 'Madhya Pradesh', 26.2183, 78.1828),

  inCity('in-mumbai', 'Mumbai', 'Maharashtra', 19.076, 72.8777),
  inCity('in-pune', 'Pune', 'Maharashtra', 18.5204, 73.8567),
  inCity('in-nagpur', 'Nagpur', 'Maharashtra', 21.1458, 79.0882),
  inCity('in-nashik', 'Nashik', 'Maharashtra', 19.9975, 73.7898),

  inCity('in-imphal', 'Imphal', 'Manipur', 24.817, 93.9368),
  inCity('in-shillong', 'Shillong', 'Meghalaya', 25.5788, 91.8933),
  inCity('in-aizawl', 'Aizawl', 'Mizoram', 23.7271, 92.7176),

  inCity('in-kohima', 'Kohima', 'Nagaland', 25.6751, 94.1086),
  inCity('in-dimapur', 'Dimapur', 'Nagaland', 25.9091, 93.7266),

  inCity('in-bhubaneswar', 'Bhubaneswar', 'Odisha', 20.2961, 85.8245),
  inCity('in-cuttack', 'Cuttack', 'Odisha', 20.4625, 85.883),

  inCity('in-amritsar', 'Amritsar', 'Punjab', 31.634, 74.8723),
  inCity('in-ludhiana', 'Ludhiana', 'Punjab', 30.901, 75.8573),

  inCity('in-jaipur', 'Jaipur', 'Rajasthan', 26.9124, 75.7873),
  inCity('in-udaipur', 'Udaipur', 'Rajasthan', 24.5854, 73.7125),
  inCity('in-jodhpur', 'Jodhpur', 'Rajasthan', 26.2389, 73.0243),

  inCity('in-gangtok', 'Gangtok', 'Sikkim', 27.3314, 88.6138),

  inCity('in-chennai', 'Chennai', 'Tamil Nadu', 13.0827, 80.2707),
  inCity('in-coimbatore', 'Coimbatore', 'Tamil Nadu', 11.0168, 76.9558),
  inCity('in-madurai', 'Madurai', 'Tamil Nadu', 9.9252, 78.1198),

  inCity('in-hyderabad', 'Hyderabad', 'Telangana', 17.385, 78.4867),
  inCity('in-warangal', 'Warangal', 'Telangana', 17.9689, 79.5941),

  inCity('in-agartala', 'Agartala', 'Tripura', 23.8315, 91.2868),

  inCity('in-lucknow', 'Lucknow', 'Uttar Pradesh', 26.8467, 80.9462),
  inCity('in-varanasi', 'Varanasi', 'Uttar Pradesh', 25.3176, 82.9739),
  inCity('in-agra', 'Agra', 'Uttar Pradesh', 27.1767, 78.0081),

  inCity('in-dehradun', 'Dehradun', 'Uttarakhand', 30.3165, 78.0322),
  inCity('in-nainital', 'Nainital', 'Uttarakhand', 29.3919, 79.4542),

  inCity('in-kolkata', 'Kolkata', 'West Bengal', 22.5726, 88.3639),
  inCity('in-darjeeling', 'Darjeeling', 'West Bengal', 27.041, 88.2663),
  inCity('in-siliguri', 'Siliguri', 'West Bengal', 26.7271, 88.3953),

  inCity('in-new-delhi', 'New Delhi', 'Delhi (NCT)', 28.6139, 77.209),
  inCity('in-srinagar', 'Srinagar', 'Jammu & Kashmir', 34.0837, 74.7973),
  inCity('in-jammu', 'Jammu', 'Jammu & Kashmir', 32.7266, 74.857),
  inCity('in-leh', 'Leh', 'Ladakh', 34.1526, 77.5771),
  inCity('in-chandigarh', 'Chandigarh', 'Chandigarh (UT)', 30.7333, 76.7794),
  inCity('in-puducherry', 'Puducherry', 'Puducherry (UT)', 11.9416, 79.8083),
  inCity('in-port-blair', 'Port Blair', 'Andaman & Nicobar', 11.6234, 92.7265),

  // === GMT (UTC+00:00) ===
  { id: 'gb-london', name: 'London', state: 'England', country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London', timezone_code: 'GMT', latitude: 51.5072, longitude: -0.1276 },
  { id: 'gb-manchester', name: 'Manchester', state: 'England', country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London', timezone_code: 'GMT', latitude: 53.4808, longitude: -2.2426 },
  { id: 'gb-edinburgh', name: 'Edinburgh', state: 'Scotland', country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London', timezone_code: 'GMT', latitude: 55.9533, longitude: -3.1883 },
  { id: 'gb-cardiff', name: 'Cardiff', state: 'Wales', country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London', timezone_code: 'GMT', latitude: 51.4816, longitude: -3.1791 },
  { id: 'gb-belfast', name: 'Belfast', state: 'Northern Ireland', country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London', timezone_code: 'GMT', latitude: 54.5973, longitude: -5.9301 },
  { id: 'ie-dublin', name: 'Dublin', state: 'Leinster', country: 'Ireland', country_code: 'IE', timezone: 'Europe/Dublin', timezone_code: 'GMT', latitude: 53.3498, longitude: -6.2603 },
  { id: 'pt-lisbon', name: 'Lisbon', state: 'Lisbon District', country: 'Portugal', country_code: 'PT', timezone: 'Europe/Lisbon', timezone_code: 'GMT', latitude: 38.7223, longitude: -9.1393 },
  { id: 'is-reykjavik', name: 'Reykjavik', state: 'Capital Region', country: 'Iceland', country_code: 'IS', timezone: 'Atlantic/Reykjavik', timezone_code: 'GMT', latitude: 64.1466, longitude: -21.9426 },

  // === EST (UTC-05:00) ===
  { id: 'us-new-york', name: 'New York', state: 'New York', country: 'United States', country_code: 'US', timezone: 'America/New_York', timezone_code: 'EST', latitude: 40.7128, longitude: -74.006 },
  { id: 'us-buffalo', name: 'Buffalo', state: 'New York', country: 'United States', country_code: 'US', timezone: 'America/New_York', timezone_code: 'EST', latitude: 42.8864, longitude: -78.8784 },
  { id: 'us-boston', name: 'Boston', state: 'Massachusetts', country: 'United States', country_code: 'US', timezone: 'America/New_York', timezone_code: 'EST', latitude: 42.3601, longitude: -71.0589 },
  { id: 'us-miami', name: 'Miami', state: 'Florida', country: 'United States', country_code: 'US', timezone: 'America/New_York', timezone_code: 'EST', latitude: 25.7617, longitude: -80.1918 },
  { id: 'us-orlando', name: 'Orlando', state: 'Florida', country: 'United States', country_code: 'US', timezone: 'America/New_York', timezone_code: 'EST', latitude: 28.5383, longitude: -81.3792 },
  { id: 'us-atlanta', name: 'Atlanta', state: 'Georgia', country: 'United States', country_code: 'US', timezone: 'America/New_York', timezone_code: 'EST', latitude: 33.749, longitude: -84.388 },
  { id: 'us-philadelphia', name: 'Philadelphia', state: 'Pennsylvania', country: 'United States', country_code: 'US', timezone: 'America/New_York', timezone_code: 'EST', latitude: 39.9526, longitude: -75.1652 },
  { id: 'ca-toronto', name: 'Toronto', state: 'Ontario', country: 'Canada', country_code: 'CA', timezone: 'America/Toronto', timezone_code: 'EST', latitude: 43.6532, longitude: -79.3832 },

  // === CST (UTC-06:00) ===
  { id: 'us-chicago', name: 'Chicago', state: 'Illinois', country: 'United States', country_code: 'US', timezone: 'America/Chicago', timezone_code: 'CST', latitude: 41.8781, longitude: -87.6298 },
  { id: 'us-houston', name: 'Houston', state: 'Texas', country: 'United States', country_code: 'US', timezone: 'America/Chicago', timezone_code: 'CST', latitude: 29.7604, longitude: -95.3698 },
  { id: 'us-dallas', name: 'Dallas', state: 'Texas', country: 'United States', country_code: 'US', timezone: 'America/Chicago', timezone_code: 'CST', latitude: 32.7767, longitude: -96.797 },
  { id: 'us-austin', name: 'Austin', state: 'Texas', country: 'United States', country_code: 'US', timezone: 'America/Chicago', timezone_code: 'CST', latitude: 30.2672, longitude: -97.7431 },
  { id: 'us-minneapolis', name: 'Minneapolis', state: 'Minnesota', country: 'United States', country_code: 'US', timezone: 'America/Chicago', timezone_code: 'CST', latitude: 44.9778, longitude: -93.265 },
  { id: 'us-new-orleans', name: 'New Orleans', state: 'Louisiana', country: 'United States', country_code: 'US', timezone: 'America/Chicago', timezone_code: 'CST', latitude: 29.9511, longitude: -90.0715 },

  // === PST (UTC-08:00) ===
  { id: 'us-los-angeles', name: 'Los Angeles', state: 'California', country: 'United States', country_code: 'US', timezone: 'America/Los_Angeles', timezone_code: 'PST', latitude: 34.0522, longitude: -118.2437 },
  { id: 'us-san-francisco', name: 'San Francisco', state: 'California', country: 'United States', country_code: 'US', timezone: 'America/Los_Angeles', timezone_code: 'PST', latitude: 37.7749, longitude: -122.4194 },
  { id: 'us-san-diego', name: 'San Diego', state: 'California', country: 'United States', country_code: 'US', timezone: 'America/Los_Angeles', timezone_code: 'PST', latitude: 32.7157, longitude: -117.1611 },
  { id: 'us-seattle', name: 'Seattle', state: 'Washington', country: 'United States', country_code: 'US', timezone: 'America/Los_Angeles', timezone_code: 'PST', latitude: 47.6062, longitude: -122.3321 },
  { id: 'us-portland', name: 'Portland', state: 'Oregon', country: 'United States', country_code: 'US', timezone: 'America/Los_Angeles', timezone_code: 'PST', latitude: 45.5152, longitude: -122.6784 },
  { id: 'us-las-vegas', name: 'Las Vegas', state: 'Nevada', country: 'United States', country_code: 'US', timezone: 'America/Los_Angeles', timezone_code: 'PST', latitude: 36.1699, longitude: -115.1398 },
  { id: 'ca-vancouver', name: 'Vancouver', state: 'British Columbia', country: 'Canada', country_code: 'CA', timezone: 'America/Vancouver', timezone_code: 'PST', latitude: 49.2827, longitude: -123.1207 },

  // === CET (UTC+01:00) ===
  { id: 'fr-paris', name: 'Paris', state: 'Île-de-France', country: 'France', country_code: 'FR', timezone: 'Europe/Paris', timezone_code: 'CET', latitude: 48.8566, longitude: 2.3522 },
  { id: 'de-berlin', name: 'Berlin', state: 'Berlin', country: 'Germany', country_code: 'DE', timezone: 'Europe/Berlin', timezone_code: 'CET', latitude: 52.52, longitude: 13.405 },
  { id: 'de-munich', name: 'Munich', state: 'Bavaria', country: 'Germany', country_code: 'DE', timezone: 'Europe/Berlin', timezone_code: 'CET', latitude: 48.1351, longitude: 11.582 },
  { id: 'it-rome', name: 'Rome', state: 'Lazio', country: 'Italy', country_code: 'IT', timezone: 'Europe/Rome', timezone_code: 'CET', latitude: 41.9028, longitude: 12.4964 },
  { id: 'it-milan', name: 'Milan', state: 'Lombardy', country: 'Italy', country_code: 'IT', timezone: 'Europe/Rome', timezone_code: 'CET', latitude: 45.4642, longitude: 9.19 },
  { id: 'es-barcelona', name: 'Barcelona', state: 'Catalonia', country: 'Spain', country_code: 'ES', timezone: 'Europe/Madrid', timezone_code: 'CET', latitude: 41.3874, longitude: 2.1686 },
  { id: 'nl-amsterdam', name: 'Amsterdam', state: 'North Holland', country: 'Netherlands', country_code: 'NL', timezone: 'Europe/Amsterdam', timezone_code: 'CET', latitude: 52.3676, longitude: 4.9041 },
  { id: 'ch-zurich', name: 'Zurich', state: 'Zurich', country: 'Switzerland', country_code: 'CH', timezone: 'Europe/Zurich', timezone_code: 'CET', latitude: 47.3769, longitude: 8.5417 },

  // === GST (UTC+04:00) ===
  { id: 'ae-dubai', name: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', country_code: 'AE', timezone: 'Asia/Dubai', timezone_code: 'GST', latitude: 25.2048, longitude: 55.2708 },
  { id: 'ae-abu-dhabi', name: 'Abu Dhabi', state: 'Abu Dhabi', country: 'United Arab Emirates', country_code: 'AE', timezone: 'Asia/Dubai', timezone_code: 'GST', latitude: 24.4539, longitude: 54.3773 },
  { id: 'ae-sharjah', name: 'Sharjah', state: 'Sharjah', country: 'United Arab Emirates', country_code: 'AE', timezone: 'Asia/Dubai', timezone_code: 'GST', latitude: 25.3463, longitude: 55.4209 },
  { id: 'om-muscat', name: 'Muscat', state: 'Muscat Governorate', country: 'Oman', country_code: 'OM', timezone: 'Asia/Muscat', timezone_code: 'GST', latitude: 23.588, longitude: 58.3829 },

  // === SGT (UTC+08:00) ===
  { id: 'sg-singapore', name: 'Singapore', state: 'Central Singapore', country: 'Singapore', country_code: 'SG', timezone: 'Asia/Singapore', timezone_code: 'SGT', latitude: 1.3521, longitude: 103.8198 },
  { id: 'my-kuala-lumpur', name: 'Kuala Lumpur', state: 'Federal Territory', country: 'Malaysia', country_code: 'MY', timezone: 'Asia/Kuala_Lumpur', timezone_code: 'SGT', latitude: 3.139, longitude: 101.6869 },
  { id: 'hk-hong-kong', name: 'Hong Kong', state: 'Hong Kong SAR', country: 'China', country_code: 'HK', timezone: 'Asia/Hong_Kong', timezone_code: 'SGT', latitude: 22.3193, longitude: 114.1694 },
  { id: 'tw-taipei', name: 'Taipei', state: 'Taipei City', country: 'Taiwan', country_code: 'TW', timezone: 'Asia/Taipei', timezone_code: 'SGT', latitude: 25.033, longitude: 121.5654 },
  { id: 'au-perth', name: 'Perth', state: 'Western Australia', country: 'Australia', country_code: 'AU', timezone: 'Australia/Perth', timezone_code: 'SGT', latitude: -31.9505, longitude: 115.8605 },

  // === JST (UTC+09:00) ===
  { id: 'jp-tokyo', name: 'Tokyo', state: 'Tokyo Prefecture', country: 'Japan', country_code: 'JP', timezone: 'Asia/Tokyo', timezone_code: 'JST', latitude: 35.6762, longitude: 139.6503 },
  { id: 'jp-osaka', name: 'Osaka', state: 'Osaka Prefecture', country: 'Japan', country_code: 'JP', timezone: 'Asia/Tokyo', timezone_code: 'JST', latitude: 34.6937, longitude: 135.5023 },
  { id: 'jp-kyoto', name: 'Kyoto', state: 'Kyoto Prefecture', country: 'Japan', country_code: 'JP', timezone: 'Asia/Tokyo', timezone_code: 'JST', latitude: 35.0116, longitude: 135.7681 },
  { id: 'jp-sapporo', name: 'Sapporo', state: 'Hokkaido', country: 'Japan', country_code: 'JP', timezone: 'Asia/Tokyo', timezone_code: 'JST', latitude: 43.0618, longitude: 141.3545 },
  { id: 'kr-seoul', name: 'Seoul', state: 'Seoul Capital Area', country: 'South Korea', country_code: 'KR', timezone: 'Asia/Seoul', timezone_code: 'JST', latitude: 37.5665, longitude: 126.978 },

  // === AEST (UTC+10:00) ===
  { id: 'au-sydney', name: 'Sydney', state: 'New South Wales', country: 'Australia', country_code: 'AU', timezone: 'Australia/Sydney', timezone_code: 'AEST', latitude: -33.8688, longitude: 151.2093 },
  { id: 'au-melbourne', name: 'Melbourne', state: 'Victoria', country: 'Australia', country_code: 'AU', timezone: 'Australia/Melbourne', timezone_code: 'AEST', latitude: -37.8136, longitude: 144.9631 },
  { id: 'au-brisbane', name: 'Brisbane', state: 'Queensland', country: 'Australia', country_code: 'AU', timezone: 'Australia/Brisbane', timezone_code: 'AEST', latitude: -27.4705, longitude: 153.026 },
  { id: 'au-hobart', name: 'Hobart', state: 'Tasmania', country: 'Australia', country_code: 'AU', timezone: 'Australia/Hobart', timezone_code: 'AEST', latitude: -42.8821, longitude: 147.3272 },
];

function buildMergedDirectory(): City[] {
  const baseWithKind: City[] = DIRECTORY_CITIES.map((city) => ({
    ...city,
    placeType: 'city',
  }));
  const keyToIndex = new Map<string, number>();
  baseWithKind.forEach((city, idx) => {
    keyToIndex.set(`${(city.state ?? '').toLowerCase()}::${city.name.toLowerCase()}`, idx);
  });

  const extraDistricts: City[] = [];
  for (const dist of INDIA_DISTRICTS) {
    const key = `${(dist.state ?? '').toLowerCase()}::${dist.name.toLowerCase()}`;
    const existingIdx = keyToIndex.get(key);
    if (existingIdx !== undefined) {
      baseWithKind[existingIdx] = { ...baseWithKind[existingIdx], alsoDistrict: true };
    } else {
      extraDistricts.push(dist);
    }
  }
  return [...baseWithKind, ...extraDistricts];
}

export const ALL_DIRECTORY_PLACES: City[] = buildMergedDirectory();

export function findTimezoneByQuery(query: string): TimezoneDefinition | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return TIMEZONES.find(
    (tz) =>
      tz.id === q ||
      tz.code.toLowerCase() === q ||
      tz.iana.toLowerCase() === q ||
      tz.aliases.some((alias) => alias === q || q.includes(alias) || alias.includes(q))
  );
}

export function getCitiesForTimezone(timezoneId: string): City[] {
  const tz = TIMEZONES.find((item) => item.id === timezoneId);
  if (!tz) return [];
  return ALL_DIRECTORY_PLACES.filter((city) => city.timezone_code?.toLowerCase() === tz.code.toLowerCase());
}

export function groupCitiesByState(cities: City[]): Array<{ state: string; cities: City[] }> {
  const groups = new Map<string, City[]>();
  for (const city of cities) {
    const key = city.state?.trim() || city.country || 'Other Regions';
    const bucket = groups.get(key) ?? [];
    bucket.push(city);
    groups.set(key, bucket);
  }
  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([state, stateCities]) => ({
      state,
      cities: stateCities,
    }));
}

export function resolveTimezoneCode(ianaTimezone: string): string {
  const direct = TIMEZONES.find((tz) => tz.iana === ianaTimezone);
  if (direct) return direct.code;
  try {
    const parts = new Intl.DateTimeFormat('en', { timeZone: ianaTimezone, timeZoneName: 'shortOffset' }).formatToParts(new Date());
    return parts.find((part) => part.type === 'timeZoneName')?.value.replace('GMT', 'UTC') ?? 'UTC';
  } catch {
    return 'UTC';
  }
}
