// ============================================================================
//  Level manifest
// ----------------------------------------------------------------------------
//  Each level is a self-contained JSON-like object. A level defines a graph of
//  navigation `nodes`. Each node carries:
//    - mapPos:  {x, y} top-down coordinates (y increases NORTH) used to derive
//               compass bearings and the headings of navigation links.
//    - streetView: {lat, lng} for REAL Google Street View mode.
//    - scene:   a description used by the simulated panorama renderer.
//    - links:   ids of reachable neighbouring nodes (headings are derived).
//
//  `hotspots` live at a node + heading and trigger a challenge. Solving a
//  challenge rewards a Compass Fragment and a textual clue.
// ============================================================================

export const GIZA_LEVEL = {
  id: 'giza-great-pyramid',
  world: 'Ancient Wonders',
  title: "The Great Pyramid's Secret",
  blurb:
    'You stand on the Giza Plateau at dusk. Somewhere among the monuments lies a sealed chamber. Recover three Compass Fragments to unlock its entrance.',
  startNode: 'entrance',
  exitNode: 'chamber',
  fragmentsRequired: 3,
  startHeading: 70,
  // Display order for the Destinations (fast-travel) menu.
  nodeOrder: ['entrance', 'sphinx', 'causeway', 'temple', 'chamber'],

  // Real Street View entry point (used when an API key is present).
  streetViewStart: { lat: 29.9758, lng: 31.1308 },

  nodes: {
    entrance: {
      label: 'Plateau Entrance',
      mapPos: { x: 0, y: 0 },
      streetView: { lat: 29.9758, lng: 31.1308 },
      scene: {
        sky: 'dusk',
        terrain: 'desert',
        monuments: [
          { type: 'greatPyramid', heading: 70, scale: 1.0, distance: 1 },
          { type: 'pyramidFar', heading: 120, scale: 0.6, distance: 2 },
          { type: 'pyramidFar', heading: 20, scale: 0.45, distance: 3 },
        ],
      },
      links: ['sphinx'],
    },
    sphinx: {
      label: 'The Great Sphinx',
      mapPos: { x: 3, y: 1 },
      streetView: { lat: 29.9753, lng: 31.1377 },
      scene: {
        sky: 'dusk',
        terrain: 'sand',
        monuments: [
          { type: 'sphinx', heading: 200, scale: 1.0, distance: 1 },
          { type: 'greatPyramid', heading: 110, scale: 0.8, distance: 2 },
        ],
      },
      links: ['entrance', 'causeway'],
    },
    causeway: {
      label: 'The Causeway',
      mapPos: { x: 3, y: 4 },
      streetView: { lat: 29.9766, lng: 31.136 },
      scene: {
        sky: 'night',
        terrain: 'stone',
        monuments: [
          { type: 'wall', heading: 0, scale: 1.0, distance: 1 },
          { type: 'pyramidFar', heading: 300, scale: 0.7, distance: 2 },
        ],
      },
      links: ['sphinx', 'temple'],
    },
    temple: {
      label: 'Mortuary Temple Ruins',
      mapPos: { x: 1, y: 6 },
      streetView: { lat: 29.9784, lng: 31.134 },
      scene: {
        sky: 'night',
        terrain: 'stone',
        monuments: [
          { type: 'columns', heading: 285, scale: 1.0, distance: 1 },
          { type: 'greatPyramid', heading: 200, scale: 0.7, distance: 2 },
        ],
      },
      links: ['causeway', 'chamber'],
    },
    chamber: {
      label: 'The Sealed Chamber',
      mapPos: { x: 1, y: 9 },
      streetView: { lat: 29.9792, lng: 31.1342 },
      scene: {
        sky: 'night',
        terrain: 'stone',
        monuments: [{ type: 'doorway', heading: 0, scale: 1.0, distance: 1 }],
      },
      links: ['temple'],
      isExit: true,
    },
  },

  hotspots: [
    {
      id: 'hs-construction',
      node: 'entrance',
      heading: 70,
      pitch: -2,
      icon: 'magnify',
      title: 'A weathered information stela',
      fragment: { id: 'frag-1', name: 'Fragment of the North' },
      clue: 'The guardian with a lion’s body watches the eastern sands. Seek it.',
      challenge: {
        type: 'quiz',
        intro: 'Inscribed plaques describe the monument towering before you.',
        questions: [
          {
            q: 'The Great Pyramid was built as a tomb for which pharaoh?',
            options: ['Khufu (Cheops)', 'Tutankhamun', 'Ramesses II', 'Cleopatra VII'],
            answer: 0,
          },
          {
            q: 'Roughly how many limestone blocks form the Great Pyramid?',
            options: ['About 2,000', 'About 2.3 million', 'About 90 million', 'About 500'],
            answer: 1,
          },
        ],
      },
    },
    {
      id: 'hs-sphinx',
      node: 'sphinx',
      heading: 200,
      pitch: 4,
      icon: 'magnify',
      title: 'The face of the Sphinx',
      fragment: { id: 'frag-2', name: 'Fragment of the Riddle' },
      clue: 'Follow the raised causeway north toward the temple of the dead.',
      challenge: {
        type: 'riddle',
        intro:
          'Look closely at the great statue’s face before answering. (Tip: drag to look around.)',
        riddle:
          'I have a lion’s body and a ruler’s face, yet conquerors stole my most prominent feature ages ago. Which part of my face is missing?',
        // Accepted answers are matched case-insensitively, ignoring "the".
        accept: ['nose'],
        hint: 'It sits in the middle of any face.',
      },
    },
    {
      id: 'hs-temple',
      node: 'temple',
      heading: 285,
      pitch: 0,
      icon: 'tablet',
      title: 'A shattered funerary stela',
      fragment: { id: 'frag-3', name: 'Fragment of the Key' },
      clue: 'The sealed chamber lies due north. With three fragments, the seal will yield.',
      challenge: {
        type: 'dragdrop',
        intro:
          'This stela broke into four bands. Restore them top-to-bottom to read the burial rite.',
        // `order` is the correct top-to-bottom position (0 = top).
        pieces: [
          { id: 'p-sun', label: '☉  The sun-disk rises over the horizon', order: 0 },
          { id: 'p-boat', label: '⛵  The solar barque carries the king’s soul', order: 1 },
          { id: 'p-scale', label: '⚖  The heart is weighed against the feather of Maat', order: 2 },
          { id: 'p-field', label: '⚘  The justified soul enters the Field of Reeds', order: 3 },
        ],
      },
    },
  ],

  // Shown on the win screen — the "Codex" entry the player unlocks.
  codex: {
    title: 'Codex Unlocked: The Giza Necropolis',
    body:
      'Built c. 2560 BCE during Egypt’s Fourth Dynasty, the Great Pyramid of Khufu stood as the tallest human-made structure for nearly 3,800 years. The plateau is a vast necropolis: the pyramids served as resurrection machines aligning the dead pharaoh with the circumpolar "imperishable" stars, while the Sphinx guarded the sacred ground. Mortuary temples and causeways linked the valley of the living to the realm of the dead, where priests performed rites to weigh the soul against Maat, goddess of cosmic order.',
    facts: [
      'The pyramid’s sides are aligned to true north with astonishing accuracy.',
      'The Sphinx is carved from a single mass of bedrock limestone.',
      'Workers were skilled paid laborers, not slaves, housed in a nearby town.',
    ],
  },
}

