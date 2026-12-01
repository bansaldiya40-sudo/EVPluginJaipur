import { ScenarioId } from '../state/types';

export interface ScenarioDescriptor {
  id: ScenarioId;
  num: number;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
}

export const DEMO_SCENARIOS: ScenarioDescriptor[] = [
  {
    id: 'petrol_blocking',
    num: 1,
    titleEn: 'Petrol vehicle blocking bay',
    titleHi: 'पेट्रोल वाहन द्वारा बे अवरुद्ध',
    summaryEn: 'World Trade Park bay B3 is blocked by an ICE car with recovery options.',
    summaryHi: 'वर्ल्ड ट्रेड पार्क बे B3 पर पेट्रोल गाड़ी खड़ी है, विकल्प और रिपोर्ट दिखाता है।',
  },
  {
    id: 'out_of_service',
    num: 2,
    titleEn: 'Station out of service',
    titleHi: 'स्टेशन बंद है',
    summaryEn: 'Ajmer Road is under maintenance; suggests nearby alternatives.',
    summaryHi: 'अजमेर रोड रखरखाव में है; पास के 2 विकल्प दिखाता है।',
  },
  {
    id: 'uncertain_availability',
    num: 3,
    titleEn: 'Uncertain availability',
    titleHi: 'अनिश्चित उपलब्धता',
    summaryEn: 'Malviya Nagar has stale data (38 min ago) with honest estimate.',
    summaryHi: 'मालवीय नगर का डेटा 38 मिनट पुराना है, स्पष्ट अनुमान के साथ।',
  },
  {
    id: 'basement_offline',
    num: 4,
    titleEn: 'Basement, no internet',
    titleHi: 'बेसमेंट, इंटरनेट नहीं',
    summaryEn: 'Offline mode with cached list and queued local Connect & Pay.',
    summaryHi: 'ऑफ़लाइन मोड, सहेजे गए स्टेशन और स्थानीय भुगतान कतार।',
  },
  {
    id: 'qr_failed',
    num: 5,
    titleEn: 'QR code not working',
    titleHi: 'QR कोड काम नहीं कर रहा',
    summaryEn: 'Triggers QR read failure on Connect & Pay with manual ID entry.',
    summaryHi: 'QR विफलता और मैन्युअल चार्जर ID (B2) विकल्प दिखाता है।',
  },
  {
    id: 'upi_failed',
    num: 6,
    titleEn: 'UPI payment failure',
    titleHi: 'UPI भुगतान विफलता',
    summaryEn: 'Simulates UPI decline with retry and Fleet fallback, inputs preserved.',
    summaryHi: 'UPI विफलता के बाद बिना पैसा कटे पुनः प्रयास व फ़्लीट विकल्प।',
  },
  {
    id: 'incompatible_connector',
    num: 7,
    titleEn: 'Incompatible connector',
    titleHi: 'असंगत कनेक्टर',
    summaryEn: 'CHAdeMO bay selected for CCS2 Nexon EV with compatible filter recovery.',
    summaryHi: 'CCS2 वाहन पर CHAdeMO चुनने पर चेतावनी और फ़िल्टर समाधान।',
  },
  {
    id: 'extreme_heat',
    num: 8,
    titleEn: 'Extreme heat (44°C)',
    titleHi: 'तेज़ गर्मी (44°C)',
    summaryEn: 'Shows heat-adjusted timing, shaded filter, and 70% cap suggestion.',
    summaryHi: 'गर्मी से धीमी चार्जिंग चेतावनी, छायादार फ़िल्टर और 70% विकल्प।',
  },
  {
    id: 'initiation_failed',
    num: 9,
    titleEn: 'Charging initiation failure',
    titleHi: 'चार्जिंग शुरू नहीं हुई',
    summaryEn: 'Charger fails to start after auth; clearly confirms hold released.',
    summaryHi: 'चार्जर शुरू न होने पर भुगतान होल्ड रिलीज़ की स्पष्ट पुष्टि।',
  },
  {
    id: 'fleet_hindi',
    num: 10,
    titleEn: 'Fleet driver using Hindi',
    titleHi: 'फ़्लीट चालक (हिंदी)',
    summaryEn: 'Switches to Hindi UI and MG ZS EV fleet driver राजेश कुमार.',
    summaryHi: 'पूरा इंटरफ़ेस हिंदी में और राजस्थान कैब्स फ़्लीट खाता सक्रिय।',
  },
];
