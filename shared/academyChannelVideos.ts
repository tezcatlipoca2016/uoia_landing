/** Public channel metadata retrieved 7 December 2026; a saved selection, not a live feed.
 * Published titles are preserved verbatim. No dates, durations or statistics are inferred.
 */
export const ACADEMY_CHANNEL = {
  id: "UCs80pAtj0eXIqgAKqdamFwA",
  handle: "@universalonemerida",
  title: "Universal One International Academy",
  url: "https://www.youtube.com/@universalonemerida",
  updated: "2026-12-07",
} as const;

export const ACADEMY_PAGE_SIZE = 12;
export type AcademyVideoKind = "video" | "short";
export type AcademyVideoFilter = "all" | AcademyVideoKind;
export type ChannelVideo = {
  id: string;
  title: string;
  kind: AcademyVideoKind;
  durationSeconds: number | null;
  sourceUrl: string;
};
export type AcademyVideo = ChannelVideo & {
  featured: boolean;
  titleSource: "published" | "editorial";
  origin: "channel" | "existing-feature";
};

// Verified public YouTube metadata supplied for this snapshot.
export const CHANNEL_VIDEO_SNAPSHOT: readonly ChannelVideo[] = [
  {
    id: "eaGtK-tQ-L8",
    title:
      "🎡 Feria Xmatkuil Adventure | Exploring, Discovering & Making Memories with Universal One Academy 🇲🇽✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=eaGtK-tQ-L8",
  },
  {
    id: "vf_IVk2EHBY",
    title:
      "🎡 Exploring Feria Xmatkuil | A Special Field Trip with Universal One Academy 🇲🇽✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=vf_IVk2EHBY",
  },
  {
    id: "Dam0d1p2QQg",
    title:
      "Universal One International Academy: Annual Thanksgiving Community Celebration",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=Dam0d1p2QQg",
  },
  {
    id: "-Y9pABbK9-Q",
    title: "Universal One Academy | Skateboarding Class – Session 2",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=-Y9pABbK9-Q",
  },
  {
    id: "tPn3tRz3OXc",
    title: "Back on the Board! Universal One Skateboarding Class (Day 2)",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=tPn3tRz3OXc",
  },
  {
    id: "lU8ysTyQipA",
    title:
      "🌎 A Week of Innovation, Creativity & Learning | Universal One Academy 🚀🎓",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=lU8ysTyQipA",
  },
  {
    id: "tZjhqJp0oDY",
    title:
      "🛹 Skateboarding Class with NIIK Skate | Building Skills, Confidence & Creativity at Universal One 🔥🎓",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=tZjhqJp0oDY",
  },
  {
    id: "ou-Dvs8tE8g",
    title:
      "💻 AI Vibe Coding Class | Creativity, Programming & Innovation at Universal One Academy 🚀🤖",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=ou-Dvs8tE8g",
  },
  {
    id: "J6Js5rs8C60",
    title:
      "🎮 Game Testing in Action! | Innovation, Creativity & Technology at Universal One Academy 🚀💻",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=J6Js5rs8C60",
  },
  {
    id: "J_UUPl-GekM",
    title: "🚀 El futuro de la educación ya está aquí",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=J_UUPl-GekM",
  },
  {
    id: "LHIqbhsuDtE",
    title:
      "🛼 Rolling Into New Skills! | Universal One Academy Skating Class 🌟🎓",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=LHIqbhsuDtE",
  },
  {
    id: "xNuvW1UCpXc",
    title:
      "🛼 Skating Class at Universal One Academy | Building Skills, Balance & Confidence 🌟🏫",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=xNuvW1UCpXc",
  },
  {
    id: "_k204boEGGg",
    title:
      "🌎✨ Weekly Highlights at Universal One Academy | Learning, Creativity & Innovation 🚀📚",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=_k204boEGGg",
  },
  {
    id: "uQ7JN8mspPE",
    title:
      "🏆🎓 Celebrating Student Achievements & Certificate Awards at Universal One Academy 🌟📚",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=uQ7JN8mspPE",
  },
  {
    id: "agr944JYGEU",
    title:
      "🎉🎂 Celebrating Teacher Bubba’s Birthday at Universal One Academy! 🎈🥳",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=agr944JYGEU",
  },
  {
    id: "rceGh23o_fM",
    title:
      "🌎♻️ Students Making a Difference! | Community City Cleanup & Environmental Action 🌱💚",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=rceGh23o_fM",
  },
  {
    id: "_Mk4SmbQsMA",
    title: "🧟 Monster Mash at Universal One 🎶",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=_Mk4SmbQsMA",
  },
  {
    id: "vjUZgLmWu9M",
    title:
      "Universal One Academy | Student-Athletes Push Their Limits with Timed Park Runs 🏃‍♂️⏱️",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=vjUZgLmWu9M",
  },
  {
    id: "0k4q4rqKMso",
    title: "Little Pato’s Quote of the Day! 🦜✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=0k4q4rqKMso",
  },
  {
    id: "_HpUBf0LDbc",
    title: "Universal One World Summit Key Highlights From This Week",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=_HpUBf0LDbc",
  },
  {
    id: "Wn0QHA-3pak",
    title: "🎶 Beats, Moves & Good Vibes: Capoeira at Universal One! 🇧🇷✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=Wn0QHA-3pak",
  },
  {
    id: "honkSPQU3O4",
    title: "🚀 Universal One Weekly Recap: Learning, Growing & Winning! 🌟",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=honkSPQU3O4",
  },
  {
    id: "4nsCVvP9yrc",
    title:
      "Young Innovators: Building LEGO & Arduino Projects at Universal One 🤖💡",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=4nsCVvP9yrc",
  },
  {
    id: "wlcSw3vTJDw",
    title:
      "🧘‍♀️🌅 Starting the Day with Mindfulness & Meditation | Universal One Academy 🌱✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=wlcSw3vTJDw",
  },
  {
    id: "gPL_bIPKKlA",
    title:
      "🌱💧Hands-On Learning Building Drip Irrigation Systems & Making Fresh Citrus Tea🍊| Universal One",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=gPL_bIPKKlA",
  },
  {
    id: "lFf4OvQYGxI",
    title: "☕🎓 Universal One | Student Coffee Shop Reward Experience 🌟📚",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=lFf4OvQYGxI",
  },
  {
    id: "0VKLHAHH-d0",
    title:
      "🏫✨ A Typical Wednesday at Universal One Academy | Learning, Sports & Creativity",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=0VKLHAHH-d0",
  },
  {
    id: "EbgqC52sseA",
    title: "Achieve English Fluency with LIOTA | Premium Language Courses",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=EbgqC52sseA",
  },
  {
    id: "q7q2h2Tp0E4",
    title: "🎓 Free English Classes — Join Universal One Today! 🚀🇺🇸",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=q7q2h2Tp0E4",
  },
  {
    id: "23R2vJQEbps",
    title:
      "📚🇬🇧 Saturday English Classes at Universal One Academy | Learning Beyond the Classroom",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=23R2vJQEbps",
  },
  {
    id: "JQOMIzn7fIY",
    title:
      "⚽🏆 Universal One Academy Soccer Training | Building Skills & Teamwork",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=JQOMIzn7fIY",
  },
  {
    id: "_BFJcmg5AKA",
    title: "Universal One Academy: Week 3 Execution & STEAM Progress",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=_BFJcmg5AKA",
  },
  {
    id: "AGiMYyfMudw",
    title:
      "Mastering Capoeira: Inside the Youth Class at Universal One Academy 🥋🔥",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=AGiMYyfMudw",
  },
  {
    id: "ES2K_v0Ewro",
    title:
      "Elevate Your Potential 🌟 Back to School at Universal One Academy 🏫",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=ES2K_v0Ewro",
  },
  {
    id: "8UaVIrKa0kY",
    title: "A Week in the Life: Week 2 at Universal One 🎧📚",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=8UaVIrKa0kY",
  },
  {
    id: "V2lgylaiu70",
    title: "¡Así vivimos el 16 de Septiembre en la escuela! 🎉🇲🇽",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=V2lgylaiu70",
  },
  {
    id: "xuTAMcOZOKI",
    title: "🎓 Universal One Academy | First Week, New Beginnings 🚀🌎",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=xuTAMcOZOKI",
  },
  {
    id: "yF9fli4UVWI",
    title: "Unlocking Potential: A Day in the Life of Our Summer Campers 🔑🧠",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=yF9fli4UVWI",
  },
  {
    id: "_yXAI5pXSuU",
    title:
      "Friends, Fun & Innovation: A Look at Camp Through Our Students' Eyes 🤝💡",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=_yXAI5pXSuU",
  },
  {
    id: "IuYPUU8nqc0",
    title:
      "Inside Our Minecraft Summer Camp: Creativity, Teamwork & Code in Action 🚀🧠",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=IuYPUU8nqc0",
  },
  {
    id: "U4dxsUNOqAo",
    title:
      "Day 15 Recap: Graduation & Celebration | Summer Camp 2026 | Language Institute of the Americas",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=U4dxsUNOqAo",
  },
  {
    id: "MMFQl0oOc2o",
    title:
      "Minecraft Custom Nether Portal Tutorial! #universaloneacademy #activelearning #artisticopportunities",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=MMFQl0oOc2o",
  },
  {
    id: "hrv1l3ztU-w",
    title: "Hydroponics & Botany  Kids Grow Fish & Plants!",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=hrv1l3ztU-w",
  },
  {
    id: "2rNtaNQGTT8",
    title: "Parents Struggle, Kids Master Modern Homework  Tech Gap",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=2rNtaNQGTT8",
  },
  {
    id: "JkXjz9TD9PM",
    title: "3D Printing in Education  From Concept to Creation",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=JkXjz9TD9PM",
  },
  {
    id: "n2pH-EBfPX8",
    title: "Kids Learn English & Spanish  Solar System & Earth Adventures!",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=n2pH-EBfPX8",
  },
  {
    id: "TnMi9RJOCdw",
    title: "Happy Kids, Happy Parents The Homework Secret Revealed",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=TnMi9RJOCdw",
  },
  {
    id: "JgZn-kFjioY",
    title: "Universal One Academy  Your Language Learning Hub",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=JgZn-kFjioY",
  },
  {
    id: "5lDWygBbjsc",
    title:
      "💬 Student Feature: Catching Up with Kyan Bell | Universal One Academy 📖⚡",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=5lDWygBbjsc",
  },
  {
    id: "ahXV_LWsfhs",
    title:
      "🎤 Student Spotlight: An Interview with Mateo Garcia | Universal One Academy 🎓",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=ahXV_LWsfhs",
  },
  {
    id: "2hT2TiZ3B-4",
    title:
      "🎤 Student Spotlight: An Interview with  | Universal One Academy 🎓",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=2hT2TiZ3B-4",
  },
  {
    id: "L3BcvEBNQOc",
    title:
      "🎉 Children’s Day 2026: Celebrating the Limitless Joy of Being a Kid! 🚀",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=L3BcvEBNQOc",
  },
  {
    id: "Y1kRwbNGbBk",
    title: "Young Zoologists on the Move: Our Day at the Zoo! 🦅🌿",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=Y1kRwbNGbBk",
  },
  {
    id: "NuGFbS8rgdE",
    title: "AI Education  Future Proofing Kids with STEAM & Coding",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=NuGFbS8rgdE",
  },
  {
    id: "4V8grr8_0DA",
    title: "Walter Russell's Cosmic Clock  Teaching Kids Global Citizenship",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=4V8grr8_0DA",
  },
  {
    id: "80K9XKw1y0M",
    title: "Digital Nomad Life  New Mexico Schooling For Expats",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=80K9XKw1y0M",
  },
  {
    id: "iLuAOSYp4PQ",
    title:
      'Universal One Academy Student Girlband – "Zombie" (The Cranberries Cover) 👩‍🎤⚡',
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=iLuAOSYp4PQ",
  },
  {
    id: "J-OJKkjQLsk",
    title:
      "🎨 Universal One International Academy Takes On The Art Gallery! 🏛️✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=J-OJKkjQLsk",
  },
  {
    id: "tHz2b2gUvhA",
    title:
      "Inside the School of the Future: A Day at Universal One International Academy 🤖🚀",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=tHz2b2gUvhA",
  },
  {
    id: "oJIUGvVqS5s",
    title:
      "¡Mejora tu fin de semana: sesiones de juegos del Club Digital Infantil! 👾",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=oJIUGvVqS5s",
  },
  {
    id: "eS-c4AzksAY",
    title: "¡Feliz Día del Niño! 🎈 en México se celebra cada 30 de abril",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=eS-c4AzksAY",
  },
  {
    id: "TfQznQElZBA",
    title: "Hola Spanish! Learn Step-by-Step with the SSL Method",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=TfQznQElZBA",
  },
  {
    id: "eFMcEXluFB8",
    title: "A Structured Approach to Spanish: The SSL Learning System",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=eFMcEXluFB8",
  },
  {
    id: "KEwRHbm5zd4",
    title: "Speak Spanish Now: The SSL Shortcut to Fluency",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=KEwRHbm5zd4",
  },
  {
    id: "0uOk5Ecwmqk",
    title: "Learn Spanish Fast: The Complete SSL Method for Beginners",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=0uOk5Ecwmqk",
  },
  {
    id: "FkCM0ADhd0s",
    title: "Universal One School Adventure: Telchac Beach Field Trip 🌴☀️",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=FkCM0ADhd0s",
  },
  {
    id: "1xwjesApFac",
    title:
      "Valentine’s Day Love & Learning Celebration 💌🌎 | Universal One International Academy 2026",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=1xwjesApFac",
  },
  {
    id: "mRvXERIbIgs",
    title: "Foundations of Excellence: Universal One | 2026 – Week One",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=mRvXERIbIgs",
  },
  {
    id: "aMVIIrE7B_0",
    title:
      "🎶 Universal School ConcertA Celebration of Music, Talent, and Creativity",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=aMVIIrE7B_0",
  },
  {
    id: "UHiARw1k0b4",
    title: "Explore the Stunning Minecraft Aztec Empire at Night! #shorts",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=UHiARw1k0b4",
  },
  {
    id: "3CQMFZhJSWw",
    title: "¡Conoce a nuestro ganador  ¡BECA COMPLETA!",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=3CQMFZhJSWw",
  },
  {
    id: "v7Ys-8FS7Go",
    title: "The Universal Canvas: Exploring Art Beyond Borders",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=v7Ys-8FS7Go",
  },
  {
    id: "bmPECYqcMgw",
    title:
      "👻 Universal One School Halloween Party 2025! 🎃 | Costumes, Games & Spooky Fun",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=bmPECYqcMgw",
  },
  {
    id: "-yc3QwQURtk",
    title:
      "¡No te lo Pierdas! El Sorteo de P150K Termina Pronto. ¡Participa Hoy!",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=-yc3QwQURtk",
  },
  {
    id: "dOpZP09406s",
    title: "Universal One Students are talanted S.T.E.A.M.",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=dOpZP09406s",
  },
  {
    id: "a4CIaULcyZQ",
    title:
      "Libere el Potencial de su Hijo: El Poder de la Aceleración Académica  #Pisamexico #Liota",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=a4CIaULcyZQ",
  },
  {
    id: "gKKiocBioIA",
    title:
      "México en el lugar 69 de 81: La crisis educativa golpea fuerte a los padres #PISAMexico",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=gKKiocBioIA",
  },
  {
    id: "vhKb6EE638Y",
    title:
      "🎓⚽ This ENTIRE Soccer Team 📚⚡ Trains & Studies TOGETHER! | Universal One Yucatán 🇲🇽",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=vhKb6EE638Y",
  },
  {
    id: "UazPc9doxhA",
    title: "Field Trip Fun: Trains, Tracks, and History #actividadesinfantiles",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=UazPc9doxhA",
  },
  {
    id: "Hx9nxuP7t2Y",
    title: "Universal One: New Campus Activated! Sneak Peek Inside Classrooms!",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=Hx9nxuP7t2Y",
  },
  {
    id: "wtHbFz6Xc4c",
    title: '🔥 "Universal One Black Belt Club | Earn Your Legacy"',
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=wtHbFz6Xc4c",
  },
  {
    id: "TSgalBiTaCs",
    title: '🏃‍♂️🔥 "Universal One PE | Move with Purpose"',
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=TSgalBiTaCs",
  },
  {
    id: "tmo0lC9ApJ4",
    title: "🧬 Universal One Science | Think Big, Learn Deep",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=tmo0lC9ApJ4",
  },
  {
    id: "T3tBGjpVN7s",
    title: '♟️👑 "Checkmate Vibes | Think. Move. Win."',
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=T3tBGjpVN7s",
  },
  {
    id: "Y1sLhLkd4Ag",
    title: '⚡ "Strike Nation 🥋 | Powered by U-One"',
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=Y1sLhLkd4Ag",
  },
  {
    id: "DfUDui02Mo0",
    title: '🐰🦜 "Bunny Zoo & Animal Care 🐾 | Love. Hop. Care."',
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=DfUDui02Mo0",
  },
  {
    id: "OJ64yuqtzxY",
    title: '🥋🌍 "U-One Karate 🌟',
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=OJ64yuqtzxY",
  },
  {
    id: "7KD-Lt9Jch0",
    title:
      "🪙 How To Do the Spinning Coin Experiment | Easy Student Science Demo",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=7KD-Lt9Jch0",
  },
  {
    id: "iZHXAOJsmcs",
    title:
      "🌿 Botany Arts & P.E. Adventures! 🏃‍♀️ | Exploring Nature & Fitness Fun Week Recap!🌻",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=iZHXAOJsmcs",
  },
  {
    id: "OnowtjR16FI",
    title: "Universal One Field Trip to La Plancha Park & Museum 🌿🏛️",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=OnowtjR16FI",
  },
  {
    id: "gJUrF45bUyo",
    title: "🌍✨ Universal One Week Recap: Highlights & Key Moments! 🔥",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=gJUrF45bUyo",
  },
  {
    id: "d4wnGxJfSpE",
    title: "🎨✨ Universal One School's Epic Art Gallery Field Trip! 🖼️🚌",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=d4wnGxJfSpE",
  },
  {
    id: "sqQPXX0JQqQ",
    title: "🌟 Our Inspiring Field Trip to CRIT Mérida, Mexico! 💙",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=sqQPXX0JQqQ",
  },
  {
    id: "RMB0dI0ULOc",
    title: "Universal One Second Week of School Vibes 🎓📚✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=RMB0dI0ULOc",
  },
  {
    id: "4ZsepxyHSX8",
    title: "First Week at Universal Academy 🎒✨ | School Recap!",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=4ZsepxyHSX8",
  },
  {
    id: "LOjbtSmNAdk",
    title: "🎉 Día de Reyes Celebration at Universal One School! 👑✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=LOjbtSmNAdk",
  },
  {
    id: "jaHbGEvh4mM",
    title: "❄️ First Week of Winter at Camp Universal One 🎄✨",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=jaHbGEvh4mM",
  },
  {
    id: "vyXPtiT_b7U",
    title: "🎨🚂 Universal One Art & Minecraft: Create, Build, Explore! 🌟🖌️",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=vyXPtiT_b7U",
  },
  {
    id: "w2_z5pNI5Cc",
    title:
      "🫧✨ Universal One Bubble Activity Class: Pop, Play, and Create! 🌈🎉",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=w2_z5pNI5Cc",
  },
  {
    id: "W8S6OgVJbjo",
    title:
      "🎮🖌️ Universal One Minecraft EDU & Art: Build Your Creativity! 🌟🎨 #microacademy #minecraft",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=W8S6OgVJbjo",
  },
  {
    id: "tW_2CWAP65g",
    title: "September Math Challenge: Student Solutions",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=tW_2CWAP65g",
  },
  {
    id: "K9ho6aFtLDA",
    title: "Summit Synergy: Team Building at the Park",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=K9ho6aFtLDA",
  },
  {
    id: "AMCZpckAiCo",
    title: "Yoga Adventures: A Journey for Young Minds",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=AMCZpckAiCo",
  },
  {
    id: "IU3lKBaEW2Y",
    title: "El hábito no hace al monje",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=IU3lKBaEW2Y",
  },
  {
    id: "MNbcsgp_l74",
    title: "No hay mal que por bien no venga.",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=MNbcsgp_l74",
  },
  {
    id: "kKf0ECrNtrQ",
    title: "Dime con quién andas, y te diré quién eres.",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=kKf0ECrNtrQ",
  },
  {
    id: "96j3n-r6lv4",
    title: "Camarón que se duerme, se lo lleva la corriente.",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=96j3n-r6lv4",
  },
  {
    id: "jCyWS8keXxE",
    title: "El que madruga, Dios lo ayuda. The early bird gets the worm.",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=jCyWS8keXxE",
  },
  {
    id: "9WZsa11bW9s",
    title:
      "Young STEAM Minds Thrive: Week 2 Focuses on Engineering, Chess, and 3D Printing",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=9WZsa11bW9s",
  },
  {
    id: "1KINST-NsgY",
    title:
      "Empowering Young Minds: How Universal One International Academy is Revolutionizing Education 🌟📚”",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=1KINST-NsgY",
  },
  {
    id: "mCnoeBICbCc",
    title:
      "1st World Summit Universal One International Academy  #summerfun #school #futuristiceducation",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=mCnoeBICbCc",
  },
  {
    id: "9plbEHTI95k",
    title: "World Summit Every Friday Uni1 International Students",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=9plbEHTI95k",
  },
  {
    id: "_-i4teAMqrs",
    title:
      "Blended Learning for Parents at Universal One International Academy #MicroAcademyMexico",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=_-i4teAMqrs",
  },
  {
    id: "W4Vn4j2av5k",
    title:
      "The Future of Education  Integrating AI and Programming in Curriculum",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=W4Vn4j2av5k",
  },
  {
    id: "7nflHWW6q5k",
    title:
      "Investing in the Future of Mexico  Universal One International Micro Academy  #microacademyr",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=7nflHWW6q5k",
  },
  {
    id: "VyDSmnOgVf8",
    title:
      "Revolutionizing Education in Mexico  Embracing Tech for a Brighter Future",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=VyDSmnOgVf8",
  },
  {
    id: "5N289ZE7ytM",
    title:
      "Developing Tomorrow's Leaders Through Student Counci #summerfun #internationalacademy #motivation",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=5N289ZE7ytM",
  },
  {
    id: "jS0nSkTS8yc",
    title: "Unlocking Education  The Rise of AI in Rural Schools",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=jS0nSkTS8yc",
  },
  {
    id: "c7EIX-zT5rw",
    title:
      "Padres del futuro  Potenciando el aprendizaje tecnológico de los hijos",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=c7EIX-zT5rw",
  },
  {
    id: "691KkZ6IE3E",
    title: "SEP vs. Universal One International Academy",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=691KkZ6IE3E",
  },
  {
    id: "LxPCw8wKhFk",
    title: "Reel summer camp 2024",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=LxPCw8wKhFk",
  },
  {
    id: "Aym0Pyp_Dlg",
    title: "About that PLANT LIFE!!",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=Aym0Pyp_Dlg",
  },
  {
    id: "e-8_7npb10E",
    title: "a day in liota",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=e-8_7npb10E",
  },
  {
    id: "23mnDVlf4mY",
    title: "Universal One Mall FieldTrip [Made By Tonatiuh]",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=23mnDVlf4mY",
  },
  {
    id: "TohVFdwZ8oI",
    title: "fiesta de Halloween  2023 by Laura",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=TohVFdwZ8oI",
  },
  {
    id: "H_j37kv3DPg",
    title: "Halloween Video Designed by Eva #halloweenparty",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=H_j37kv3DPg",
  },
  {
    id: "SXl8CJXiIKo",
    title: "Halloween Video Student Created Tonatiuh 2023",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=SXl8CJXiIKo",
  },
  {
    id: "c2e1C2NgKQ0",
    title: "Universal One [Edit] Made By Student",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=c2e1C2NgKQ0",
  },
  {
    id: "iF2cSPr5o80",
    title: "Universal One (Edit)",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=iF2cSPr5o80",
  },
  {
    id: "I0Zkus-u_sw",
    title: "Universal One (Student Edited)",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=I0Zkus-u_sw",
  },
  {
    id: "7CAZ0TdCHwY",
    title: "Universal One :Student Edit:",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=7CAZ0TdCHwY",
  },
  {
    id: "mxXKS-lJMSQ",
    title: "Liota Language Institute",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=mxXKS-lJMSQ",
  },
];

