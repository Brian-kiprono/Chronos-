import type { EraDefinition, EraId, GuidedTour, HistoricalObject, QuizQuestion } from '../types/chronos';

export function formatHistoricalYear(year: number): string {
  if (year < 0) {
    const abs = Math.abs(year);
    if (abs >= 10000) {
      return `${abs.toLocaleString('en-US')} BCE`;
    }
    return `${abs} BCE`;
  }
  if (year === 0) return '1 BCE';
  return `${year} CE`;
}

export const ERAS: EraDefinition[] = [
  {
    id: 'facility',
    order: 0,
    name: 'CHRONOS Temporal Chamber',
    shortName: 'Time Machine',
    epoch: 'Hub',
    startYear: 2026,
    endYear: 2026,
    dateLabel: 'Present Day · Calibration Hub',
    location: 'Chronos Observatory Facility',
    epistemicStatus: 'speculative',
    tagline: 'Central temporal containment ring and historical navigation observatory.',
    overview:
      'At the center of the Chronos Observatory sits a gimballed magneto-optical containment core designed to anchor historical reconstructions. Activate the core to open the temporal aperture or select any civilization along the chronological rail.',
    historicalContext:
      'The observatory frame serves as a conceptual lens for comparing documented civilizations across human history alongside a clearly marked speculative projection of the future.',
    keyDevelopments: [
      {
        title: 'Containment Gimbal Array',
        dateLabel: 'Core Mechanism',
        description:
          'Three counter-rotating titanium and brass calibration rings align spatial coordinates and temporal vectors.'
      },
      {
        title: 'Chronological Indexing',
        dateLabel: 'Navigation',
        description:
          'Astronomical BCE and CE chronology maps ten distinct destinations from Pleistocene campsites to speculative orbital habitats.'
      }
    ],
    sources: [
      'Chronos Curatorial Design Architecture (Observatory Frame)',
      'International Astronomical Union & ISO 8601 Historical Chronology Conventions'
    ],
    atmosphere: {
      skyTop: '#050811',
      skyHorizon: '#0b1528',
      skyBottom: '#04060c',
      fogColor: '#070d1b',
      fogDensity: 0.016,
      keyLightColor: '#dbeafe',
      keyLightIntensity: 2.2,
      keyLightPosition: [10, 18, 12],
      hemiSkyColor: '#38bdf8',
      hemiGroundColor: '#1e1b4b',
      hemiIntensity: 0.9,
      rimLightColor: '#818cf8',
      rimLightIntensity: 1.8,
      accentHex: '#38bdf8',
      particleColor: '#7dd3fc',
      particleBehavior: 'energy',
      ambientSound: 'facility',
      cameraPosition: [0, 4.6, 13.5],
      cameraTarget: [0, 2.2, 0]
    },
    comparison: {
      architecture: 'Obsidian-clad subterranean chamber with curved titanium ribs and recessed light conduits.',
      technology: 'Holographic projection rings, optical containment crystal, and spatial telemetry arrays.',
      government: 'Curatorial research observatory dedicated to non-invasive historical study.',
      dailyLife: 'Scheduled chronological calibration, archival synthesis, and comparative historiography.',
      engineering: 'Magnetic gimbal stabilization and adaptive volumetric lighting.',
      culture: 'Synthesis of museum preservation, scientific inquiry, and temporal visualization.'
    },
    objects: [
      {
        id: 'facility-core',
        eraId: 'facility',
        name: 'Temporal Containment Core',
        category: 'Containment Apparatus',
        dateLabel: 'Calibration Hub',
        epistemicStatus: 'speculative',
        summary: 'Levitating harmonic resonance sphere suspended inside three counter-rotating gimbal rings.',
        significance:
          'Acts as the visual and interactive focal anchor of the observatory. Activating the core initiates portal dilation and transitions lighting, geometry, and sound into the target era.',
        details: [
          'Three concentric brass and brushed-titanium gimbals rotate on independent axes.',
          'An inner refractive sapphire lattice houses the animated plasma field.',
          'Six perimeter pylons channel calibration pulses into the central aperture.'
        ],
        sourceReference: 'Chronos Observatory Technical Specification (Fictional Framing Device)',
        relatedIds: ['facility-astrolabe', 'future-tokamak'],
        worldPosition: [0, 2.4, 0],
        focusOffset: [0, 1.4, 7.2]
      },
      {
        id: 'facility-astrolabe',
        eraId: 'facility',
        name: 'Celestial Meridian Dial',
        category: 'Navigational Instrument',
        dateLabel: 'Observatory Plinth',
        epistemicStatus: 'documented',
        summary: 'Engraved azimuthal degree ring inspired by historical planispheric astrolabes.',
        significance:
          'Echoes centuries of human timekeeping—from Babylonian star tables and Islamic brass astrolabes to modern atomic clocks.',
        details: [
          'Graduated in 360-degree azimuth arcs around the central plinth.',
          'Demonstrates how every civilization measured time through celestial mechanics.'
        ],
        sourceReference: 'Museum of the History of Science, Oxford — Planispheric Astrolabe Collections',
        relatedIds: ['greece-astrolabe', 'renaissance-telescope'],
        worldPosition: [4.8, 0.9, 3.6],
        focusOffset: [2.8, 2.2, 4.5]
      }
    ]
  },
  {
    id: 'prehistoric',
    order: 1,
    name: 'Prehistoric Earth',
    shortName: 'Prehistory',
    epoch: 'Deep Time',
    startYear: -300000,
    endYear: -10000,
    dateLabel: 'c. 300,000 – 10,000 BCE',
    location: 'Late Pleistocene River Valley',
    epistemicStatus: 'documented',
    tagline: 'Stone toolmaking, controlled fire, symbolic cave art, and Ice Age megafauna.',
    overview:
      'Long before written records or permanent cities, early Homo sapiens and archaic human relatives adapted to shifting Pleistocene climates through cooperative foraging, precision flint-knapping, controlled fire, and the earliest surviving visual art.',
    historicalContext:
      'Archaeological understanding relies on lithic assemblages, hearth stratigraphy, fossilized remains, and radiometric dating rather than written texts.',
    keyDevelopments: [
      {
        title: 'Controlled Use of Fire',
        dateLabel: 'c. 400,000+ BCE',
        description:
          'Repeated hearth sites show cooking, warmth, predator deterrence, and extended social gathering hours after dusk.'
      },
      {
        title: 'Upper Paleolithic Symbolic Art',
        dateLabel: 'c. 45,000 – 12,000 BCE',
        description:
          'Mineral-pigment cave paintings in Indonesia and Western Europe depict animals, hand stencils, and abstract notations.'
      },
      {
        title: 'Composite Tools & Shelters',
        dateLabel: 'c. 30,000 – 15,000 BCE',
        description:
          'Hafted spear points, bone needles for tailored clothing, and mammoth-bone or timber seasonal dwellings.'
      }
    ],
    sources: [
      'Smithsonian National Museum of Natural History — Human Origins Archive',
      'UNESCO World Heritage Prehistoric Cave Art Documentation (Chauvet-Pont-d’Arc & Lascaux)'
    ],
    atmosphere: {
      skyTop: '#24474d',
      skyHorizon: '#8fb59a',
      skyBottom: '#2d3f2d',
      fogColor: '#6d8d78',
      fogDensity: 0.015,
      keyLightColor: '#fff1d0',
      keyLightIntensity: 2.3,
      keyLightPosition: [18, 22, 10],
      hemiSkyColor: '#a7f3d0',
      hemiGroundColor: '#3f3a28',
      hemiIntensity: 1.0,
      rimLightColor: '#fde68a',
      rimLightIntensity: 0.9,
      accentHex: '#4ade80',
      particleColor: '#d9f99d',
      particleBehavior: 'spores',
      ambientSound: 'prehistoric',
      cameraPosition: [10, 6.5, 16],
      cameraTarget: [0, 1.5, 0]
    },
    comparison: {
      architecture: 'Seasonal brushwood huts, rock overhangs, and mammoth-bone frame shelters.',
      technology: 'Knapped flint handaxes, bone needles, spear-throwers (atlatls), and controlled hearths.',
      government: 'Egalitarian mobile kin bands coordinated through consensus and shared subsistence.',
      dailyLife: 'Foraging, big-game tracking, hide preparation, tool maintenance, and oral storytelling.',
      engineering: 'Load-bearing timber lean-tos and heat-treated stone flaking.',
      culture: 'Mineral ochre body painting, carved ivory figurines, and polychrome cave murals.'
    },
    objects: [
      {
        id: 'prehistoric-hearth',
        eraId: 'prehistoric',
        name: 'Paleolithic Hearth & Timber Shelter',
        category: 'Settlement & Subsistence',
        dateLabel: 'c. 25,000 BCE',
        epistemicStatus: 'documented',
        summary: 'Stone-ringed communal fire pit beside a hide-and-sapling seasonal dwelling.',
        significance:
          'Controlled fire transformed human biology and social life—unlocking calories from cooked food, hardening wooden spear tips, and creating the first illuminated evening spaces for language and myth.',
        details: [
          'River cobbles retain radiant heat long after embers subside.',
          'Bent sapling poles lashed with sinew support cured animal hides against valley winds.',
          'Archaeological ash layers reveal repeated seasonal returns to sheltered river bends.'
        ],
        sourceReference: 'Terra Amata & Dolní Věstonice Hearth Excavations',
        relatedIds: ['prehistoric-tools', 'prehistoric-monolith'],
        worldPosition: [-4.2, 0, 3.2],
        focusOffset: [3.2, 2.6, 5.2]
      },
      {
        id: 'prehistoric-tools',
        eraId: 'prehistoric',
        name: 'Flint-Knapping Lithic Cairn',
        category: 'Early Technology',
        dateLabel: 'c. 200,000 – 20,000 BCE',
        epistemicStatus: 'documented',
        summary: 'Bifacial Acheulean and Levallois stone blades shaped through controlled percussion.',
        significance:
          'Stone tool production required mental planning, understanding fracture mechanics in chert and obsidian, and multi-generational teaching.',
        details: [
          'Soft-hammer antler percussion produced razor-sharp cutting edges.',
          'Later bladelet technologies enabled composite hafted spears and scrapers.'
        ],
        sourceReference: 'British Museum — Paleolithic Lithic Collection',
        relatedIds: ['prehistoric-hearth', 'egypt-pyramid'],
        worldPosition: [3.8, 0, 4.6],
        focusOffset: [2.4, 2.0, 4.2]
      },
      {
        id: 'prehistoric-monolith',
        eraId: 'prehistoric',
        name: 'Ochre Rock Art Sanctuary',
        category: 'Symbolic Expression',
        dateLabel: 'c. 36,000 – 15,000 BCE',
        epistemicStatus: 'interpreted',
        summary: 'Weathered limestone cliff face bearing charcoal and red-ochre animal silhouettes.',
        significance:
          'Represents the emergence of external symbolic memory—recording ecological knowledge, ritual life, and artistic mastery tens of millennia before writing.',
        details: [
          'Pigments combined iron-oxide ochre, manganese charcoal, and animal fat binders.',
          'Artists used natural rock contours to lend three-dimensional volume to painted figures.'
        ],
        scholarlyNote:
          'Scholars debate whether Paleolithic cave art functioned primarily as hunting magic, shamanistic vision records, or seasonal initiation archives.',
        sourceReference: 'UNESCO Chauvet Cave Archaeological Survey',
        relatedIds: ['egypt-hieroglyphs', 'prehistoric-mammoth'],
        worldPosition: [-6.5, 0, -5.5],
        focusOffset: [3.5, 2.8, 6.0]
      },
      {
        id: 'prehistoric-mammoth',
        eraId: 'prehistoric',
        name: 'Steppe Mammoth Silhouette',
        category: 'Pleistocene Megafauna',
        dateLabel: 'c. 40,000 – 12,000 BCE',
        epistemicStatus: 'documented',
        summary: 'Woolly mammoth grazing along the glacial river terrace.',
        significance:
          'Pleistocene megafauna shaped human migration across Eurasia and the Bering land bridge, providing meat, ivory, and structural bone.',
        details: [
          'Curved tusks exceeded 3 meters in mature bulls.',
          'Climate warming at the end of the Ice Age combined with human hunting pressure contributed to mainland extinction around 10,000 BCE.'
        ],
        sourceReference: 'Natural History Museum, London — Pleistocene Megafauna Records',
        relatedIds: ['prehistoric-hearth', 'prehistoric-monolith'],
        worldPosition: [6.8, 0, -4.2],
        focusOffset: [-3.5, 3.0, 6.8]
      }
    ]
  },
  {
    id: 'egypt',
    order: 2,
    name: 'Ancient Egypt',
    shortName: 'Egypt',
    epoch: 'Antiquity',
    startYear: -2686,
    endYear: -30,
    dateLabel: 'c. 2686 – 30 BCE',
    location: 'Giza Plateau & Nile Valley',
    epistemicStatus: 'documented',
    tagline: 'Monumental limestone engineering, solar cosmology, and Nile-fed statecraft.',
    overview:
      'Sustained by the predictable annual inundation of the Nile River, Pharaonic Egypt unified Upper and Lower Egypt into one of history’s longest-enduring civilizations—renowned for limestone pyramids, hieroglyphic literature, stone temple complexes, and sophisticated administrative surveying.',
    historicalContext:
      'Spanning the Old, Middle, and New Kingdoms through the Ptolemaic dynasty, Egyptian records survive in monumental inscriptions, papyri, and burial archaeology.',
    keyDevelopments: [
      {
        title: 'Old Kingdom Pyramid Age',
        dateLabel: 'c. 2686 – 2181 BCE',
        description:
          'State-organized seasonal labor forces quarried millions of limestone and granite blocks for royal mortuary complexes at Saqqara and Giza.'
      },
      {
        title: 'Hieroglyphic & Hieratic Writing',
        dateLabel: 'c. 3200 BCE onward',
        description:
          'Dual script system combining phonetic signs and ideograms for royal monuments, temple liturgy, and everyday papyrus administration.'
      },
      {
        title: 'Nile Hydraulic Agriculture',
        dateLabel: 'c. 3000 BCE onward',
        description:
          'Basin irrigation canals and Nilometer flood gauges supported dense urban populations and grain surpluses.'
      }
    ],
    sources: [
      'Egyptian Ministry of Tourism & Antiquities — Giza Plateau Survey',
      'The Metropolitan Museum of Art — Department of Egyptian Art',
      'Herodotus, Histories, Book II (Classical comparative account)'
    ],
    atmosphere: {
      skyTop: '#1e3a5f',
      skyHorizon: '#eab676',
      skyBottom: '#c28b4e',
      fogColor: '#d9a466',
      fogDensity: 0.012,
      keyLightColor: '#ffdfa8',
      keyLightIntensity: 2.8,
      keyLightPosition: [22, 19, 14],
      hemiSkyColor: '#fde68a',
      hemiGroundColor: '#92400e',
      hemiIntensity: 0.95,
      rimLightColor: '#fbbf24',
      rimLightIntensity: 1.1,
      accentHex: '#f59e0b',
      particleColor: '#fcd34d',
      particleBehavior: 'sand',
      ambientSound: 'egypt',
      cameraPosition: [12, 7.5, 19],
      cameraTarget: [0, 2.5, -2]
    },
    comparison: {
      architecture: 'Battered limestone pyramids, hypostyle sandstone temples, and mudbrick domestic quarters.',
      technology: 'Copper chisels, plumb bobs, wooden sledges, Nile reed/cedar boats, and papyrus scrolls.',
      government: 'Theocratic monarchy led by the Pharaoh, backed by regional nomarchs and scribal bureaucracy.',
      dailyLife: 'Seasonal agricultural cycles tied to Akhet (flood), Peret (planting), and Shemu (harvest).',
      engineering: 'True-north cardinal alignment, internal relieving chambers, and granite obelisk quarrying.',
      culture: 'Ma’at (cosmic balance), elaborate funerary preservation, and sacred solar astronomy.'
    },
    objects: [
      {
        id: 'egypt-pyramid',
        eraId: 'egypt',
        name: 'Great Pyramid of Khufu',
        category: 'Monumental Engineering',
        dateLabel: 'c. 2560 BCE',
        epistemicStatus: 'documented',
        summary: 'Original 146.6-meter limestone monument aligned within four arcminutes of true north.',
        significance:
          'Constructed from approximately 2.3 million limestone and granite blocks, it remained the tallest human-made structure on Earth for nearly four millennia.',
        details: [
          'Originally clad in polished white Tura limestone capped by an electrum pyramidion.',
          'Workers’ village excavations at Heit el-Ghurab confirm skilled, well-fed rotational crews rather than slave labor.',
          'Internal granite King’s Chamber uses five stacked relieving compartments to distribute roof loads.'
        ],
        scholarlyNote:
          'While quarry logistics and water-lubricated sand sledges are well attested, the exact ramp geometry (straight, spiral, or internal) remains actively debated.',
        sourceReference: 'Mark Lehner & Zahi Hawass — Giza Plateau Mapping Project',
        relatedIds: ['egypt-sphinx', 'egypt-obelisk'],
        worldPosition: [-5.5, 0, -6.5],
        focusOffset: [6.5, 5.2, 10.5]
      },
      {
        id: 'egypt-sphinx',
        eraId: 'egypt',
        name: 'Great Sphinx of Giza',
        category: 'Royal Sculpture',
        dateLabel: 'c. 2550 BCE',
        epistemicStatus: 'documented',
        summary: 'Monolithic limestone lion with a royal nemes-crowned human head carved directly from bedrock.',
        significance:
          'Guards the Giza necropolis causeway as a solar symbol of royal sovereignty and divine protection.',
        details: [
          'Carved in situ from a single limestone ridge rather than assembled from blocks.',
          'Measures roughly 73 meters in length and 20 meters in height.',
          'Between its paws stands the New Kingdom Dream Stele of Thutmose IV.'
        ],
        sourceReference: 'Ancient Egypt Research Associates (AERA) — Sphinx Conservation Record',
        relatedIds: ['egypt-pyramid', 'greece-statue'],
        worldPosition: [3.2, 0, 2.2],
        focusOffset: [4.2, 2.6, 5.8]
      },
      {
        id: 'egypt-obelisk',
        eraId: 'egypt',
        name: 'Aswan Red Granite Obelisk',
        category: 'Solar Monument',
        dateLabel: 'c. 1470 BCE (New Kingdom)',
        epistemicStatus: 'documented',
        summary: 'Single-piece tapered granite shaft with a gilded pyramidion dedicated to the sun god Ra.',
        significance:
          'Demonstrates extraordinary stoneworking mastery: New Kingdom engineers extracted and transported 300-ton monoliths hundreds of kilometers down the Nile.',
        details: [
          'Quarried using dolerite pounding stones at Aswan.',
          'Carved sunken reliefs commemorate royal jubilees and temple dedications.'
        ],
        sourceReference: 'Karnak Temple Epigraphic Survey — University of Chicago',
        relatedIds: ['egypt-hieroglyphs', 'rome-arch'],
        worldPosition: [7.2, 0, -2.5],
        focusOffset: [-3.2, 3.6, 5.8]
      },
      {
        id: 'egypt-hieroglyphs',
        eraId: 'egypt',
        name: 'Hieroglyphic Temple Pylon',
        category: 'Writing & Religion',
        dateLabel: 'c. 1350 BCE',
        epistemicStatus: 'documented',
        summary: 'Battered sandstone gateway inscribed with royal cartouches and solar reliefs.',
        significance:
          'Temple pylons symbolized the akhet—the twin horizon peaks between which the sun rose each dawn, framing sacred processions.',
        details: [
          'Egyptian hieroglyphs remained undeciphered to modern Europe until Jean-François Champollion’s 1822 breakthrough via the Rosetta Stone.',
          'Sunken reliefs created crisp shadows under intense desert sunlight.'
        ],
        sourceReference: 'British Museum — Rosetta Stone & Epigraphic Collection',
        relatedIds: ['prehistoric-monolith', 'egypt-barque'],
        worldPosition: [-7.5, 0, 3.4],
        focusOffset: [4.0, 2.8, 5.6]
      },
      {
        id: 'egypt-barque',
        eraId: 'egypt',
        name: 'Royal Cedar Solar Barque',
        category: 'Maritime Trade & Ritual',
        dateLabel: 'c. 2550 BCE',
        epistemicStatus: 'documented',
        summary: 'Sewn-plank Lebanon cedar vessel docked beside the irrigated Nile channel.',
        significance:
          'The Nile served as Egypt’s primary highway for grain, stone barges, and ceremonial vessels—built with mortise-and-tenon joints bound by rope without iron nails.',
        details: [
          'Modeled after Khufu’s 43-meter excavated cedar ship discovered sealed beside the Great Pyramid in 1954.',
          'High curved prow and stern reflect early papyrus-bundle boat traditions.'
        ],
        sourceReference: 'Grand Egyptian Museum — Khufu Boat Conservation Archive',
        relatedIds: ['egypt-pyramid', 'rome-aqueduct'],
        worldPosition: [1.5, 0, 7.2],
        focusOffset: [3.6, 2.4, 4.8]
      }
    ]
  },
  {
    id: 'greece',
    order: 3,
    name: 'Classical Greece',
    shortName: 'Greece',
    epoch: 'Antiquity',
    startYear: -510,
    endYear: -323,
    dateLabel: 'c. 510 – 323 BCE',
    location: 'Athenian Acropolis & Agora',
    epistemicStatus: 'documented',
    tagline: 'Marble orders, civic democracy, philosophical inquiry, and geometric science.',
    overview:
      'Across fiercely independent poleis centered around the Aegean Sea, Classical Greece forged enduring traditions in civic democracy, deductive mathematics, tragic theater, naturalistic sculpture, and marble architectural proportion.',
    historicalContext:
      'Following the Persian Wars, 5th-century BCE Athens funded the Acropolis rebuilding program while thinkers from Socrates and Plato to Hippocrates transformed Mediterranean intellectual life.',
    keyDevelopments: [
      {
        title: 'Athenian Democracy',
        dateLabel: '508 – 322 BCE',
        description:
          'Direct citizen participation in the Ekklesia assembly, sortition-selected councils, and public jury courts (though restricted to free adult male citizens).'
      },
      {
        title: 'Classical Philosophy & Science',
        dateLabel: 'c. 470 – 322 BCE',
        description:
          'Systematic ethics, logic, empirical biology, and geometric proofs laid foundations for Western and Islamic scholarship.'
      },
      {
        title: 'Panhellenic Olympic Truce',
        dateLabel: '776 BCE – 393 CE',
        description:
          'Athletic and musical festivals at Olympia united rival Greek city-states under sacred truce every four years.'
      }
    ],
    sources: [
      'Acropolis Museum, Athens — Parthenon Architectural Records',
      'Thucydides, History of the Peloponnesian War',
      'Vitruvius, De Architectura (on Doric optical refinements)'
    ],
    atmosphere: {
      skyTop: '#1d4ed8',
      skyHorizon: '#93c5fd',
      skyBottom: '#cbd5e1',
      fogColor: '#bfdbfe',
      fogDensity: 0.01,
      keyLightColor: '#fffbeb',
      keyLightIntensity: 2.6,
      keyLightPosition: [16, 24, 14],
      hemiSkyColor: '#bae6fd',
      hemiGroundColor: '#a8a29e',
      hemiIntensity: 1.05,
      rimLightColor: '#fef3c7',
      rimLightIntensity: 0.9,
      accentHex: '#60a5fa',
      particleColor: '#fef9c3',
      particleBehavior: 'pollen',
      ambientSound: 'greece',
      cameraPosition: [11, 6.2, 16.5],
      cameraTarget: [0, 2.2, -1]
    },
    comparison: {
      architecture: 'Pentelic marble temples employing Doric and Ionic orders, entasis curves, and painted friezes.',
      technology: 'Bronze lost-wax casting, torsion catapults, water clocks (klepsydra), and astronomical gearing.',
      government: 'Direct citizen democracy (Athens), dual-kingship oligarchy (Sparta), and federated leagues.',
      dailyLife: 'Agora commerce, symposium discourse, gymnasium training, and civic dramatic festivals.',
      engineering: 'Optical curvature in temple stylobates, iron-dowel masonry, and crane-lifted stone drums.',
      culture: 'Rational philosophy, Olympic athletics, tragedy/comedy theater, and civic patronage.'
    },
    objects: [
      {
        id: 'greece-parthenon',
        eraId: 'greece',
        name: 'The Parthenon (Temple of Athena)',
        category: 'Classical Architecture',
        dateLabel: '447 – 432 BCE',
        epistemicStatus: 'documented',
        summary: 'Doric peripteral marble temple designed by Ictinus and Callicrates with sculptural oversight by Phidias.',
        significance:
          'Incorporates subtle optical refinements—gentle upward curvature of the stylobate and inward lean of columns—so the building appears mathematically straight to the human eye.',
        details: [
          'Built from luminous Pentelic marble quarried northeast of Athens.',
          'Originally richly polychrome with mineral reds, blues, and gilded shields along the architrave.',
          'Houses a continuous Ionic frieze depicting the Panathenaic civic procession.'
        ],
        sourceReference: 'Acropolis Restoration Service (YSMA) Technical Monographs',
        relatedIds: ['greece-statue', 'rome-colosseum'],
        worldPosition: [-2.2, 0, -4.5],
        focusOffset: [5.5, 3.8, 9.2]
      },
      {
        id: 'greece-statue',
        eraId: 'greece',
        name: 'Bronze & Marble Athlete Plinth',
        category: 'Classical Sculpture',
        dateLabel: 'c. 450 BCE',
        epistemicStatus: 'documented',
        summary: 'Contrapposto figure balancing anatomical realism with idealized proportion.',
        significance:
          'Greek sculptors broke from rigid frontal poses by shifting weight onto one leg, introducing dynamic naturalism that inspired Renaissance artists two millennia later.',
        details: [
          'Lost-wax hollow bronze casting allowed outstretched limbs impossible in unsupported stone.',
          'Many surviving marble works are Roman copies after Greek bronze originals.'
        ],
        sourceReference: 'National Archaeological Museum, Athens',
        relatedIds: ['greece-parthenon', 'renaissance-studio'],
        worldPosition: [5.4, 0, 1.8],
        focusOffset: [-2.5, 2.2, 4.4]
      },
      {
        id: 'greece-amphora',
        eraId: 'greece',
        name: 'Attic Red-Figure Amphora',
        category: 'Trade & Craft',
        dateLabel: 'c. 480 BCE',
        epistemicStatus: 'documented',
        summary: 'Wheel-thrown terracotta storage vessel decorated with mythological scenes.',
        significance:
          'Athenian fine pottery traveled across the Mediterranean and Black Sea, carrying olive oil and wine while preserving visual narratives of daily life, athletics, and myth.',
        details: [
          'Three-stage kiln firing oxidized the clay red while turning iron-rich slip glossy black.',
          'Often signed by both potter and painter.'
        ],
        sourceReference: 'Ashmolean Museum & Beazley Archive Pottery Database',
        relatedIds: ['egypt-barque', 'greece-astrolabe'],
        worldPosition: [-5.6, 0, 4.2],
        focusOffset: [2.4, 1.8, 4.0]
      },
      {
        id: 'greece-astrolabe',
        eraId: 'greece',
        name: 'Hellenic Scroll & Armillary Stand',
        category: 'Philosophy & Astronomy',
        dateLabel: 'c. 350 – 150 BCE',
        epistemicStatus: 'documented',
        summary: 'Papyrus treatise rack beside a bronze ecliptic armillary sphere.',
        significance:
          'From Plato’s Academy and Aristotle’s Lyceum to Alexandrian astronomers like Eratosthenes (who measured Earth’s circumference), Greek thinkers formalized geometric modeling of the cosmos.',
        details: [
          'Concentric brass rings represent celestial equator, ecliptic, and meridian.',
          'Texts circulated on rolled papyrus scrolls stored in cylindrical cases.'
        ],
        sourceReference: 'Library of Alexandria Historical Reconstruction & Ptolemy’s Almagest',
        relatedIds: ['facility-astrolabe', 'renaissance-telescope'],
        worldPosition: [3.2, 0, 5.5],
        focusOffset: [-2.2, 2.0, 4.2]
      }
    ]
  },
  {
    id: 'rome',
    order: 4,
    name: 'Ancient Rome',
    shortName: 'Rome',
    epoch: 'Antiquity',
    startYear: -27,
    endYear: 476,
    dateLabel: '27 BCE – 476 CE',
    location: 'Imperial Forum & Via Appia',
    epistemicStatus: 'documented',
    tagline: 'Concrete vaults, multi-tier aqueducts, paved imperial roads, and codified law.',
    overview:
      'Transforming the Mediterranean into a connected urban network, Rome pioneered hydraulic concrete (opus caementicium), semicircular arches, long-distance aqueducts, and civil law systems whose legal principles still underpin modern jurisprudence.',
    historicalContext:
      'Spanning the Pax Romana from Augustus through Late Antiquity, Roman engineering sustained cities of over a million inhabitants.',
    keyDevelopments: [
      {
        title: 'Hydraulic Concrete & Vaulting',
        dateLabel: 'c. 1st century BCE – 2nd century CE',
        description:
          'Volcanic pozzolana ash mixed with lime created durable concrete capable of setting underwater and spanning monumental domes.'
      },
      {
        title: 'Imperial Road & Aqueduct Network',
        dateLabel: 'c. 312 BCE – 3rd century CE',
        description:
          'Over 80,000 km of paved arterial highways and gravity-fed stone aqueducts linked Britain to Mesopotamia.'
      },
      {
        title: 'Roman Civil Law',
        dateLabel: 'Twelve Tables to Corpus Juris Civilis',
        description:
          'Written contracts, property rights, and standardized municipal administration unified diverse provinces.'
      }
    ],
    sources: [
      'Parco Archeologico del Colosseo — Rome',
      'Frontinus, De Aquaeductu (On the Water Supply of Rome)',
      'Mary Beard, SPQR: A History of Ancient Rome'
    ],
    atmosphere: {
      skyTop: '#2b4c7e',
      skyHorizon: '#e5b887',
      skyBottom: '#9c7350',
      fogColor: '#cfa57c',
      fogDensity: 0.011,
      keyLightColor: '#ffe4c4',
      keyLightIntensity: 2.5,
      keyLightPosition: [20, 21, 14],
      hemiSkyColor: '#fed7aa',
      hemiGroundColor: '#78553a',
      hemiIntensity: 0.95,
      rimLightColor: '#fb923c',
      rimLightIntensity: 1.0,
      accentHex: '#e11d48',
      particleColor: '#fde68a',
      particleBehavior: 'dust',
      ambientSound: 'rome',
      cameraPosition: [13, 7.2, 18.5],
      cameraTarget: [0, 2.4, -1.5]
    },
    comparison: {
      architecture: 'Arched concrete amphitheaters, vaulted basilicas, triumphal arches, and multi-story insulae.',
      technology: 'Pozzolanic concrete, watermills, crane treadwheels, surgical instruments, and hypocaust heating.',
      government: 'Transitioned from aristocratic Republic to Principate Empire backed by professional legions.',
      dailyLife: 'Public baths, forum markets, patron-client networks, and state-subsidized grain distributions.',
      engineering: 'Gravity-graded aqueducts, multi-layered stone roads, and retractable canvas awnings (velarium).',
      culture: 'Latin literature, codified law, gladiatorial spectacles, and cosmopolitan religious syncretism.'
    },
    objects: [
      {
        id: 'rome-colosseum',
        eraId: 'rome',
        name: 'Flavian Amphitheatre (Colosseum)',
        category: 'Imperial Architecture',
        dateLabel: '72 – 80 CE',
        epistemicStatus: 'documented',
        summary: 'Four-tiered travertine and concrete elliptical arena seating 50,000+ spectators.',
        significance:
          'Engineered with 80 radial vomitoria stairwells for rapid crowd circulation and a complex subterranean hypogeum of hoists and trapdoors.',
        details: [
          'Combines Tuscan, Ionic, and Corinthian engaged half-columns across its stacked arcades.',
          'Top-tier wooden masts supported the sailcloth velarium sunshade operated by imperial sailors.'
        ],
        sourceReference: 'Parco Archeologico del Colosseo — Architectural Monograph',
        relatedIds: ['greece-parthenon', 'rome-aqueduct'],
        worldPosition: [-4.8, 0, -5.2],
        focusOffset: [6.2, 4.5, 9.8]
      },
      {
        id: 'rome-aqueduct',
        eraId: 'rome',
        name: 'Double-Tier Stone Aqueduct',
        category: 'Civil Engineering',
        dateLabel: 'c. 19 BCE – 52 CE',
        epistemicStatus: 'documented',
        summary: 'Gravity-fed arched arcade carrying fresh spring water across valleys to urban fountains.',
        significance:
          'Rome’s eleven aqueducts delivered roughly one million cubic meters of water daily—powering public baths, fountains, and flour mills.',
        details: [
          'Maintained a continuous gentle gradient (often ~1:2000) surveyed with the chorobates water level.',
          'Watertight opus signinum mortar lined the top specus channel.'
        ],
        sourceReference: 'Frontinus, De Aquaeductu Urbis Romae',
        relatedIds: ['rome-colosseum', 'industrial-viaduct'],
        worldPosition: [5.5, 0, -4.8],
        focusOffset: [-4.2, 4.0, 7.6]
      },
      {
        id: 'rome-arch',
        eraId: 'rome',
        name: 'Imperial Triumphal Arch',
        category: 'Civic Monument',
        dateLabel: 'c. 81 – 315 CE',
        epistemicStatus: 'documented',
        summary: 'Freestanding marble-clad ceremonial gateway commemorating civic and military milestones.',
        significance:
          'Spread Roman monumental iconography across the empire and directly inspired neoclassical monuments centuries later.',
        details: [
          'Attic inscription frieze records senatorial decrees in incised Latin capitals.',
          'Barrel-vaulted central passage framed by fluted composite columns.'
        ],
        sourceReference: 'Soprintendenza Speciale di Roma — Forum Romanum Inventory',
        relatedIds: ['egypt-obelisk', 'rome-legion'],
        worldPosition: [-6.4, 0, 4.4],
        focusOffset: [3.6, 2.8, 5.4]
      },
      {
        id: 'rome-legion',
        eraId: 'rome',
        name: 'Legionary Standard & Scutum Rack',
        category: 'Military Organization',
        dateLabel: '1st – 2nd century CE',
        epistemicStatus: 'documented',
        summary: 'Curved laminated-wood scutum shield, iron pilum javelins, and bronze eagle aquila standard.',
        significance:
          'Professional standing legions doubled as frontier road-builders, bridge engineers, and surveyors during peacetime.',
        details: [
          'Lorica segmentata articulated iron strip armor balanced mobility with torso protection.',
          'Paved military roads enabled rapid communication across three continents.'
        ],
        scholarlyNote:
          'Historians continue to debate the relative weight of economic strain, political fragmentation, and migration pressures in the Western Empire’s 5th-century transformation.',
        sourceReference: 'Vindolanda Tablets & Trajan’s Column Relief Archive',
        relatedIds: ['rome-arch', 'medieval-armory'],
        worldPosition: [4.2, 0, 5.0],
        focusOffset: [-2.4, 2.0, 4.2]
      }
    ]
  },
  {
    id: 'medieval',
    order: 5,
    name: 'Medieval Europe',
    shortName: 'Medieval',
    epoch: 'Post-Classical',
    startYear: 1000,
    endYear: 1450,
    dateLabel: 'c. 1000 – 1450 CE',
    location: 'Fortified Shire & Guild Town',
    epistemicStatus: 'documented',
    tagline: 'Concentric stone castles, craft guilds, monastic scriptoria, and early universities.',
    overview:
      'Far from a stagnant era, the High and Late Middle Ages witnessed an agricultural revolution, the rise of autonomous chartered towns and craft guilds, cathedral engineering, water- and wind-powered mills, and the founding of Europe’s oldest universities.',
    historicalContext:
      'Feudal land tenure coexisted with expanding long-distance trade leagues, Gothic stonework, and Arabic-to-Latin scholarly translations.',
    keyDevelopments: [
      {
        title: 'Concentric Castles & Guild Towns',
        dateLabel: '11th – 14th century CE',
        description:
          'Thick masonry curtain walls, cylindrical flanking towers, and fortified gatehouses anchored regional defense and market charters.'
      },
      {
        title: 'Rise of Universities',
        dateLabel: '1088 CE onward (Bologna, Paris, Oxford)',
        description:
          'Self-governing scholarly guilds codified degrees, disputation, and preservation of classical and Islamic natural philosophy.'
      },
      {
        title: 'Watermills & Heavy Plows',
        dateLabel: '10th – 13th century CE',
        description:
          'Three-field crop rotation, horse collars, and overshot waterwheels multiplied agrarian and ironworking output.'
      }
    ],
    sources: [
      'Historic England & Cadw — Medieval Castles Architectural Surveys',
      'The British Library — Illuminated Manuscripts Collection',
      'Jacques Le Goff, Medieval Civilization'
    ],
    atmosphere: {
      skyTop: '#2c3e50',
      skyHorizon: '#8ca0ab',
      skyBottom: '#435048',
      fogColor: '#7a8e94',
      fogDensity: 0.016,
      keyLightColor: '#e2e8f0',
      keyLightIntensity: 2.0,
      keyLightPosition: [14, 20, 12],
      hemiSkyColor: '#cbd5e1',
      hemiGroundColor: '#3f4a3c',
      hemiIntensity: 1.0,
      rimLightColor: '#94a3b8',
      rimLightIntensity: 0.9,
      accentHex: '#94a3b8',
      particleColor: '#e2e8f0',
      particleBehavior: 'mist',
      ambientSound: 'medieval',
      cameraPosition: [12.5, 7.0, 17.5],
      cameraTarget: [0, 2.5, -1]
    },
    comparison: {
      architecture: 'Crenellated stone keeps, vaulted Gothic cathedrals, and half-timbered guild halls.',
      technology: 'Mechanical escapement clocks, windmills, blast furnaces, spectacles, and parchment codices.',
      government: 'Decentralized feudal vassalage balanced by royal charters, guild councils, and Church canon law.',
      dailyLife: 'Seasonal manor farming, weekly market fairs, guild apprenticeships, and parish feast days.',
      engineering: 'Pointed rib vaults, flying buttresses, portcullises, and iron-forged trebuchets.',
      culture: 'Illuminated manuscripts, troubadour poetry, scholasticism, and pilgrimage routes.'
    },
    objects: [
      {
        id: 'medieval-castle',
        eraId: 'medieval',
        name: 'Concentric Stone Keep & Gatehouse',
        category: 'Fortified Architecture',
        dateLabel: 'c. 1280 CE',
        epistemicStatus: 'documented',
        summary: 'Crenellated ashlar keep surrounded by corner drum towers and a twin-turret gatehouse.',
        significance:
          'Cylindrical towers eliminated vulnerable corner angles against mining and siege artillery while serving simultaneously as royal residence, treasury, and administrative court.',
        details: [
          'Crenellations (merlons and embrasures) shielded archers along the parapet wall-walk.',
          'Spiral staircases traditionally wound clockwise upward to favor right-handed defenders.'
        ],
        sourceReference: 'Cadw Welsh Castles Architectural Archive (Conwy & Beaumaris)',
        relatedIds: ['medieval-forge', 'medieval-armory'],
        worldPosition: [-3.5, 0, -5.8],
        focusOffset: [5.5, 4.4, 9.6]
      },
      {
        id: 'medieval-forge',
        eraId: 'medieval',
        name: 'Village Blacksmith Hearth & Anvil',
        category: 'Craft & Metallurgy',
        dateLabel: '13th – 14th century CE',
        epistemicStatus: 'documented',
        summary: 'Charcoal-fired stone forge with leather bellows, horned iron anvil, and quench trough.',
        significance:
          'Blacksmiths were indispensable to every medieval village and castle—forging plowshares, horseshoes, wagon rims, nails, and steel-edged tools.',
        details: [
          'Double-action bellows raised hearth temperatures to forge-weld wrought iron and mild steel.',
          'Urban smiths organized into regulated craft guilds governing quality and apprenticeships.'
        ],
        sourceReference: 'Museum of London — Medieval Ironwork Collection',
        relatedIds: ['medieval-castle', 'industrial-beam'],
        worldPosition: [5.2, 0, 2.6],
        focusOffset: [-2.6, 2.2, 4.4]
      },
      {
        id: 'medieval-manuscript',
        eraId: 'medieval',
        name: 'Monastic Scriptorium Lectern',
        category: 'Knowledge & Literacy',
        dateLabel: 'c. 1320 CE',
        epistemicStatus: 'documented',
        summary: 'Sloped oak reading desk displaying a gilt-illuminated parchment codex.',
        significance:
          'Before movable metal type, scribes painstakingly copied classical, theological, and scientific texts onto calfskin vellum—preserving works that fueled the Renaissance.',
        details: [
          'Gold leaf, lapis lazuli ultramarine, and oak-gall ink produced vibrant, enduring pages.',
          'Transition from scroll to bound codex allowed rapid cross-referencing via index tables.'
        ],
        sourceReference: 'British Library — Digitised Manuscripts Archive',
        relatedIds: ['greece-astrolabe', 'renaissance-press'],
        worldPosition: [-5.4, 0, 4.5],
        focusOffset: [2.4, 2.0, 4.0]
      },
      {
        id: 'medieval-armory',
        eraId: 'medieval',
        name: 'Heraldic Pavilion & Armaments Rack',
        category: 'Warfare & Chivalry',
        dateLabel: 'c. 1380 CE',
        epistemicStatus: 'documented',
        summary: 'Timber rack holding kite shields, longbow stave, polearm, and knightly surcoat banner.',
        significance:
          'Reflects the shift from early mail hauberks toward articulated plate armor alongside the rise of disciplined infantry archers and early gunpowder siegecraft.',
        details: [
          'Heraldic emblems allowed rapid battlefield identification beneath closed helms.',
          'English yew longbows drew over 100 pounds of force in skilled hands.'
        ],
        sourceReference: 'Royal Armouries Museum, Leeds',
        relatedIds: ['rome-legion', 'medieval-castle'],
        worldPosition: [1.2, 0, 6.4],
        focusOffset: [2.6, 2.0, 4.2]
      }
    ]
  },
  {
    id: 'renaissance',
    order: 6,
    name: 'The Renaissance',
    shortName: 'Renaissance',
    epoch: 'Post-Classical',
    startYear: 1400,
    endYear: 1600,
    dateLabel: 'c. 1400 – 1600 CE',
    location: 'Florentine Piazza & Bottega',
    epistemicStatus: 'documented',
    tagline: 'Linear perspective, movable-type printing, empirical science, and humanist rebirth.',
    overview:
      'Radiating from northern Italian banking and mercantile republics across Europe, the Renaissance united classical humanism with observational science, anatomical art, double-entry accounting, and the transformative explosion of printed books.',
    historicalContext:
      'Fueled by trade across the Mediterranean and preserved Greek/Arabic scholarship, workshops (botteghe) fused engineering, architecture, painting, and optical mathematics.',
    keyDevelopments: [
      {
        title: 'Movable-Type Printing Press',
        dateLabel: 'c. 1440 – 1455 CE',
        description:
          'Johannes Gutenberg’s metal-alloy movable type and oil-based ink press slashed book costs and accelerated Europe’s scientific revolution.'
      },
      {
        title: 'Brunelleschi’s Dome & Linear Perspective',
        dateLabel: '1415 – 1436 CE',
        description:
          'Geometrical vanishing-point perspective transformed painting while self-supporting herringbone brick masonry crowned Florence’s cathedral.'
      },
      {
        title: 'Heliocentric & Empirical Astronomy',
        dateLabel: '1543 – 1610 CE',
        description:
          'Copernicus, Tycho Brahe, and Galileo replaced purely speculative cosmology with telescopic observation and mathematical law.'
      }
    ],
    sources: [
      'Museo Galileo, Florence — Historical Scientific Instruments',
      'Opera di Santa Maria del Fiore — Brunelleschi Dome Archive',
      'Gutenberg-Museum, Mainz — Early Printing Collection'
    ],
    atmosphere: {
      skyTop: '#2f456e',
      skyHorizon: '#f1c28a',
      skyBottom: '#a66b46',
      fogColor: '#dfb486',
      fogDensity: 0.009,
      keyLightColor: '#ffdfb0',
      keyLightIntensity: 2.5,
      keyLightPosition: [18, 17, 15],
      hemiSkyColor: '#fde68a',
      hemiGroundColor: '#7c2d12',
      hemiIntensity: 0.95,
      rimLightColor: '#f59e0b',
      rimLightIntensity: 1.0,
      accentHex: '#d97706',
      particleColor: '#fef08a',
      particleBehavior: 'embers',
      ambientSound: 'renaissance',
      cameraPosition: [11.5, 6.5, 17],
      cameraTarget: [0, 2.5, -1]
    },
    comparison: {
      architecture: 'Symmetric stone palazzi, classical round arches, proportional loggias, and ribbed masonry domes.',
      technology: 'Movable metal type, compound optical lenses, mechanical flying sketches, and precision horology.',
      government: 'Mercantile city-republics, princely courts, and consolidating dynastic monarchies.',
      dailyLife: 'Artisan guild workshops, banking houses, civic festivals, and burgeoning print literacy.',
      engineering: 'Herringbone self-supporting vaulting, geared hoists, and canal lock gates.',
      culture: 'Civic humanism, oil portraiture, polyphonic music, and anatomical dissection.'
    },
    objects: [
      {
        id: 'renaissance-dome',
        eraId: 'renaissance',
        name: 'Octagonal Ribbed Cathedral Dome',
        category: 'Architectural Breakthrough',
        dateLabel: '1420 – 1436 CE',
        epistemicStatus: 'documented',
        summary: 'Double-shell octagonal terracotta cupola crowned by a marble lantern.',
        significance:
          'Filippo Brunelleschi spanned 45 meters without temporary wooden centering by laying bricks in interlocking herringbone rings and designing geared ox-driven hoists.',
        details: [
          'Inner structural dome and lighter outer weather shell reduce dead weight.',
          'Stone and iron tension chains resist outward hoop thrust.'
        ],
        sourceReference: 'Opera di Santa Maria del Fiore — Brunelleschi Engineering Archive',
        relatedIds: ['rome-colosseum', 'renaissance-davinci'],
        worldPosition: [-3.5, 0, -5.5],
        focusOffset: [5.5, 4.8, 9.2]
      },
      {
        id: 'renaissance-press',
        eraId: 'renaissance',
        name: 'Gutenberg Wooden Screw Press',
        category: 'Communication Revolution',
        dateLabel: 'c. 1450 CE',
        epistemicStatus: 'documented',
        summary: 'Heavy oak frame housing a wooden screw platen, ink balls, and cast-metal type tray.',
        significance:
          'Within fifty years of Gutenberg’s Mainz workshop, over 20 million books circulated across Europe—standardizing scientific diagrams, maps, and vernacular literacy.',
        details: [
          'Lead-tin-antimony alloy allowed durable, crisp, reusable individual letters.',
          'Viscous linseed-soot ink adhered cleanly to metal type.'
        ],
        sourceReference: 'Gutenberg-Museum Mainz — Printing Technology Archive',
        relatedIds: ['medieval-manuscript', 'modern-supercomputer'],
        worldPosition: [5.2, 0, 2.2],
        focusOffset: [-2.6, 2.2, 4.2]
      },
      {
        id: 'renaissance-davinci',
        eraId: 'renaissance',
        name: 'Da Vinci Mechanical & Wing Bench',
        category: 'Engineering & Invention',
        dateLabel: 'c. 1488 – 1505 CE',
        epistemicStatus: 'documented',
        summary: 'Artisan workbench featuring articulated timber wing-spar studies and wooden gear trains.',
        significance:
          'Leonardo da Vinci’s codices bridged anatomy, fluid dynamics, and mechanical kinematics—documenting gear ratios, ball bearings, and aerodynamic lift observations.',
        details: [
          'Human-powered ornithopters could not overcome power-to-weight limits of muscle, yet the wing-spar studies anticipated modern aeronautical structures.',
          'Da Vinci’s notebooks used mirror-script alongside exploded mechanical perspective drawings.'
        ],
        sourceReference: 'Museo Nazionale Scienza e Tecnologia Leonardo da Vinci, Milan',
        relatedIds: ['renaissance-dome', 'industrial-beam'],
        worldPosition: [-5.2, 0, 4.0],
        focusOffset: [2.8, 2.0, 4.4]
      },
      {
        id: 'renaissance-telescope',
        eraId: 'renaissance',
        name: 'Refracting Brass & Leather Telescope',
        category: 'Scientific Revolution',
        dateLabel: '1609 CE',
        epistemicStatus: 'documented',
        summary: 'Tripod-mounted optical tube following Galileo’s 20x astronomical refractor.',
        significance:
          'Turning polished glass lenses skyward revealed lunar mountains, sunspots, Venusian phases, and four moons orbiting Jupiter—shattering the geocentric cosmos.',
        details: [
          'Objective convex lens paired with a concave eyepiece.',
          'Published rapidly via printed pamphlets in Sidereus Nuncius (1610).'
        ],
        sourceReference: 'Museo Galileo, Florence — Original Galilean Telescopes',
        relatedIds: ['greece-astrolabe', 'modern-rocket'],
        worldPosition: [2.2, 0, 6.2],
        focusOffset: [-2.4, 2.2, 4.2]
      }
    ]
  },
  {
    id: 'industrial',
    order: 7,
    name: 'Industrial Revolution',
    shortName: 'Industrial',
    epoch: 'Modernity',
    startYear: 1760,
    endYear: 1840,
    dateLabel: '1760 – 1840 CE',
    location: 'Ironworks & Railway Yard',
    epistemicStatus: 'documented',
    tagline: 'Coal-fired steam power, mechanized textiles, cast-iron viaducts, and railways.',
    overview:
      'Beginning in mid-18th-century Britain before transforming Europe, North America, and the globe, the Industrial Revolution replaced muscle, wind, and water with coal-powered steam engines—remaking manufacturing, urbanization, global trade, and atmospheric carbon.',
    historicalContext:
      'Rapid mechanization generated unprecedented material output alongside harsh factory labor conditions, child labor reform movements, and sweeping social transformation.',
    keyDevelopments: [
      {
        title: 'Separate-Condenser Steam Engine',
        dateLabel: '1769 – 1776 CE',
        description:
          'James Watt and Matthew Boulton multiplied steam efficiency, freeing factories from riverside waterwheels.'
      },
      {
        title: 'Steam Locomotives & Public Railways',
        dateLabel: '1804 – 1830 CE',
        description:
          'Richard Trevithick and George Stephenson’s Rocket inaugurated high-speed overland passenger and freight transport.'
      },
      {
        title: 'Mechanized Spinning & Weaving',
        dateLabel: '1764 – 1785 CE',
        description:
          'Spinning jennies, water frames, and power looms concentrated textile production into multi-story brick mills.'
      }
    ],
    sources: [
      'Science Museum Group Collection, London — Watt & Stephenson Archives',
      'Ironbridge Gorge Museums — Early Industrial Metallurgy',
      'Robert C. Allen, The British Industrial Revolution in Global Perspective'
    ],
    atmosphere: {
      skyTop: '#262b33',
      skyHorizon: '#78716c',
      skyBottom: '#332f2c',
      fogColor: '#5c5852',
      fogDensity: 0.019,
      keyLightColor: '#fed7aa',
      keyLightIntensity: 2.1,
      keyLightPosition: [16, 16, 12],
      hemiSkyColor: '#9ca3af',
      hemiGroundColor: '#44403c',
      hemiIntensity: 0.9,
      rimLightColor: '#f97316',
      rimLightIntensity: 1.3,
      accentHex: '#ea580c',
      particleColor: '#d6d3d1',
      particleBehavior: 'steam',
      ambientSound: 'industrial',
      cameraPosition: [12.5, 6.2, 17],
      cameraTarget: [0, 2.2, 0]
    },
    comparison: {
      architecture: 'Load-bearing brick textile mills, cast-iron columns, glass train sheds, and arched viaducts.',
      technology: 'Rotative steam engines, blast furnaces, precision lathes, gas lighting, and iron rails.',
      government: 'Parliamentary industrial capitalism, early factory reform acts, and expanding trade empires.',
      dailyLife: 'Clock-regulated shift labor, rapid urbanization, rail travel, and rising working-class organizing.',
      engineering: 'High-pressure steam boilers, wrought-iron bridges, and interchangeable machine parts.',
      culture: 'Print journalism, Romanticism’s critique of smokestacks, and international industrial expositions.'
    },
    objects: [
      {
        id: 'industrial-locomotive',
        eraId: 'industrial',
        name: 'Early Steam Locomotive & Tender',
        category: 'Rail Transport',
        dateLabel: 'c. 1829 CE',
        epistemicStatus: 'documented',
        summary: 'Horizontal multi-tubular boiler locomotive with tall chimney, piston rods, and flanged iron wheels.',
        significance:
          'Compressed overland travel times from days to hours, standardizing national railway timetables and integrating regional markets.',
        details: [
          'Inspired by Stephenson’s Rocket, pairing a multi-tube boiler with a blastpipe exhaust draft.',
          'Rolled iron rails reduced rolling friction dramatically compared to horse-drawn roads.'
        ],
        sourceReference: 'National Railway Museum, York — Stephenson Archive',
        relatedIds: ['industrial-beam', 'industrial-viaduct'],
        worldPosition: [-2.8, 0, 3.8],
        focusOffset: [4.8, 2.8, 6.2]
      },
      {
        id: 'industrial-beam',
        eraId: 'industrial',
        name: 'Watt Oscillating Beam Steam Engine',
        category: 'Prime Mover',
        dateLabel: 'c. 1788 CE',
        epistemicStatus: 'documented',
        summary: 'Cast-iron walking beam linking vertical steam cylinder to a rotating flywheel and centrifugal governor.',
        significance:
          'Converted coal heat into continuous rotary shaft power—driving textile line shafts, mine pumps, and iron rolling mills.',
        details: [
          'Separate condenser kept the main cylinder hot, cutting coal consumption by roughly 75%.',
          'Flyball centrifugal governor automatically throttled steam to maintain steady RPM.'
        ],
        sourceReference: 'Science Museum, London — Boulton & Watt Engine Collection',
        relatedIds: ['medieval-forge', 'industrial-locomotive'],
        worldPosition: [5.4, 0, 1.5],
        focusOffset: [-3.2, 2.8, 5.2]
      },
      {
        id: 'industrial-mill',
        eraId: 'industrial',
        name: 'Brick Textile Mill & Smokestack',
        category: 'Factory Production',
        dateLabel: 'c. 1810 CE',
        epistemicStatus: 'documented',
        summary: 'Multi-story red-brick manufactory with tall chimney stack and belt-driven interior floors.',
        significance:
          'Centralized mechanized spinning and weaving under factory discipline, transforming rural cottage economies into dense industrial towns.',
        details: [
          'Cast-iron interior columns minimized fire risk compared to timber framing.',
          'Factory Acts of the 1830s–1840s slowly curtailed child labor and 14-hour shifts.'
        ],
        sourceReference: 'Derwent Valley Mills UNESCO World Heritage Archive',
        relatedIds: ['industrial-beam', 'worldwar-bombe'],
        worldPosition: [-5.8, 0, -5.2],
        focusOffset: [5.0, 3.6, 8.2]
      },
      {
        id: 'industrial-viaduct',
        eraId: 'industrial',
        name: 'Cast-Iron & Masonry Rail Viaduct',
        category: 'Civil Infrastructure',
        dateLabel: 'c. 1838 CE',
        epistemicStatus: 'documented',
        summary: 'Multi-arch masonry and iron bridge carrying twin rail tracks across the canal valley.',
        significance:
          'Allowed heavy steam trains to traverse uneven terrain at near-level grades, echoing Roman aqueduct engineering on an industrial scale.',
        details: [
          'Combined brick masonry piers with bolted cast-iron deck girders.',
          'Enabled uninterrupted coal and freight corridors between coalfields and ports.'
        ],
        sourceReference: 'Institution of Civil Engineers Historical Collection',
        relatedIds: ['rome-aqueduct', 'industrial-locomotive'],
        worldPosition: [4.2, 0, -5.8],
        focusOffset: [-4.0, 3.2, 7.2]
      }
    ]
  },
  {
    id: 'worldwar',
    order: 8,
    name: 'World War Era',
    shortName: 'World Wars',
    epoch: 'Modernity',
    startYear: 1914,
    endYear: 1945,
    dateLabel: '1914 – 1945 CE',
    location: 'Mid-Century Command & Civic Square',
    epistemicStatus: 'documented',
    tagline: 'Global conflict, cryptanalysis, radar, and the forging of international peace institutions.',
    overview:
      'The two World Wars reshaped geopolitics, civilian society, and scientific research on an unprecedented global scale—claiming tens of millions of lives while accelerating radio communications, radar, aviation, antibiotics, and early electronic computation, ultimately leading to the founding of the United Nations.',
    historicalContext:
      'Presented with historical gravity: examining technological mobilization, codebreaking, civilian endurance, and the human cost of industrial total war without glorifying conflict.',
    keyDevelopments: [
      {
        title: 'Cryptanalysis & Early Computing',
        dateLabel: '1939 – 1945 CE',
        description:
          'Polish, British, and Allied mathematicians at Bletchley Park built electromechanical Bombes and Colossus machines to decipher Axis radio traffic.'
      },
      {
        title: 'Radar & Cavity Magnetron',
        dateLabel: '1935 – 1944 CE',
        description:
          'Radio detection and ranging protected coastal cities from night raids and later revolutionized civilian aviation safety and meteorology.'
      },
      {
        title: 'Medical & Humanitarian Turning Points',
        dateLabel: '1941 – 1948 CE',
        description:
          'Mass penicillin production saved millions of lives, while post-war reconstruction birthed the United Nations and the Universal Declaration of Human Rights.'
      }
    ],
    sources: [
      'Imperial War Museums, London — Historical Research Archive',
      'Bletchley Park Trust — Cryptanalysis & Colossus Records',
      'United Nations Dag Hammarskjöld Library — Founding Charter Archives'
    ],
    atmosphere: {
      skyTop: '#171c26',
      skyHorizon: '#475569',
      skyBottom: '#1e293b',
      fogColor: '#334155',
      fogDensity: 0.018,
      keyLightColor: '#cbd5e1',
      keyLightIntensity: 1.8,
      keyLightPosition: [12, 18, 12],
      hemiSkyColor: '#94a3b8',
      hemiGroundColor: '#1e293b',
      hemiIntensity: 0.85,
      rimLightColor: '#60a5fa',
      rimLightIntensity: 1.0,
      accentHex: '#93c5fd',
      particleColor: '#cbd5e1',
      particleBehavior: 'ash',
      ambientSound: 'worldwar',
      cameraPosition: [11.5, 6.2, 16.5],
      cameraTarget: [0, 2.2, -0.5]
    },
    comparison: {
      architecture: 'Art Deco civic buildings, reinforced concrete bunkers, steel-truss radio towers, and stone memorials.',
      technology: 'Electromechanical cipher machines, microwave radar, pressurized aircraft, penicillin, and early computers.',
      government: 'Total-war state mobilization leading to the United Nations and post-war decolonization.',
      dailyLife: 'Rationing, blackout curtains, women entering heavy industry, and radio news broadcasts.',
      engineering: 'Modular Liberty ship welding, cavity magnetrons, and high-altitude aerodynamics.',
      culture: 'Documentary photojournalism, wartime radio solidarity, and post-war human rights charters.'
    },
    objects: [
      {
        id: 'worldwar-radar',
        eraId: 'worldwar',
        name: 'Coastal Early-Warning Radar Tower',
        category: 'Defensive Technology',
        dateLabel: '1940 – 1944 CE',
        epistemicStatus: 'documented',
        summary: 'Lattice steel mast topped by a rotating parabolic microwave radar dish.',
        significance:
          'Early warning radar networks gave defenders critical minutes to alert civilians to shelters and coordinate air defense, later becoming essential for civilian air traffic control.',
        details: [
          'Powered by the 1940 Randall-Boot cavity magnetron generating high-power centimeter wavelengths.',
          'Operators tracked faint cathode-ray oscilloscope echoes across coastal sectors.'
        ],
        sourceReference: 'Imperial War Museum & Bawdsey Radar Archive',
        relatedIds: ['worldwar-bombe', 'modern-dish'],
        worldPosition: [-4.8, 0, -4.6],
        focusOffset: [4.2, 3.8, 7.6]
      },
      {
        id: 'worldwar-bombe',
        eraId: 'worldwar',
        name: 'Cryptanalytic Rotor Desk & Radio',
        category: 'Information & Codebreaking',
        dateLabel: '1939 – 1945 CE',
        epistemicStatus: 'documented',
        summary: 'Electromechanical rotor cipher unit paired with a shortwave vacuum-tube receiver.',
        significance:
          'Building on foundational Polish cipher breakthroughs by Marian Rejewski, Alan Turing and Gordon Welchman’s Bletchley Park team helped shorten the conflict and catalyzed electronic computer science.',
        details: [
          'Automated logical elimination of rotor settings across thousands of combinations per hour.',
          'Directly preceded programmable digital machines like Colossus (1943).'
        ],
        sourceReference: 'Bletchley Park Trust — Station X Official Archive',
        relatedIds: ['worldwar-radar', 'modern-supercomputer'],
        worldPosition: [4.6, 0, 2.8],
        focusOffset: [-2.4, 2.0, 4.2]
      },
      {
        id: 'worldwar-memorial',
        eraId: 'worldwar',
        name: 'Cenotaph & Civilian Peace Memorial',
        category: 'Human Impact & Memory',
        dateLabel: '1945 CE',
        epistemicStatus: 'documented',
        summary: 'Monolithic Portland-stone cenotaph honoring the tens of millions of military and civilian lives lost.',
        significance:
          'Global estimates place total World War II fatalities between 70 and 85 million—a sobering reminder that shaped the 1945 UN Charter and modern humanitarian law.',
        details: [
          'The majority of casualties were civilians affected by siege, famine, bombing, and genocide.',
          'Led to the 1948 Universal Declaration of Human Rights and Geneva Conventions expansion.'
        ],
        sourceReference: 'United Nations Archives & Holocaust Memorial Museum Historical Records',
        relatedIds: ['worldwar-archive', 'modern-rocket'],
        worldPosition: [0, 0, -1.5],
        focusOffset: [3.2, 2.6, 5.6]
      },
      {
        id: 'worldwar-archive',
        eraId: 'worldwar',
        name: 'Civil Defense & Medical Dispatch Post',
        category: 'Home Front & Medicine',
        dateLabel: '1942 – 1945 CE',
        epistemicStatus: 'documented',
        summary: 'Sandbagged municipal dispatch kiosk containing penicillin refrigeration and ration ledgers.',
        significance:
          'Civilian mobilization, rationing boards, and industrial mass-production of penicillin transformed public health and post-war welfare states.',
        details: [
          'Deep-fermentation penicillin production scaled from scarce lab samples in 1941 to millions of doses by 1944.',
          'Women operated factories, transport networks, radar plots, and cryptanalytic stations.'
        ],
        sourceReference: 'National WWII Museum & Wellcome Collection Medical History',
        relatedIds: ['worldwar-memorial', 'modern-collider'],
        worldPosition: [-4.6, 0, 4.4],
        focusOffset: [2.6, 2.0, 4.4]
      }
    ]
  },
  {
    id: 'modern',
    order: 9,
    name: 'The Modern World',
    shortName: 'Modern',
    epoch: 'Modernity',
    startYear: 1960,
    endYear: 2026,
    dateLabel: '1960 – 2026 CE',
    location: 'Global Metropolis & Spaceport',
    epistemicStatus: 'documented',
    tagline: 'Microprocessors, orbital spaceflight, global fiber networks, and genomic medicine.',
    overview:
      'In less than a human lifetime, integrated circuits, orbital satellites, packet-switched internet protocols, and molecular biology interconnected eight billion people—sending probes beyond the solar system while confronting climate transition and rapid artificial intelligence.',
    historicalContext:
      'Spanning the Space Race, the Digital Revolution, and contemporary clean-energy and biomedical breakthroughs.',
    keyDevelopments: [
      {
        title: 'Microelectronics & The Internet',
        dateLabel: '1969 – Present',
        description:
          'ARPANET, TCP/IP, the World Wide Web, and billion-transistor silicon chips created real-time planetary communication.'
      },
      {
        title: 'Space Exploration & Orbital Satellites',
        dateLabel: '1957 – Present',
        description:
          'Apollo lunar landings, Hubble/JWST space telescopes, reusable boosters, and GPS navigation transformed science and daily life.'
      },
      {
        title: 'Genomics & mRNA Medicine',
        dateLabel: '2003 – Present',
        description:
          'Human genome sequencing, CRISPR gene editing, and mRNA vaccines opened precision molecular therapeutics.'
      }
    ],
    sources: [
      'NASA History Division & European Space Agency Archives',
      'Computer History Museum, Mountain View',
      'CERN Document Server & Intergovernmental Panel on Climate Change (IPCC)'
    ],
    atmosphere: {
      skyTop: '#0b1d3a',
      skyHorizon: '#38bdf8',
      skyBottom: '#0f172a',
      fogColor: '#1e3a5f',
      fogDensity: 0.01,
      keyLightColor: '#f8fafc',
      keyLightIntensity: 2.3,
      keyLightPosition: [18, 22, 16],
      hemiSkyColor: '#7dd3fc',
      hemiGroundColor: '#1e293b',
      hemiIntensity: 1.0,
      rimLightColor: '#38bdf8',
      rimLightIntensity: 1.4,
      accentHex: '#06b6d4',
      particleColor: '#7dd3fc',
      particleBehavior: 'data',
      ambientSound: 'modern',
      cameraPosition: [12.5, 7.5, 18.5],
      cameraTarget: [0, 2.6, -1]
    },
    comparison: {
      architecture: 'Steel-and-glass supertall towers, cable-stayed bridges, and modular prefabricated campuses.',
      technology: 'Nanometer silicon processors, fiber-optic undersea cables, reusable orbital rockets, and MRI/CRISPR.',
      government: 'Nation-states linked by multilateral treaties, digital governance, and globalized supply chains.',
      dailyLife: 'Instantaneous smartphone access, urban transit, remote knowledge work, and global media.',
      engineering: 'Aerodynamic composite structures, lithium-ion storage, and superconducting magnets.',
      culture: 'Globalized digital arts, open-source collaboration, and universal scientific literacy.'
    },
    objects: [
      {
        id: 'modern-rocket',
        eraId: 'modern',
        name: 'Reusable Orbital Launch Vehicle',
        category: 'Space Exploration',
        dateLabel: '1969 – 2026 CE',
        epistemicStatus: 'documented',
        summary: 'Multi-stage launch rocket beside a steel umbilical service gantry.',
        significance:
          'From the Saturn V that carried Apollo 11 astronauts to the Moon to modern propulsively landing boosters, orbital rocketry unlocked weather forecasting, Earth observation, and deep-space telescopes.',
        details: [
          'Propulsive first-stage booster recovery drastically lowered cost per kilogram to low Earth orbit.',
          'Supports orbital constellations, climate satellites, and crewed space stations.'
        ],
        sourceReference: 'NASA History Office & Smithsonian National Air and Space Museum',
        relatedIds: ['renaissance-telescope', 'future-elevator'],
        worldPosition: [-5.5, 0, -5.2],
        focusOffset: [4.8, 4.6, 8.8]
      },
      {
        id: 'modern-supercomputer',
        eraId: 'modern',
        name: 'Exascale Compute & Fiber Array',
        category: 'Computing & Internet',
        dateLabel: '1970s – 2026 CE',
        epistemicStatus: 'documented',
        summary: 'Liquid-cooled high-density compute monoliths linked by illuminated optical fiber conduits.',
        significance:
          'Modern exascale clusters perform over a quintillion calculations per second—modeling protein folding, climate dynamics, and large-scale neural networks.',
        details: [
          'Built atop decades of CMOS miniaturization from the 1971 Intel 4004 onward.',
          'Subsea fiber-optic cables carry over 98% of intercontinental internet traffic.'
        ],
        sourceReference: 'Computer History Museum & Oak Ridge Leadership Computing Facility',
        relatedIds: ['worldwar-bombe', 'future-quantum'],
        worldPosition: [4.8, 0, 2.6],
        focusOffset: [-2.6, 2.2, 4.4]
      },
      {
        id: 'modern-dish',
        eraId: 'modern',
        name: 'Deep Space Telemetry Dish',
        category: 'Global Communications',
        dateLabel: '1963 – Present',
        epistemicStatus: 'documented',
        summary: 'Steerable parabolic dish receiving faint microwave signals from planetary spacecraft.',
        significance:
          'Networks like NASA’s Deep Space Network maintain continuous contact with Voyager, Mars rovers, and the James Webb Space Telescope across billions of kilometers.',
        details: [
          'Cryogenically cooled low-noise amplifiers detect signals weaker than a billionth of a watt.',
          'Three longitudinal stations worldwide ensure 24-hour sky coverage as Earth rotates.'
        ],
        sourceReference: 'NASA Jet Propulsion Laboratory — Deep Space Network Archive',
        relatedIds: ['worldwar-radar', 'future-probe'],
        worldPosition: [5.4, 0, -4.6],
        focusOffset: [-3.4, 2.8, 5.6]
      },
      {
        id: 'modern-collider',
        eraId: 'modern',
        name: 'Superconducting Collider Ring',
        category: 'Fundamental Physics',
        dateLabel: '2008 – Present',
        epistemicStatus: 'documented',
        summary: 'Scale cutaway of a superconducting dipole magnet ring and particle detector.',
        significance:
          'Accelerators like CERN’s Large Hadron Collider confirmed the Higgs boson in 2012, probing the fundamental structure of matter and also birthing the World Wide Web in 1989 for scientific data sharing.',
        details: [
          'Niobium-titanium superconducting magnets operate at 1.9 Kelvin using liquid helium.',
          'Protons collide at 99.999999% the speed of light.'
        ],
        sourceReference: 'CERN Scientific Information Service — Geneva',
        relatedIds: ['worldwar-archive', 'future-tokamak'],
        worldPosition: [-4.2, 0, 4.6],
        focusOffset: [2.8, 2.2, 4.6]
      }
    ]
  },
  {
    id: 'future',
    order: 10,
    name: 'Speculative Future',
    shortName: 'Future',
    epoch: 'Speculative',
    startYear: 2100,
    endYear: 2300,
    dateLabel: '2100+ CE · Speculative Projection',
    location: 'Biophilic Arcology & Orbital Ring',
    epistemicStatus: 'speculative',
    tagline: 'Projected trajectories in fusion power, regenerative cities, and cislunar infrastructure.',
    overview:
      'Important distinction: unlike preceding eras, this destination does not represent documented history. It presents an evidence-grounded projection of emerging 21st-century engineering—combining net-zero biophilic urbanism, magnetic confinement fusion, and orbital logistics.',
    historicalContext:
      'All speculative projections are explicitly flagged so visitors clearly separate documented historical record from scientific foresight.',
    keyDevelopments: [
      {
        title: 'Magnetic Confinement Fusion',
        dateLabel: 'Speculative Horizon',
        description:
          'Building on ITER and compact high-temperature superconducting tokamaks toward abundant carbon-free baseload energy.'
      },
      {
        title: 'Biophilic Regenerative Cities',
        dateLabel: 'Speculative Horizon',
        description:
          'Closed-loop water reclamation, vertical urban forestry, mass timber-composite skyscrapers, and autonomous transit.'
      },
      {
        title: 'Cislunar & Orbital Infrastructure',
        dateLabel: 'Speculative Horizon',
        description:
          'In-space solar harvesting, lunar water-ice propellant depots, and autonomous planetary exploration swarms.'
      }
    ],
    sources: [
      'ITER Organization — Fusion Energy Engineering Specifications (Current Baseline)',
      'ESA & NASA Moon-to-Mars Architecture Concept Studies (Speculative Projections)'
    ],
    atmosphere: {
      skyTop: '#081229',
      skyHorizon: '#2dd4bf',
      skyBottom: '#132a3e',
      fogColor: '#164e63',
      fogDensity: 0.011,
      keyLightColor: '#ccfbf1',
      keyLightIntensity: 2.3,
      keyLightPosition: [14, 22, 16],
      hemiSkyColor: '#5eead4',
      hemiGroundColor: '#1e1b4b',
      hemiIntensity: 1.0,
      rimLightColor: '#a78bfa',
      rimLightIntensity: 1.6,
      accentHex: '#2dd4bf',
      particleColor: '#99f6e4',
      particleBehavior: 'orbital',
      ambientSound: 'future',
      cameraPosition: [13, 8.0, 19],
      cameraTarget: [0, 3.0, -1]
    },
    comparison: {
      architecture: 'Biophilic terraced arcologies integrating solar skins, vertical farms, and passive cooling.',
      technology: 'High-temperature superconducting fusion, fault-tolerant quantum processors, and autonomous robotics.',
      government: 'Projected planetary climate coordination, orbital traffic treaties, and algorithmic civic utilities.',
      dailyLife: 'Post-scarcity clean energy, autonomous mobility, and restored urban-ecological corridors (speculative).',
      engineering: 'Carbon-nanotube composites, closed-loop life support, and cislunar manufacturing.',
      culture: 'Multi-generational ecological stewardship and interplanetary scientific collaboration (speculative).'
    },
    objects: [
      {
        id: 'future-tokamak',
        eraId: 'future',
        name: 'Compact Fusion Tokamak Core',
        category: 'Speculative Energy',
        dateLabel: '2100+ CE (Projected)',
        epistemicStatus: 'speculative',
        summary: 'Toroidal superconducting magnetic chamber confining deuterium-tritium plasma.',
        significance:
          'Represents the projected culmination of current ITER and private HTS magnet research—aiming for clean, dispatchable fusion electricity with zero long-lived fission waste.',
        details: [
          'Uses rare-earth barium copper oxide (REBCO) superconducting coils to shrink reactor volume.',
          'Clearly marked as speculative engineering extrapolating from 2020s fusion milestones.'
        ],
        sourceReference: 'ITER Technical Baseline & MIT Plasma Science Fusion Projections',
        relatedIds: ['facility-core', 'modern-collider'],
        worldPosition: [0, 0, -1.5],
        focusOffset: [3.8, 2.8, 6.2]
      },
      {
        id: 'future-arcology',
        eraId: 'future',
        name: 'Biophilic Vertical Eco-Spire',
        category: 'Speculative Urbanism',
        dateLabel: '2100+ CE (Projected)',
        epistemicStatus: 'speculative',
        summary: 'Terraced mass-timber and photovoltaic tower integrating vertical agriculture and rainwater harvesting.',
        significance:
          'Models how dense cities could function as net-positive ecosystems—sequestering carbon, cooling urban heat islands, and growing local produce.',
        details: [
          'Stepped sky-gardens naturally shade lower facades and filter urban air.',
          'Greywater bio-filtration loops cycle nutrients between residential and botanical levels.'
        ],
        sourceReference: 'UN-Habitat Sustainable Urbanization Foresight Reports',
        relatedIds: ['modern-rocket', 'future-elevator'],
        worldPosition: [-6.0, 0, -5.0],
        focusOffset: [5.2, 4.8, 8.8]
      },
      {
        id: 'future-elevator',
        eraId: 'future',
        name: 'Orbital Anchor & Skyhook Tether',
        category: 'Speculative Space Infrastructure',
        dateLabel: '2200+ CE (Speculative)',
        epistemicStatus: 'speculative',
        summary: 'Equatorial ocean-platform anchor transmitting climbers toward an orbital counterweight ring.',
        significance:
          'While carbon-nanotube tensile strength at planetary scale remains an unsolved materials challenge, space tethers remain a major theoretical benchmark for non-rocket space access.',
        details: [
          'Requires ultra-high tensile strength-to-weight tether materials still under laboratory study.',
          'Powered climbers could lift payloads silently using beamed solar energy.'
        ],
        scholarlyNote:
          'Materials scientists note that defect-free macroscopic carbon nanotubes or boron-nitride fibers are not yet manufacturable at kilometer lengths.',
        sourceReference: 'International Academy of Astronautics — Space Elevator Feasibility Study',
        relatedIds: ['modern-rocket', 'future-probe'],
        worldPosition: [6.0, 0, -4.5],
        focusOffset: [-4.5, 4.2, 8.0]
      },
      {
        id: 'future-quantum',
        eraId: 'future',
        name: 'Fault-Tolerant Quantum Chandelier',
        category: 'Speculative Computing',
        dateLabel: '2050+ CE (Projected)',
        epistemicStatus: 'speculative',
        summary: 'Gold-plated dilution cryostat housing millions of error-corrected logical qubits.',
        significance:
          'Fault-tolerant quantum systems could simulate complex catalysts for atmospheric carbon capture, nitrogen fixation, and room-temperature materials.',
        details: [
          'Suspended multi-stage cooling plates isolate qubits near 10 millikelvin.',
          'Extrapolated directly from contemporary superconducting and trapped-ion architectures.'
        ],
        sourceReference: 'National Academies of Sciences — Quantum Computing Progress & Prospects',
        relatedIds: ['modern-supercomputer', 'future-tokamak'],
        worldPosition: [-4.6, 0, 4.5],
        focusOffset: [2.6, 2.2, 4.4]
      }
    ]
  }
];

