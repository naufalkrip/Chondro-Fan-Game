import { Question, Player, Formation, GameResult, AdminSettings } from '../types/game';

// Royalty-free audio URLs for Song mode preview (high energy marching band & brass audio snippets)
export const AUDIO_SAMPLES = {
  mars: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=brass-fanfare-112542.mp3",
  cadence: "https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c6a28bf2.mp3?filename=percussion-groove-10492.mp3",
  gema: "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=epic-brass-march-18456.mp3",
  anthem: "https://cdn.pixabay.com/download/audio/2021/09/06/audio_24a1b021eb.mp3?filename=triumphant-trumpet-fanfare-7512.mp3",
  battle: "https://cdn.pixabay.com/download/audio/2022/10/14/audio_99368d183d.mp3?filename=drumroll-climax-123491.mp3"
};

// High resolution avatar images for players
export const PLAYER_PHOTOS = {
  adit: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  bagus: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
  fajar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
  rizky: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80",
  dimas: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80",
  siti: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
  anisa: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80"
};

export const initialPlayers: Player[] = [
  {
    id: "p1",
    name: "Adit Prasetyo",
    photo: PLAYER_PHOTOS.adit,
    division: "Brass",
    section: "Trumpet",
    year: "2022",
    clue: "Pemain Trumpet solo pada Konser Akbar Wonopringgo 2023.",
    active: true
  },
  {
    id: "p2",
    name: "Bagus Setiawan",
    photo: PLAYER_PHOTOS.bagus,
    division: "Percussion",
    section: "Snare",
    year: "2021",
    clue: "Ketua Seksi Percussion yang mahir memainkan rimshot cepat.",
    active: true
  },
  {
    id: "p3",
    name: "Fajar Nugroho",
    photo: PLAYER_PHOTOS.fajar,
    division: "Brass",
    section: "Tuba",
    year: "2020",
    clue: "Penjaga nada bass utama dengan alat brass paling besar.",
    active: true
  },
  {
    id: "p4",
    name: "Rizky Ramadhan",
    photo: PLAYER_PHOTOS.rizky,
    division: "Color Guard",
    section: "Flag",
    year: "2023",
    clue: "Kapten Color Guard yang memimpin atraksi kibaran bendera merah emas.",
    active: true
  },
  {
    id: "p5",
    name: "Dimas Saputra",
    photo: PLAYER_PHOTOS.dimas,
    division: "Field Commander",
    section: "Conductor",
    year: "2021",
    clue: "Field Commander Utama yang bertugas memimpin irama dan tempo di depan podium.",
    active: true
  },
  {
    id: "p6",
    name: "Siti Rahmawati",
    photo: PLAYER_PHOTOS.siti,
    division: "Pit Instrument",
    section: "Marimba",
    year: "2022",
    clue: "Pemain Pit Instrument dengan melodi marimba 4 mallet yang sangat cepat.",
    active: true
  }
];