export const EXISTING_ACADEMY_FEATURES: readonly ChannelVideo[] = [
  {
    id: "Hm0nylW5JR8",
    title: "STEAM Education in Action",
    kind: "video",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/watch?v=Hm0nylW5JR8",
  },
  {
    id: "J-OJKkjQLsk",
    title: "UOIA Student Shorts #1",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/shorts/J-OJKkjQLsk",
  },
  {
    id: "tHz2b2gUvhA",
    title: "UOIA Student Shorts #2",
    kind: "short",
    durationSeconds: null,
    sourceUrl: "https://www.youtube.com/shorts/tHz2b2gUvhA",
  },
];

const withdrawnTitle = /gap[\s–—-]*year|año\s+sabático/i;
const safeId = /^[A-Za-z0-9_-]{11}$/;
// Do not re-promote retired destinations if a future metadata refresh includes them.
const retiredPromotionIds = new Set(["HYSTI88ZzUc", "Beey1J4SBaA", "LqV3FS2H9yk", "Hpecj7tq9Gw"]);

export function buildAcademyLibrary(
  snapshot: readonly ChannelVideo[]
): AcademyVideo[] {
  const unique = new Map<string, AcademyVideo>();
  for (const item of snapshot) {
    if (
      !safeId.test(item.id) ||
      withdrawnTitle.test(item.title) ||
      retiredPromotionIds.has(item.id) ||
      unique.has(item.id)
    )
      continue;
    // Construct trusted destinations from the validated ID rather than arbitrary metadata URLs.
    unique.set(item.id, {
      ...item,
      sourceUrl: `https://www.youtube.com/watch?v=${item.id}`,
      featured: false,
      titleSource: "published",
      origin: "channel",
    });
  }
  const featured = EXISTING_ACADEMY_FEATURES.filter(
    item => !withdrawnTitle.test(item.title)
  ).map(item => {
    const published = unique.get(item.id);
    unique.delete(item.id);
    return {
      ...(published ?? item),
      sourceUrl: item.sourceUrl,
      featured: true,
      titleSource: published ? "published" : "editorial",
      origin: published ? "channel" : "existing-feature",
    } as AcademyVideo;
  });
  return [...featured, ...Array.from(unique.values())];
}

export const ACADEMY_VIDEOS = buildAcademyLibrary(CHANNEL_VIDEO_SNAPSHOT);

export function normalizeAcademySearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterAcademyVideos(
  videos: readonly AcademyVideo[],
  query: string,
  kind: AcademyVideoFilter
): AcademyVideo[] {
  const terms = normalizeAcademySearch(query).split(/\s+/).filter(Boolean);
  return videos.filter(
    video =>
      (kind === "all" || video.kind === kind) &&
      terms.every(term => normalizeAcademySearch(video.title).includes(term))
  );
}

export function paginateAcademyVideos(
  videos: readonly AcademyVideo[],
  page: number
): AcademyVideo[] {
  const start = Math.max(0, Math.floor(page) - 1) * ACADEMY_PAGE_SIZE;
  return videos.slice(start, start + ACADEMY_PAGE_SIZE);
}

export function academyThumbnail(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function academyEmbed(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&autoplay=0`;
}