export const ERA_MAP: Record<EraId, EraDefinition> = ERAS.reduce(
  (acc, era) => {
    acc[era.id] = era;
    return acc;
  },
  {} as Record<EraId, EraDefinition>
);

export const ALL_OBJECTS: HistoricalObject[] = ERAS.flatMap((era) => era.objects);

export const OBJECT_MAP: Record<string, HistoricalObject> = ALL_OBJECTS.reduce(
  (acc, obj) => {
    acc[obj.id] = obj;
    return acc;
  },
  {} as Record<string, HistoricalObject>
);

export const GUIDED_TOURS: GuidedTour[] = [
  {
    id: 'tour-antiquity',
    title: 'Architects of Antiquity',
    subtitle: 'Monumental stone, marble refinement, and concrete engineering across three ancient empires.',
    durationMinutes: 5,
    steps: [
      {
        eraId: 'egypt',
        objectId: 'egypt-pyramid',
        narration:
          'Begin at Giza (c. 2560 BCE), where rotational teams aligned 2.3 million limestone blocks within four arcminutes of true north.'
      },
      {
        eraId: 'egypt',
        objectId: 'egypt-obelisk',
        narration:
          'Observe how New Kingdom engineers extracted 300-ton red granite monoliths at Aswan and barged them down the Nile.'
      },
      {
        eraId: 'greece',
        objectId: 'greece-parthenon',
        narration:
          'Travel to 5th-century BCE Athens: the Parthenon uses subtle upward curvature so the temple reads as optically straight.'
      },
      {
        eraId: 'rome',
        objectId: 'rome-colosseum',
        narration:
          'Witness Roman concrete and stacked travertine arcades enabling the 50,000-seat Flavian Amphitheatre.'
      },
      {
        eraId: 'rome',
        objectId: 'rome-aqueduct',
        narration:
          'Conclude along the Roman aqueducts—gravity-graded waterways feeding fountains, baths, and grain mills.'
      }
    ]
  },
  {
    id: 'tour-renaissance-industry',
    title: 'Print, Steam & Calculation',
    subtitle: 'Trace the leap from movable type and Renaissance optics to steam locomotion and modern computing.',
    durationMinutes: 5,
    steps: [
      {
        eraId: 'renaissance',
        objectId: 'renaissance-press',
        narration:
          'In the 1450s, Gutenberg’s metal-alloy press sparked an information explosion across Europe.'
      },
      {
        eraId: 'renaissance',
        objectId: 'renaissance-telescope',
        narration:
          'By 1609, Galileo’s refracting telescope turned printed empirical observation toward the moons of Jupiter.'
      },
      {
        eraId: 'industrial',
        objectId: 'industrial-beam',
        narration:
          'James Watt’s separate-condenser steam engine converted coal into continuous rotary factory power.'
      },
      {
        eraId: 'industrial',
        objectId: 'industrial-locomotive',
        narration:
          'Steam locomotives linked industrial cities by iron rail, shrinking overland travel from days to hours.'
      },
      {
        eraId: 'modern',
        objectId: 'modern-supercomputer',
        narration:
          'Arrive in the modern era of exascale silicon clusters and global undersea fiber-optic networks.'
      }
    ]
  },
  {
    id: 'tour-odyssey',
    title: 'The Human Odyssey',
    subtitle: 'Follow humanity’s journey from Pleistocene hearths to orbital launchpads.',
    durationMinutes: 6,
    steps: [
      {
        eraId: 'prehistoric',
        objectId: 'prehistoric-hearth',
        narration:
          'Start beside a Paleolithic riverside hearth—where controlled fire reshaped nutrition, tools, and evening community.'
      },
      {
        eraId: 'prehistoric',
        objectId: 'prehistoric-monolith',
        narration:
          'Inspect ochre rock art recording ecological memory tens of millennia before the earliest writing.'
      },
      {
        eraId: 'medieval',
        objectId: 'medieval-manuscript',
        narration:
          'In medieval scriptoria, scribes preserved classical and philosophical learning on illuminated vellum codices.'
      },
      {
        eraId: 'worldwar',
        objectId: 'worldwar-memorial',
        narration:
          'Reflect at the mid-20th-century peace memorial on the human cost of global war and the birth of the UN Charter.'
      },
      {
        eraId: 'modern',
        objectId: 'modern-rocket',
        narration:
          'Stand beside a modern orbital launch vehicle carrying scientific instruments beyond Earth’s atmosphere.'
      }
    ]
  },
  {
    id: 'tour-future',
    title: 'Wonders & Speculations',
    subtitle: 'Distinguish documented historical breakthroughs from speculative future engineering.',
    durationMinutes: 4,
    steps: [
      {
        eraId: 'renaissance',
        objectId: 'renaissance-davinci',
        narration:
          'Even in 1500, Leonardo da Vinci sketched flying wings and gear systems centuries ahead of available materials.'
      },
      {
        eraId: 'modern',
        objectId: 'modern-collider',
        narration:
          'Contemporary superconducting colliders probe fundamental physics while pioneering global scientific data sharing.'
      },
      {
        eraId: 'future',
        objectId: 'future-tokamak',
        narration:
          'Enter speculative territory: compact magnetic fusion cores projected from ongoing ITER and HTS magnet research.'
      },
      {
        eraId: 'future',
        objectId: 'future-arcology',
        narration:
          'Explore a biophilic eco-spire—one projected blueprint for carbon-negative regenerative urban living.'
      }
    ]
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-egypt-labor',
    eraId: 'egypt',
    question: 'Archaeological excavations at Giza’s Heit el-Ghurab workers’ village indicate the Great Pyramid was built primarily by:',
    options: [
      'Skilled, well-provisioned rotational crews',
      'Foreign captives working without housing or rations',
      'Automated hydraulic stone lifts',
      'Roman legionary engineers'
    ],
    correctIndex: 0,
    explanation:
      'Excavations led by Mark Lehner and Zahi Hawass uncovered bakeries, medical evidence, and barracks showing skilled, well-fed rotational labor crews.',
    sourceNote: 'Giza Plateau Mapping Project (AERA)'
  },
  {
    id: 'q-greece-optical',
    eraId: 'greece',
    question: 'Why does the Parthenon’s marble stylobate platform curve slightly upward toward its center?',
    options: [
      'To drain Mediterranean rainwater into cisterns',
      'As an intentional optical refinement so long horizontal lines appear perfectly straight',
      'Because the Acropolis bedrock settled unevenly after completion',
      'To accommodate wheeled siege engines'
    ],
    correctIndex: 1,
    explanation:
      'Greek architects Ictinus and Callicrates built subtle curvature (entasis and stylobate camber) to counteract the optical illusion of sagging.',
    sourceNote: 'Acropolis Restoration Service & Vitruvius, De Architectura'
  },
  {
    id: 'q-rome-concrete',
    eraId: 'rome',
    question: 'Which volcanic additive allowed Roman concrete (opus caementicium) to cure even underwater?',
    options: [
      'Crushed Pentelic marble dust',
      'Pozzolana volcanic ash',
      'Smelted tin slag',
      'Charcoal from oak hearths'
    ],
    correctIndex: 1,
    explanation:
      'Volcanic pozzolana ash reacted with lime and seawater to form durable mineral binders ideal for harbors, vaults, and aqueducts.',
    sourceNote: 'Vitruvius, Book II & Parco Archeologico del Colosseo'
  },
  {
    id: 'q-medieval-castle',
    eraId: 'medieval',
    question: 'Why did high medieval castle builders replace square corner towers with cylindrical drum towers?',
    options: [
      'Round towers were cheaper to roof with thatch',
      'They eliminated vulnerable blind angles against undermining and projectile impacts',
      'They were required by university charters',
      'Cylindrical masonry prevented lightning strikes'
    ],
    correctIndex: 1,
    explanation:
      'Curved masonry deflected siege projectiles more effectively and removed sharp corners vulnerable to sapping.',
    sourceNote: 'Cadw Medieval Castle Architecture Studies'
  },
  {
    id: 'q-renaissance-dome',
    eraId: 'renaissance',
    question: 'How did Filippo Brunelleschi construct Florence’s 45-meter cathedral cupola without temporary wooden centering?',
    options: [
      'He cast the entire dome in Roman concrete',
      'He used interlocking herringbone brickwork and double-shell tension chains',
      'He carved it from a single hilltop quarry',
      'He imported steel trusses from Mainz'
    ],
    correctIndex: 1,
    explanation:
      'Brunelleschi’s self-supporting herringbone brick rings locked each course in place as the double-shell octagon rose.',
    sourceNote: 'Opera di Santa Maria del Fiore Archive'
  },
  {
    id: 'q-industrial-watt',
    eraId: 'industrial',
    question: 'What key innovation allowed James Watt’s steam engine to cut coal consumption by roughly 75%?',
    options: [
      'A separate condenser chamber that kept the main cylinder hot',
      'Replacing iron boilers with copper coils',
      'Burning refined petroleum instead of coal',
      'Mounting the engine directly onto flanged rail wheels'
    ],
    correctIndex: 0,
    explanation:
      'By condensing exhaust steam in a separate vessel, Watt avoided repeatedly cooling and reheating the main cylinder on every stroke.',
    sourceNote: 'Science Museum Group — Boulton & Watt Collection'
  },
  {
    id: 'q-worldwar-bletchley',
    eraId: 'worldwar',
    question: 'Which mathematical breakthrough at Bletchley Park built upon earlier Polish cipher work to accelerate WWII Allied codebreaking?',
    options: [
      'The electromechanical Bombe and Colossus',
      'The cavity magnetron',
      'The deep-fermentation penicillin vat',
      'The Gutenberg movable-type platen'
    ],
    correctIndex: 0,
    explanation:
      'Building on Polish mathematician Marian Rejewski’s insights, Alan Turing and Gordon Welchman’s Bombe automated the search for daily Enigma rotor keys.',
    sourceNote: 'Bletchley Park Trust Official Archive'
  },
  {
    id: 'q-modern-cern',
    eraId: 'modern',
    question: 'Beyond particle physics discoveries like the Higgs boson, what everyday technology originated at CERN in 1989?',
    options: [
      'The lithium-ion battery',
      'The World Wide Web',
      'The GPS satellite constellation',
      'The optical refracting telescope'
    ],
    correctIndex: 1,
    explanation:
      'Tim Berners-Lee invented the World Wide Web at CERN in 1989 so physicists worldwide could link and share experimental documents.',
    sourceNote: 'CERN Scientific Information Service'
  }
];