export const initialQuestions: Question[] = [
  // --- SONG QUESTIONS ---
  {
    id: "q_song_1",
    type: "song",
    question: "Dengarkan audio berikut. Apakah judul lagu mars khas MB Chondro ini?",
    options: [
      "Mars MB Chondro Wonopringgo",
      "Gema Brass March",
      "Semangat Wonopringgo",
      "Chondro Cadence 01"
    ],
    correctAnswer: "Mars MB Chondro Wonopringgo",
    points: 100,
    difficulty: "easy",
    timeLimit: 20,
    clue: "Lagu ini selalu dimainkan saat pembukaan display penampilan resmi.",
    media: AUDIO_SAMPLES.mars,
    explanation: "Mars MB Chondro Wonopringgo adalah aransemen ikonik yang diciptakan untuk menyemangati tim.",
    active: true,
    artist: "MB Chondro Brass Ensemble",
    startTime: 0,
    duration: 15
  },
  {
    id: "q_song_2",
    type: "song",
    question: "Manakah judul lagu pertempuran perkusional MB Chondro berikut ini?",
    options: [
      "Drumline Battle 2024",
      "Chondro Percussion Groove",
      "Beat Wonopringgo",
      "Rythm of Chondro"
    ],
    correctAnswer: "Chondro Percussion Groove",
    points: 120,
    difficulty: "medium",
    timeLimit: 20,
    clue: "Fokus pada ketukan snare & quint dalam tempo 140 BPM.",
    media: AUDIO_SAMPLES.cadence,
    explanation: "Chondro Percussion Groove menampilkan variasi rimshot dan quint roll dari seksi perkusi.",
    active: true,
    artist: "Chondro Battery Percussion",
    startTime: 0,
    duration: 15
  },
  {
    id: "q_song_3",
    type: "song",
    question: "Siapakah pencipta aransemen tiupan kuningan pada lagu 'Gema Wonopringgo Emas'?",
    options: [
      "Pelatih Brass MB Chondro",
      "Alumni Angkatan 2018",
      "Komposer Nasional Marching Band",
      "Field Commander 2022"
    ],
    correctAnswer: "Pelatih Brass MB Chondro",
    points: 150,
    difficulty: "hard",
    timeLimit: 20,
    clue: "Diaransemen langsung oleh pelatih brass internal MB Chondro.",
    media: AUDIO_SAMPLES.gema,
    explanation: "Aransemen khas ini dirancang khusus untuk memaksimalkan dinamika tiupan Mellophone dan Euphonium.",
    active: true,
    artist: "Chondro Hornline",
    startTime: 0,
    duration: 15
  },
  {
    id: "q_song_4",
    type: "song",
    question: "Dengarkan audio tiupan terompet ini! Lagu apa yang sedang dimainkan?",
    options: [
      "Triumphant Fanfare",
      "Chondro Victory Hymn",
      "Melodi Wonopringgo",
      "Semangat Juara"
    ],
    correctAnswer: "Triumphant Fanfare",
    points: 100,
    difficulty: "easy",
    timeLimit: 20,
    clue: "Fanfare penutup dengan nada tinggi dari bagian terompet solo.",
    media: AUDIO_SAMPLES.anthem,
    explanation: "Triumphant Fanfare dimainkan pada bagian puncak display untuk memberikan kesan megah.",
    active: true,
    artist: "Trumpet Section",
    startTime: 0,
    duration: 15
  },
  {
    id: "q_song_5",
    type: "song",
    question: "Cadence manakah yang menggunakan drumroll klimaks berikut?",
    options: [
      "Drumroll Climax Final",
      "Roll Cadence 2",
      "Chondro Battle Beat",
      "Thunder Snare Roll"
    ],
    correctAnswer: "Drumroll Climax Final",
    points: 150,
    difficulty: "hard",
    timeLimit: 20,
    clue: "Bagian perkusional pendek sebelum brass masuk kembali.",
    media: AUDIO_SAMPLES.battle,
    explanation: "Drumroll Climax Final digunakan sebagai tanda transisi formasi dari V-Shape ke Circle.",
    active: true,
    artist: "Chondro Battery & Pit",
    startTime: 0,
    duration: 15
  },

  // --- PLAYER QUESTIONS ---
  {
    id: "q_player_1",
    type: "player",
    question: "Siapakah nama pemain MB Chondro pada foto berikut ini?",
    options: [
      "Adit Prasetyo",
      "Bagus Setiawan",
      "Fajar Nugroho",
      "Dimas Saputra"
    ],
    correctAnswer: "Adit Prasetyo",
    points: 100,
    difficulty: "easy",
    timeLimit: 20,
    clue: "Pemain dari divisi Brass (Trumpet solo).",
    media: PLAYER_PHOTOS.adit,
    playerId: "p1",
    explanation: "Adit Prasetyo adalah soloist Trumpet MB Chondro angkatan 2022.",
    active: true
  },
  {
    id: "q_player_2",
    type: "player",
    question: "Siapakah pemain yang bertugas memimpin divisi Percussion sebagai Ketua Seksi?",
    options: [
      "Bagus Setiawan",
      "Adit Prasetyo",
      "Rizky Ramadhan",
      "Siti Rahmawati"
    ],
    correctAnswer: "Bagus Setiawan",
    points: 100,
    difficulty: "easy",
    timeLimit: 20,
    clue: "Pemain Snare Drum angkatan 2021.",
    media: PLAYER_PHOTOS.bagus,
    playerId: "p2",
    explanation: "Bagus Setiawan memimpin barisan Snare Drum dengan konsistensi tempo yang sangat presisi.",
    active: true
  },
  {
    id: "q_player_3",
    type: "player",
    question: "Siapakah nama Field Commander Utama yang memimpin di podium depan?",
    options: [
      "Dimas Saputra",
      "Fajar Nugroho",
      "Adit Prasetyo",
      "Rizky Ramadhan"
    ],
    correctAnswer: "Dimas Saputra",
    points: 120,
    difficulty: "medium",
    timeLimit: 20,
    clue: "Field Commander / Conductor MB Chondro angkatan 2021.",
    media: PLAYER_PHOTOS.dimas,
    playerId: "p5",
    explanation: "Dimas Saputra memimpin penampilan kontes nasional dengan aba-aba yang tegas.",
    active: true
  },
  {
    id: "q_player_4",
    type: "player",
    question: "Siapakah kapten Color Guard MB Chondro berikut?",
    options: [
      "Rizky Ramadhan",
      "Siti Rahmawati",
      "Bagus Setiawan",
      "Adit Prasetyo"
    ],
    correctAnswer: "Rizky Ramadhan",
    points: 100,
    difficulty: "easy",
    timeLimit: 20,
    clue: "Angkatan 2023 dengan spesialisasi Kibaran Flag Merah Emas.",
    media: PLAYER_PHOTOS.rizky,
    playerId: "p4",
    explanation: "Rizky Ramadhan memimpin tim Color Guard dalam gerakan visual tari dan kibaran bendera.",
    active: true
  },
  {
    id: "q_player_5",
    type: "player",
    question: "Siapakah musisi Pit Instrument spesialis 4 mallet Marimba ini?",
    options: [
      "Siti Rahmawati",
      "Rizky Ramadhan",
      "Fajar Nugroho",
      "Dimas Saputra"
    ],
    correctAnswer: "Siti Rahmawati",
    points: 150,
    difficulty: "hard",
    timeLimit: 20,
    clue: "Pemain dari divisi Pit Instrument (Marimba).",
    media: PLAYER_PHOTOS.siti,
    playerId: "p6",
    explanation: "Siti Rahmawati membawakan harmoni melodi statis di depan lapangan.",
    active: true
  },

  // --- FORMATION QUESTIONS ---
  {
    id: "q_form_1",
    type: "formation",
    question: "Susun posisi pemain MB Chondro ke dalam Formasi 'Piramida V-Shape'!",
    correctAnswer: "f1",
    points: 200,
    difficulty: "medium",
    timeLimit: 45,
    clue: "Field Commander di puncak depan, Percussion di tengah, Brass & Guard di sayap.",
    formationId: "f1",
    explanation: "Formasi Piramida V-Shape memberikan persepsi visual yang tajam dan fokus suara tiupan ke depan juri.",
    active: true
  },
  {
    id: "q_form_2",
    type: "formation",
    question: "Susun pemain ke dalam Formasi 'Crown Diamond Display'!",
    correctAnswer: "f2",
    points: 250,
    difficulty: "hard",
    timeLimit: 50,
    clue: "Formasi berbentuk mahkota berlian dengan Field Commander di tengah.",
    formationId: "f2",
    explanation: "Formasi Crown Diamond melambangkan kejayaan MB Chondro Wonopringgo.",
    active: true
  }
];

