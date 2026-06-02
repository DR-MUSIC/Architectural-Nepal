/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArchitecturalDetail, DeveloperInfo } from "./types";

export const DEVELOPER_INFO: DeveloperInfo = {
  name: "Ravi",
  qualification: "BIT (Bachelor of Information Technology) - Ongoing",
  college: "Khwopa Engineering College",
  location: "Bhaktapur, Nepal",
  bio: "An aspiring software engineer and 3D visualizer from the historic city of Bhaktapur. Having watched the ancient, towering structures of Nyatapola and the majestic monuments of Bhaktapur Durbar Square since childhood, he is deeply inspired by Nepalese classical architecture and seeks to digitalize cultural heritage through interactive web technologies."
};

export const MOOD_PRESETS: Record<string, { name: string; icon: string; bgClass: string }> = {
  sunrise: { name: "Misty Sunrise", icon: "🌅", bgClass: "from-amber-900/40 via-orange-950/20 to-slate-950" },
  noon: { name: "Bright Afternoon", icon: "☀️", bgClass: "from-blue-950/30 via-slate-900/15 to-slate-950" },
  sunset: { name: "Golden Hour", icon: "🌇", bgClass: "from-orange-950/40 via-red-950/20 to-slate-950" },
  night: { name: "Midnight Glow", icon: "🌃", bgClass: "from-indigo-950/40 via-purple-950/10 to-slate-950" }
};