// ============================================================================
//  Level 2 — The Roman Colosseum (Classical Cities)
// ============================================================================

export const ROME_LEVEL = {
  id: 'rome-colosseum',
  world: 'Classical Cities',
  title: 'Blood & Glory of the Arena',
  blurb:
    'Evening settles over Imperial Rome. Beneath the great amphitheatre lies a sealed hypogeum vault. Earn three Compass Fragments from the monuments of the Eternal City to open the Gladiators’ Gate.',
  startNode: 'piazza',
  exitNode: 'gate',
  fragmentsRequired: 3,
  startHeading: 40,
  nodeOrder: ['piazza', 'arch', 'forum', 'temple', 'gate'],

  streetViewStart: { lat: 41.8906, lng: 12.4922 },

  nodes: {
    piazza: {
      label: 'Piazza del Colosseo',
      mapPos: { x: 0, y: 0 },
      streetView: { lat: 41.8906, lng: 12.4922 },
      scene: {
        sky: 'day',
        terrain: 'stone',
        monuments: [
          { type: 'colosseum', heading: 40, scale: 1.15, distance: 1 },
          { type: 'arch', heading: 120, scale: 0.5, distance: 2 },
        ],
      },
      links: ['arch'],
    },
    arch: {
      label: 'Arch of Constantine',
      mapPos: { x: -2, y: -1 },
      streetView: { lat: 41.8896, lng: 12.4906 },
      scene: {
        sky: 'dusk',
        terrain: 'stone',
        monuments: [
          { type: 'arch', heading: 200, scale: 1.0, distance: 1 },
          { type: 'colosseum', heading: 60, scale: 0.7, distance: 2 },
        ],
      },
      links: ['piazza', 'forum'],
    },
    forum: {
      label: 'Via Sacra',
      mapPos: { x: -5, y: 2 },
      streetView: { lat: 41.8918, lng: 12.4869 },
      scene: {
        sky: 'day',
        terrain: 'stone',
        monuments: [
          { type: 'columns', heading: 320, scale: 0.9, distance: 1 },
          { type: 'templeFront', heading: 30, scale: 0.8, distance: 2 },
        ],
      },
      links: ['arch', 'temple'],
    },
    temple: {
      label: 'Temple of Saturn',
      mapPos: { x: -7, y: 3 },
      streetView: { lat: 41.8925, lng: 12.4853 },
      scene: {
        sky: 'day',
        terrain: 'stone',
        monuments: [
          { type: 'templeFront', heading: 285, scale: 1.0, distance: 1 },
          { type: 'columns', heading: 200, scale: 0.7, distance: 2 },
        ],
      },
      links: ['forum', 'gate'],
    },
    gate: {
      label: 'The Gladiators’ Gate',
      mapPos: { x: 1, y: -1 },
      streetView: { lat: 41.8899, lng: 12.4931 },
      scene: {
        sky: 'night',
        terrain: 'stone',
        monuments: [
          { type: 'doorway', heading: 0, scale: 1.0, distance: 1 },
          { type: 'colosseum', heading: 300, scale: 0.6, distance: 2 },
        ],
      },
      links: ['temple'],
      isExit: true,
    },
  },

  hotspots: [
    {
      id: 'rome-quiz',
      node: 'piazza',
      heading: 40,
      pitch: 0,
      icon: 'magnify',
      title: 'A bronze plaque on the amphitheatre',
      fragment: { id: 'r-frag-1', name: 'Fragment of the Arena' },
      clue: 'Honour follows victory — seek the triumphal arch raised for a conquering emperor.',
      challenge: {
        type: 'quiz',
        intro: 'Inscriptions recount the spectacle of the Flavian Amphitheatre before you.',
        questions: [
          {
            q: 'Roughly how many spectators could the Colosseum hold?',
            options: ['About 5,000', 'About 50,000', 'About 500,000', 'About 1,000'],
            answer: 1,
          },
          {
            q: 'Which emperor began construction of the Colosseum?',
            options: ['Vespasian', 'Julius Caesar', 'Constantine', 'Nero'],
            answer: 0,
          },
        ],
      },
    },
    {
      id: 'rome-riddle',
      node: 'arch',
      heading: 200,
      pitch: 4,
      icon: 'magnify',
      title: 'The Arch of Constantine',
      fragment: { id: 'r-frag-2', name: 'Fragment of Triumph' },
      clue: 'Follow the Via Sacra northwest to the ruined temples of the old Forum.',
      challenge: {
        type: 'riddle',
        intro: 'Study the great triumphal arch before answering. (Tip: drag to look around.)',
        riddle:
          'I was raised to glorify a victor’s reign. Travellers pass beneath my stone — but how many archways do I bear?',
        accept: ['three', '3'],
        hint: 'Count the openings: one grand passage flanked by two smaller ones.',
      },
    },
    {
      id: 'rome-dragdrop',
      node: 'temple',
      heading: 285,
      pitch: 0,
      icon: 'tablet',
      title: 'A shattered marble programme of the games',
      fragment: { id: 'r-frag-3', name: 'Fragment of the Key' },
      clue: 'Return to the amphitheatre. With three fragments, the Gladiators’ Gate will open.',
      challenge: {
        type: 'dragdrop',
        intro:
          'This marble bill broke into four bands. Restore the order of a day at the games, dawn to dusk.',
        pieces: [
          { id: 'venatio', label: '☀  Dawn — the venatio: hunts of exotic wild beasts', order: 0 },
          { id: 'noon', label: '⚖  Midday — public executions of the condemned', order: 1 },
          { id: 'gladiators', label: '🛡  Afternoon — gladiators duel for the crowd’s favour', order: 2 },
          { id: 'victor', label: '🏆  Dusk — the victor is crowned with the palm of victory', order: 3 },
        ],
      },
    },
  ],

  codex: {
    title: 'Codex Unlocked: The Roman Colosseum',
    body:
      'The Flavian Amphitheatre — the Colosseum — was begun under Emperor Vespasian around 70–72 CE and inaugurated by his son Titus in 80 CE with 100 days of games. Holding some 50,000 spectators, it staged gladiatorial combats, wild-beast hunts and public executions. A retractable awning, the velarium, shaded the crowd, while a vast underground hypogeum of cells and lifts delivered fighters and animals to the arena floor. Such games were political theatre: emperors bought popularity with free "bread and circuses," and seating was strictly arranged by Rome’s rigid social hierarchy.',
    facts: [
      'Admission to the games was usually free — a tool of imperial politics.',
      'The hypogeum beneath the arena housed animals, props and an elevator system.',
      'Your seat depended on your rank: senators ringside, the poor and women highest up.',
    ],
  },
}