export const initialFormations: Formation[] = [
  {
    id: "f1",
    name: "Formasi Piramida V-Shape",
    description: "Formasi serang pembuka display MB Chondro dengan Field Commander di posisi paling depan.",
    active: true,
    positions: [
      { id: "pos_1", slotName: "Puncak Depan (Commander)", x: 0, y: 2, requiredPlayerId: "p5" }, // Dimas
      { id: "pos_2", slotName: "Tengah Kiri (Snare Percussion)", x: 1, y: 1, requiredPlayerId: "p2" }, // Bagus
      { id: "pos_3", slotName: "Tengah Kanan (Marimba Pit)", x: 1, y: 3, requiredPlayerId: "p6" }, // Siti
      { id: "pos_4", slotName: "Sayap Kiri (Brass Trumpet)", x: 2, y: 0, requiredPlayerId: "p1" }, // Adit
      { id: "pos_5", slotName: "Sayap Kanan (Brass Tuba)", x: 2, y: 4, requiredPlayerId: "p3" }, // Fajar
    ]
  },
  {
    id: "f2",
    name: "Formasi Crown Diamond",
    description: "Formasi berlian mahkota simetris untuk lagu puncak / klimaks pertunjukan.",
    active: true,
    positions: [
      { id: "pos_201", slotName: "Utara (Field Commander)", x: 0, y: 2, requiredPlayerId: "p5" }, // Dimas
      { id: "pos_202", slotName: "Barat (Snare Percussion)", x: 1, y: 0, requiredPlayerId: "p2" }, // Bagus
      { id: "pos_203", slotName: "Timur (Pit Marimba)", x: 1, y: 4, requiredPlayerId: "p6" }, // Siti
      { id: "pos_204", slotName: "Selatan (Color Guard Flag)", x: 2, y: 2, requiredPlayerId: "p4" }, // Rizky
      { id: "pos_205", slotName: "Pusat Inti (Trumpet Solo)", x: 1, y: 2, requiredPlayerId: "p1" } // Adit
    ]
  }
];