export const ARCHITECTURES: ArchitecturalDetail[] = [
  {
    id: "nyatapola",
    name: "Nyatapola Temple",
    localName: "न्यातपोल देगः",
    location: "Bhaktapur Durbar Square",
    style: "Five-Storeyed Pagoda Style",
    era: "1702 AD (Malla Dynasty)",
    imageUrl: "/src/assets/images/nyatapola_monument_1780409273717.png",
    coordinates: "27.6710° N, 85.4295° E",
    description: "The tallest pagoda-style temple in Nepal, dominating Taumadhi Square. Standing over 30 meters high, it is a structural marvel that withstood the devastating 1934 and 2015 earthquakes with minimal damage.",
    architecturalStyle: "Constructed during the reign of King Bhupatindra Malla, it features five distinct roof tiers of terracotta brick and timber. It sits atop a five-stage brick plinth, flanked by guardians: wrestling heroes Jayamel and Phattu, followed by strongmen, elephants, lions, griffins, and goddesses Singhini and Vyaghri at the highest level, each tier 10 times stronger than the one below it.",
    history: "Nyatapola translates to 'five-roofed' in the Newari language. The temple is dedicated to Goddess Siddhi Lakshmi, the supreme tantric deity of the Malla kings. Legend says King Bhupatindra Malla built this towering shrine to appease the fierce god Bhairava temple next door, restoring harmony and dominance over the Bhaktapur skyline.",
    facts: [
      "Designed with such sound seismic engineering principles that even massive modern earthquakes left it standing intact.",
      "Built in a record time of just 7 months using community labor during the Newar golden age of architecture.",
      "The wooden pillars (Thama) and beams are hand-carved with intricate motifs depicting 84 aspects of Siddhi Lakshmi.",
      "The central deity remains secret: only the priests are permitted inside the sanctum sanctorum."
    ],
    dimensions: {
      height: "30.2 Meters (99 Feet)",
      floors: 5,
      significance: "The absolute zenith of Classical Newari Architectural Engineering."
    }
  },
  {
    id: "boudhanath",
    name: "Boudhanath Stupa",
    localName: "𑐧𑐸𑐡𑑂𑐜𑐣𑐵𑐠 / बौद्धनाथ",
    location: "Boudha, Kathmandu",
    style: "Mandala / Spherical Stupa Style",
    era: "5th Century AD (Lichchhavi Period)",
    imageUrl: "/src/assets/images/boudhanath_stupa_1780409295863.png",
    coordinates: "27.7215° N, 85.3620° E",
    description: "One of the most massive spherical stupas in the world and the focal point of Tibetan Buddhism in Nepal, standing on an ancient trade route connecting Tibet and Kathmandu.",
    architecturalStyle: "A massive white hemispherical dome (representing the Water element), topped by a golden square tower (Harmika) marked with the All-Seeing Eyes of peace and wisdom. Emerging from the dome is a 13-stage stepped golden spire representing the thirteen stages to Bodhi (Enlightenment), completed by a gilded canopy.",
    history: "Associated with King Shivadeva of the Lichchhavi Dynasty or King Songtsen Gampo of Tibet in various legends. It was built to house sacred relics and became a key resting and praying site for travelers traversing the Himalayas across centuries.",
    facts: [
      "The entire structure acts as a giant 3D physical Mandala of the cosmic universe.",
      "There are 108 small recesses around the base containing hand-carved stone images of Amitabha Buddha.",
      "Prayer wheels (Mane) line the entire base, meant to be spun clockwise by passing devotees.",
      "Surrounded by over 50 active Tibetan Buddhist monasteries (Gumbas), creating a serene chanting vibe."
    ],
    dimensions: {
      height: "36 Meters (118 Feet)",
      floors: "3 Tiered Mandala Base",
      significance: "The physical layout represents the Path to Enlightenment."
    }
  },
  {
    id: "mayadevi",
    name: "Mayadevi Temple",
    localName: "मायादेवी मन्दिर",
    location: "Lumbini (Rupandehi)",
    style: "Archaeological Brick & Modern Canopy",
    era: "3rd Century BC to Modern (Ashokan)",
    imageUrl: "/src/assets/images/mayadevi_lumbini_1780409315111.png",
    coordinates: "27.5020° N, 83.2755° E",
    description: "The sacred birthplace of Siddhartha Gautama (Lord Buddha). It houses the exact archaeological Marker Stone indicating Buddha's birth site and is bordered by the famous Ashoka Pillar.",
    architecturalStyle: "A clean, pure white protective canopy designed to shelter the ancient archaeological excavations of brick foundations dating back to the Emperor Ashoka era. Adjacent lies the Sacred Puskarini Pool where Queen Mayadevi bathed before giving birth, and the ancient stone pillar erected by King Ashoka.",
    history: "Erected around the original birth spot of Lord Buddha. Emperor Ashoka visited the site in 249 BC and erected his pillar with an inscription declaring: 'Here the Shakyamuni Buddha was born'. The modern structure preserves the delicate ancient ruins while providing space for global pilgrimage.",
    facts: [
      "Houses the 'Marker Stone' inside a deep chest, identifying the exact spot of Siddhartha's descent to Earth.",
      "The adjacent Ashokan Pillar holds the oldest written epigraphic evidence of Buddhism in Nepal.",
      "Surrounded by a vast international monastic zone reflecting global architectural designs from Japan, Thailand, Sri Lanka, and Germany.",
      "The sacred Bodhi Tree nearby is permanently laden with colorful prayer flags and chanting pilgrims."
    ],
    dimensions: {
      height: "Varies (Preserved Excavation Site)",
      floors: "Single Level Museum & Temple",
      significance: "Global center of spiritual enlightenment and UNESCO World Heritage birthplace."
    }
  },
  {
    id: "pashupatinath",
    name: "Pashupatinath Temple",
    localName: "पशुपतिनाथ मन्दिर",
    location: "Kathmandu (Bagmati Riverbank)",
    style: "Double-Roofed Pagoda Style",
    era: "5th Century AD (Rebuilt 1697 AD)",
    imageUrl: "/src/assets/images/pashupatinath_temple_1780409360055.png",
    coordinates: "27.7104° N, 85.3486° E",
    description: "The most sacred temple of Lord Shiva in Nepal, nestled on the banks of holy Bagmati River. It is a striking double-roofed gilded pagoda and a vibrant epicenter of millennia-old Hindu customs.",
    architecturalStyle: "Features a majestic two-tiered pagoda roof layered with gilded copper, supporting beam structure with exquisitely hand-carved wooden struts of legendary deities, and four grand doors overlaid with precious silver plating. At its center stands a sacred four-faced stone Shiva Lingam inside the stone courtyard filled with ancient shrines.",
    history: "Dating back to local religious lore, Pashupatinath translates to 'Lord of all Creatures'. Its first epigraphical record places construction under King Prachanda Deva of the Lichchhavi Dynasty in the 5th century. After being affected by wood-eating insects, the temple was carefully reconstructed in 1697 AD in its current structural pagoda masterpiece under Malla sovereignty.",
    facts: [
      "It represents one of the largest Hindu temple complexes globally, housing 518 temples and stone shrines.",
      "The four-faced stone Lingam inside represents core elements of Vedic cosmology: space, earth, light, and water.",
      "Its daily evening 'Aarti' ritual along Bagmati river draws thousands to experience devotional drums, chants, and incense haze.",
      "It plays the lead role in the Maha Shivaratri festival when thousands of holy Sadhus travel across India and Nepal."
    ],
    dimensions: {
      height: "23.6 Meters (77 Feet)",
      floors: "2 Tiers of Pagoda Roofs",
      significance: "Supreme holy guardian temple complex of Kathmandu Valley."
    }
  },
  {
    id: "krishnamandir",
    name: "Krishna Mandir",
    localName: "कृष्ण मन्दिर (यल)",
    location: "Patan Durbar Square",
    style: "Stone Shikhara Style",
    era: "1637 AD (Malla Dynasty)",
    imageUrl: "/src/assets/images/krishna_mandir_patan_1780409380935.png",
    coordinates: "27.6727° N, 85.3253° E",
    description: "An awe-inspiring stone masterpiece in Patan, built by the creative King Siddhi Narsingh Malla. Constructed purely of grey stone blocks, it features multi-tiered pillared pavilions and golden pinnacles.",
    architecturalStyle: "Designed with solid mountain stone without basic wood lintels, featuring three structural floors lined with open column-supported balconies. The stone friezes along the interior beams are carved with extensive detailed illustrations of the classic epics Ramayana and Mahabharata, culminating in 21 delicate golden pinnacles on its tower crowns.",
    history: "Erected in 1637 AD during the reign of King Siddhi Narsingh Malla. Legend tells that the King was spiritually prompted when he saw Lord Krishna and Radha playing beautifully on the palace lawns one night, prompting him to dedicate a permanent monument on that very ground.",
    facts: [
      "Sculpted entirely from local gray stone without a single wooden beam, a dramatic departure from typical timber pagoda design.",
      "Features exactly 21 golden bells and towers rising progressively up the central shikhara summit.",
      "The first-floor columns are surrounded by massive stone carvings depicting complete chapters of ancient battles.",
      "The central shrine on the second level holds dedicated stone carvings of Lord Krishna flanked by Radha and Rukmini."
    ],
    dimensions: {
      height: "18.5 Meters (61 Feet)",
      floors: "3 Tiered Stone Pavilions",
      significance: "The absolute crown jewel of Nepalese stone-carving masonry craft."
    }
  }
];