// ============================================================================
//  Level 3 — Angkor Wat (Lost Empires)
// ============================================================================

export const ANGKOR_LEVEL = {
  id: 'angkor-wat',
  world: 'Lost Empires',
  title: 'The Jungle Throne',
  blurb:
    'Mist hangs over the Khmer temple-city, half-swallowed by rainforest. Deep in the central sanctuary a doorway waits, sealed. Gather three Compass Fragments from the temples and the strangling jungle to open it.',
  startNode: 'causeway',
  exitNode: 'sanctuary',
  fragmentsRequired: 3,
  startHeading: 40,
  nodeOrder: ['causeway', 'naga', 'taprohm', 'gallery', 'sanctuary'],

  streetViewStart: { lat: 13.4124, lng: 103.8607 },

  nodes: {
    causeway: {
      label: 'The Western Causeway',
      mapPos: { x: 0, y: 0 },
      streetView: { lat: 13.412573, lng: 103.859861 },
      scene: {
        sky: 'jungle',
        terrain: 'jungle',
        monuments: [
          { type: 'angkorWat', heading: 40, scale: 1.15, distance: 1 },
          { type: 'foliage', heading: 320, scale: 1.1, distance: 1 },
          { type: 'palm', heading: 135, scale: 0.95, distance: 1 },
        ],
      },
      links: ['naga'],
    },
    naga: {
      label: 'The Naga Balustrade',
      mapPos: { x: 1.5, y: 0 },
      streetView: { lat: 13.4124, lng: 103.8625 },
      scene: {
        sky: 'jungle',
        terrain: 'jungle',
        monuments: [
          { type: 'angkorTower', heading: 5, scale: 0.95, distance: 1 },
          { type: 'foliage', heading: 75, scale: 1.0, distance: 1 },
          { type: 'foliage', heading: 285, scale: 1.0, distance: 1 },
        ],
      },
      links: ['causeway', 'taprohm', 'gallery'],
    },
    taprohm: {
      label: 'Ta Prohm — the Tree Temple',
      mapPos: { x: 6, y: 5 },
      streetView: { lat: 13.4348, lng: 103.8892 },
      scene: {
        sky: 'jungle',
        terrain: 'jungle',
        monuments: [
          { type: 'banyan', heading: 210, scale: 1.15, distance: 1 },
          { type: 'foliage', heading: 80, scale: 1.0, distance: 1 },
          { type: 'palm', heading: 320, scale: 0.9, distance: 1 },
        ],
      },
      links: ['naga', 'gallery'],
    },
    gallery: {
      label: 'The Bas-Relief Gallery',
      mapPos: { x: 3, y: 0 },
      streetView: { lat: 13.4125, lng: 103.8662 },
      scene: {
        sky: 'jungle',
        terrain: 'jungle',
        monuments: [
          { type: 'wall', heading: 290, scale: 1.0, distance: 1 },
          { type: 'angkorTower', heading: 200, scale: 0.7, distance: 2 },
          { type: 'foliage', heading: 30, scale: 1.0, distance: 1 },
        ],
      },
      links: ['naga', 'taprohm', 'sanctuary'],
    },
    sanctuary: {
      label: 'The Central Sanctuary',
      mapPos: { x: 3.5, y: 1 },
      streetView: { lat: 13.4125, lng: 103.8668 },
      scene: {
        sky: 'jungle',
        terrain: 'jungle',
        monuments: [
          { type: 'doorway', heading: 0, scale: 1.0, distance: 1 },
          { type: 'angkorTower', heading: 300, scale: 0.7, distance: 2 },
          { type: 'foliage', heading: 95, scale: 1.0, distance: 1 },
        ],
      },
      links: ['gallery'],
      isExit: true,
    },
  },

  hotspots: [
    {
      id: 'angkor-quiz',
      node: 'causeway',
      heading: 50,
      pitch: 0,
      icon: 'magnify',
      title: 'A mossy stone marker on the causeway',
      fragment: { id: 'a-frag-1', name: 'Fragment of the Causeway' },
      clue: 'Where the jungle devours stone, ancient roots cradle a ruined temple. Seek it to the northeast.',
      challenge: {
        type: 'quiz',
        intro: 'Weathered inscriptions tell of the temple-mountain rising before you.',
        questions: [
          {
            q: 'Angkor Wat was originally built as a temple to which faith?',
            options: ['Hinduism (dedicated to Vishnu)', 'Islam', 'Christianity', 'Shinto'],
            answer: 0,
          },
          {
            q: 'Which empire raised Angkor Wat in the 12th century?',
            options: ['The Khmer Empire', 'The Mongol Empire', 'The Mauryan Empire', 'The Aztec Empire'],
            answer: 0,
          },
        ],
      },
    },
    {
      id: 'angkor-riddle',
      node: 'taprohm',
      heading: 210,
      pitch: 6,
      icon: 'magnify',
      title: 'The strangled ruins of Ta Prohm',
      fragment: { id: 'a-frag-2', name: 'Fragment of the Jungle' },
      clue: 'In the long gallery the gods churn the ocean. Set their legend in order.',
      challenge: {
        type: 'riddle',
        intro: 'Look at what holds these ruins in its grip. (Tip: drag to look around.)',
        riddle:
          'No army toppled these walls. A slow green conqueror prised the stones apart over centuries, its roots draped across the temple. What grows here, swallowing the ruins?',
        accept: ['tree', 'trees', 'roots', 'tree roots', 'the trees', 'a tree'],
        hint: 'Its roots spill over the walls — look up at the canopy.',
      },
    },
    {
      id: 'angkor-dragdrop',
      node: 'gallery',
      heading: 290,
      pitch: 0,
      icon: 'tablet',
      title: 'A shattered bas-relief panel',
      fragment: { id: 'a-frag-3', name: 'Fragment of the Key' },
      clue: 'Climb to the central sanctuary. With three fragments, the inner doorway will open.',
      challenge: {
        type: 'dragdrop',
        intro:
          'This relief — the Churning of the Sea of Milk — broke into four panels. Restore the legend in order.',
        pieces: [
          { id: 'serpent', label: '🐍  Gods and demons grasp the serpent Vasuki, coiled round Mount Mandara', order: 0 },
          { id: 'turtle', label: '🐢  Vishnu becomes the turtle Kurma to steady the sinking mountain', order: 1 },
          { id: 'churn', label: '🌀  For a thousand years they churn the Sea of Milk', order: 2 },
          { id: 'amrita', label: '⚱  At last the nectar of immortality, amrita, rises', order: 3 },
        ],
      },
    },
  ],

  codex: {
    title: 'Codex Unlocked: Angkor Wat',
    body:
      'Built in the early 12th century (c. 1113–1150 CE) by King Suryavarman II of the Khmer Empire, Angkor Wat is the largest religious monument on Earth. Originally dedicated to the Hindu god Vishnu, it later became a Buddhist site. Its five soaring towers represent the peaks of Mount Meru, mythic home of the gods, ringed by a vast moat symbolising the cosmic ocean. The surrounding capital of Angkor, fed by immense reservoirs (barays), may have supported one of the largest pre-industrial populations on the planet — before the jungle reclaimed temples like Ta Prohm, whose walls remain locked in the embrace of strangler-fig roots.',
    facts: [
      'Angkor Wat sits within a moat roughly 5 km in perimeter.',
      'Its bas-reliefs run for hundreds of metres, depicting Hindu epics like the Churning of the Sea of Milk.',
      'Greater Angkor may have housed up to ~750,000 people at its height.',
    ],
  },
}

export const LEVELS = [GIZA_LEVEL, ROME_LEVEL, ANGKOR_LEVEL]

export function getLevel(id) {
  return LEVELS.find((l) => l.id === id) || GIZA_LEVEL
}