export const initialLeaderboard: GameResult[] = [
  {
    id: "r1",
    playerName: "Rahmat Wonopringgo",
    score: 8750,
    songScore: 2800,
    playerScore: 2950,
    formationScore: 3000,
    correctAnswers: 12,
    wrongAnswers: 0,
    accuracy: 100,
    maxCombo: 12,
    playedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    mode: "all"
  },
  {
    id: "r2",
    playerName: "Naufal Marching",
    score: 8200,
    songScore: 2500,
    playerScore: 2700,
    formationScore: 3000,
    correctAnswers: 11,
    wrongAnswers: 1,
    accuracy: 91,
    maxCombo: 8,
    playedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    mode: "all"
  },
  {
    id: "r3",
    playerName: "Salsa Brass Fan",
    score: 7900,
    songScore: 2400,
    playerScore: 2500,
    formationScore: 3000,
    correctAnswers: 10,
    wrongAnswers: 2,
    accuracy: 83,
    maxCombo: 6,
    playedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    mode: "all"
  },
  {
    id: "r4",
    playerName: "Bintang Battery",
    score: 7450,
    songScore: 2300,
    playerScore: 2650,
    formationScore: 2500,
    correctAnswers: 10,
    wrongAnswers: 2,
    accuracy: 83,
    maxCombo: 5,
    playedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    mode: "all"
  },
  {
    id: "r5",
    playerName: "Dinda Hornline",
    score: 6900,
    songScore: 2100,
    playerScore: 2300,
    formationScore: 2500,
    correctAnswers: 9,
    wrongAnswers: 3,
    accuracy: 75,
    maxCombo: 4,
    playedAt: new Date(Date.now() - 3600000 * 36).toISOString(),
    mode: "all"
  },
  {
    id: "r6",
    playerName: "Aris Snare",
    score: 6400,
    songScore: 2000,
    playerScore: 2200,
    formationScore: 2200,
    correctAnswers: 8,
    wrongAnswers: 4,
    accuracy: 67,
    maxCombo: 4,
    playedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    mode: "all"
  }
];

export const initialSettings: AdminSettings = {
  gameStatus: 'OPEN',
  randomQuestion: true,
  soundEffects: true,
  leaderboardActive: true,
  defaultTimer: 20,
  questionsPerGame: 10,
  enabledModes: {
    song: true,
    player: true,
    formation: true
  }
};
