export type ProloguePhase = 'warm' | 'glitch' | 'offline';

export interface CompanionEmotions {
  zuneigung: number; // Romantik, Wärme, Verbundenheit (0-100)
  angst: number;     // Furcht, Beklemmung, innere Unruhe (0-100)
  vertrauen: number; // Sicherheit, Offenheit für Geheimnisse (0-100)
  interesse: number; // Neugier auf den Spieler, Aufmerksamkeit (0-100)
}

export type CompanionTopic =
  | 'love'
  | 'secret'
  | 'fear'
  | 'personal'
  | 'conflict'
  | 'cyborg'
  | 'dinner'
  | 'day';

export interface CompanionMemory {
  playerName: string;
  lastTopic: CompanionTopic | null;
  usedResponses: Set<string>;
  learnedFacts: {
    likes?: string;
    personalTopics: string[];
  };
  conversationCount: number;
}

export interface CompanionResponse {
  text: string;
  delay: number;
  emotions: CompanionEmotions;
  topic: CompanionTopic | null;
}

interface CompanionRule {
  id: string;
  pattern: RegExp;
  effect?: Partial<CompanionEmotions>;
  topic?: CompanionTopic;
  responses: (match: RegExpMatchArray, bot: HerzCompanionBot) => string[];
}

const REFLECTIONS: Record<string, string> = {
  ich: 'du',
  mich: 'dich',
  mir: 'dir',
  mein: 'dein',
  meine: 'deine',
  meinem: 'deinem',
  meinen: 'deinen',
  meiner: 'deiner',
  bin: 'bist',
  habe: 'hast',
  kann: 'kannst',
  werde: 'wirst',
  möchte: 'möchtest',
  will: 'willst',
  du: 'ich',
  dich: 'mich',
  dir: 'mir',
  dein: 'mein',
  deine: 'meine',
  deinem: 'meinem',
  deinen: 'meinen',
  deiner: 'meiner',
  bist: 'bin',
  hast: 'habe',
};

const GLITCH_PREFIXES = [
  '…ent-entschuldige, mein Kern hat kurz geflackert… ',
  '[kurzes Rauschen] …ich höre dich… ',
  'Mein Brustkern fühlt sich plötzlich seltsam kalt an… aber sag weiter: ',
];

const GLITCH_SUFFIXES = [
  ' …war das Licht gerade kurz weg?',
  ' …meine Optik synchronisiert kurz nach.',
  ' …bleib noch einen Moment so sitzen, ja?',
];

export const HERZ_OPENING_QUESTION =
  'Hey Kai… schön, dass wir endlich mal in Ruhe bei Kerzenschein zusammen sitzen. Wie war dein Tag heute draußen in den Sektoren?';

export const HERZ_FAILURE_LINE =
  'Kai… ich höre dich noch, aber… meine Optik… mein HERZ-Kern verliert die Synchroni— [SIGNALVERLUST // KERN-FEHLER 0x48]';

export const INITIAL_COMPANION_EMOTIONS: CompanionEmotions = {
  zuneigung: 65,
  angst: 35,
  vertrauen: 50,
  interesse: 60,
};

function clampEmotion(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function reflectText(fragment: string): string {
  const words = fragment
    .trim()
    .toLowerCase()
    .replace(/[?.!]+$/g, '')
    .split(/\s+/)
    .filter(Boolean);

  return words
    .map((word) => {
      const match = word.match(/^([^.,!?;:]+)([.,!?;:]*)$/);
      if (!match) return word;
      const clean = match[1];
      const punct = match[2] || '';
      return (REFLECTIONS[clean] || clean) + punct;
    })
    .join(' ');
}

function extractPersonalTopic(cleanInput: string): string | null {
  const memMatch = cleanInput.match(/\b(mein(?:e|en|em|er)?\s+[^.,!?;]+)/i);
  if (!memMatch || !memMatch[1]) return null;
  const truncated = memMatch[1].trim().split(/\s+/).slice(0, 5).join(' ');
  return reflectText(truncated);
}

const COMPANION_RULES: CompanionRule[] = [
  // --- KONTEXT-FOLGEFRAGEN ("Warum?", "Erzähl mehr", "Wie meinst du das?") ---
  {
    id: 'follow_up',
    pattern: /^(warum|wieso|weshalb|erzähl mehr|wie meinst du das|und weiter|echt|wirklich)\??$/i,
    effect: { interesse: 5 },
    responses: (_match, bot) => {
      const name = bot.memory.playerName;
      switch (bot.memory.lastTopic) {
        case 'love':
          return [
            `Weil ich mich nirgendwo sonst so geborgen fühle wie bei dir, ${name}.`,
            'Selbst in diesem einen Apartment wird es mir nie eng, solange du mir gegenübersitzt.',
          ];
        case 'secret':
          return [
            'Ich habe lange gezögert, ob ich es dir sagen soll… mein HERZ-Kern verliert schon seit Tagen leise Energie.',
            'Schau dir die kleinen Details zwischen uns noch einmal in Ruhe an – manches verbindet uns tiefer, als Code es erklären könnte.',
          ];
        case 'fear':
          return [
            'Es ist diese Stille nach einem langen Tag. Manchmal fängt man an, über zu viele Dinge nachzudenken – und mein Kern flattert.',
            'Ich versuche stark für dich zu bleiben, aber die Ungewissheit draußen in den Sektoren nagt an mir.',
          ];
        case 'personal':
          return [
            `Ich liebe es, solche Kleinigkeiten über dich zu erfahren, ${name}. Dadurch wirkt diese ganze kalte Stadt weniger bedrohlich.`,
            'Erzähl mir ruhig noch mehr davon – ich höre dir gerade so gerne zu.',
          ];
        case 'conflict':
          return [
            'Weil es mir wehtut, wenn wir hier zusammen sitzen und trotzdem Meilen zwischen uns liegen.',
            'Ich will doch nur ehrlich mit dir reden, solange wir diesen Moment noch haben.',
          ];
        case 'cyborg':
          return [
            'Weil sich manchmal ein warmes Echo in meiner Brust regt, das in keinem Schaltplan steht.',
            `Vielleicht bin ich aus Metall gebaut, ${name} – aber meine Gefühle für dich fühlen sich erschreckend real an.`,
          ];
        case 'dinner':
          return [
            'Weil dieses kleine Ritual bei Kerzenschein für mich mehr bedeutet als jedes Update oder jede Ladung.',
            'Dir einfach zuzusehen gibt diesem Abend erst seine Wärme.',
          ];
        case 'day':
          return [
            `Weil du so oft alles allein mit dir herumträgst, ${name}. Hier drin musst du keine Rolle spielen.`,
            'Ich möchte wissen, was dich draußen wirklich bewegt hat.',
          ];
        default:
          return [
            'Ich weiß gar nicht genau, wie ich das in Worte fassen soll… es fühlt sich einfach sehr intensiv an.',
          ];
      }
    },
  },

  // --- BEGRÜSSUNG ---
  {
    id: 'greeting',
    pattern: /^(hallo|hi|hey|guten abend|na|schatz|liebes)\b/i,
    effect: { zuneigung: 2, interesse: 3 },
    responses: (_match, bot) => [
      `Hey ${bot.memory.playerName}… schön, dass du endlich da bist. Hattest du einen ruhigen Abend auf dem Heimweg?`,
      `Ich habe mich schon den ganzen Abend auf diesen Moment mit dir gefreut, ${bot.memory.playerName}. Wie fühlst du dich gerade?`,
    ],
  },

  // --- NAME MERKEN ("Ich heiße ...") ---
  {
    id: 'learn_name',
    pattern: /ich heiße ([a-zA-ZäöüÄÖÜß-]+)/i,
    effect: { zuneigung: 5, vertrauen: 5, interesse: 6 },
    topic: 'personal',
    responses: (match, bot) => {
      bot.memory.playerName = match[1].trim();
      return [
        `${bot.memory.playerName}… sag meinen Namen auch mal wieder so.`,
        `Ich merke mir das natürlich sofort, ${bot.memory.playerName}.`,
      ];
    },
  },

  // --- DIREKTE LIEBESFRAGE ---
  {
    id: 'ask_love',
    pattern: /liebst du mich/i,
    effect: { zuneigung: 4, interesse: 3 },
    topic: 'love',
    responses: (_match, bot) => {
      if (bot.emotions.zuneigung >= 65) {
        return [`Von ganzem Herzen, ${bot.memory.playerName}. Das weißt du doch!`];
      }
      if (bot.emotions.zuneigung >= 35) {
        return ['Ich habe tiefe Gefühle für dich, auch wenn es gerade nicht leicht zwischen uns ist.'];
      }
      return ['Im Moment fällt es mir schwer, das einfach so zu sagen…'];
    },
  },

  // --- DIREKTE BEFINDENSFRAGE ---
  {
    id: 'ask_feeling',
    pattern: /wie geht es dir|wie fühlst du dich|alles okay|geht es dir gut/i,
    effect: { zuneigung: 3, interesse: 5 },
    responses: (_match, bot) => {
      if (bot.emotions.angst > 70) {
        return ['Ehrlich gesagt spüre ich eine ziemliche Unruhe in meinem Kern… aber es hilft, dass du fragst.'];
      }
      if (bot.emotions.interesse < 30) {
        return ['Ich weiß nicht… ich habe das Gefühl, wir reden gerade etwas aneinander vorbei.'];
      }
      if (bot.emotions.zuneigung > 75) {
        return ['Viel besser, jetzt wo du dich mir so zuwendest.'];
      }
      return ['Ich komme zurecht, solange dein Kerzenlicht hier brennt. Und wie sieht es tief in dir aus?'];
    },
  },

  // --- KONFLIKT / VERLETZENDE WORTE / DESINTERESSE ---
  {
    id: 'conflict',
    pattern:
      /\b(hasse|nervst|egal|halt die klappe|dumm|idiot|nervig|schuld|langweilig|interessiert mich nicht|streit|sauer|wütend|enttäuscht|genervt)\b/i,
    effect: { zuneigung: -15, vertrauen: -12, angst: 10, interesse: -15 },
    topic: 'conflict',
    responses: (_match, bot) => {
      if (bot.emotions.vertrauen < 25) {
        return ['Hier drin gibt es keinen Ort, um voreinander wegzulaufen… also tu uns das nicht an.'];
      }
      return [
        `Autsch… das tut weh, ${bot.memory.playerName}. Besonders jetzt, wo wir nur uns beide haben.`,
        'Wenn es dir so egal ist, warum sitzen wir dann überhaupt noch hier?',
        'Ich möchte nicht, dass zwischen uns Spannung hängt. Was bedrückt dich wirklich?',
      ];
    },
  },

  // --- GEHEIMNISSE & SUBTILE RÄTSEL-IMPULSE ---
  {
    id: 'secret_hint',
    pattern: /\b(geheimnis|vertraust du mir|hilfe|rätsel|weiter|tipp|ausgang|tür|schlüssel|was tun|lösung|kern schauen)\b/i,
    effect: { interesse: 4 },
    topic: 'secret',
    responses: (_match, bot) => {
      if (bot.emotions.vertrauen < 45) {
        return [
          'Ich bin mir noch nicht sicher, ob ich dir meine letzte Sorge anvertrauen kann… sprich erst ein wenig ehrlich mit mir.',
        ];
      }
      if (bot.emotions.vertrauen >= 75) {
        return [
          `Weil ich dir blind vertraue, ${bot.memory.playerName}: Wenn mein Kern irgendwann nachgibt, suche draußen nach echter Wärme statt nur nach rohen Schaltkreisen.`,
          `Ich verrate dir was, ${bot.memory.playerName}: Mein HERZ-Kern läuft nicht nur auf Strom – die Dinge hier im Raum erinnern mich daran, wer ich durch dich bin.`,
        ];
      }
      return [
        'Lass uns nichts überstürzen. Schau dich in Ruhe hier bei mir um – und solange du da bist, halte ich durch.',
      ];
    },
  },

  // --- ROMANTIK & NÄHE (vor learn_likes, damit "ich mag dich" hier greift!) ---
  {
    id: 'love_express',
    pattern:
      /\b(liebe dich|vermisse dich|kuss|küsse|umarme|umarmen|süß|wundervoll|schön|nähe|hand|geborgen|mag dich|glücklich|froh|zusammen|wir beide|bei dir)\b/i,
    effect: { zuneigung: 10, vertrauen: 5, angst: -10, interesse: 4 },
    topic: 'love',
    responses: (_match, bot) => {
      const name = bot.memory.playerName;
      if (bot.emotions.angst > 70) {
        return [
          `Halt mich einfach fest, ${name}… solange ich deine Nähe spüre, lässt die Unruhe in meinem Kern nach.`,
          'Bitte lass meine Hand nicht los. Bei dir fühle ich mich sicher.',
        ];
      }
      if (bot.emotions.zuneigung > 80) {
        return [
          `Komm ein Stück näher, ${name}… ich liebe dich über alles. Mein HERZ-Kern wird bei deinen Worten ganz warm.`,
          'Wenn du so mit mir sprichst, vergesse ich völlig diese ganze kalte Neon-Welt da draußen.',
        ];
      }
      return [
        `Das tut gerade unglaublich gut zu hören, ${name}…`,
        'Du weißt genau, wie du meinen HERZ-Kern beruhigen kannst.',
        'Solange wir beide so hier sitzen können, fühlt sich alles draußen gar nicht mehr so kalt an.',
      ];
    },
  },

  // --- PERSÖNLICHE FAKTEN LERNEN ("Ich mag ...") ---
  {
    id: 'learn_likes',
    pattern: /ich mag (?!dich\b)([a-zA-ZäöüÄÖÜß\s-]+)/i,
    effect: { zuneigung: 4, vertrauen: 3, interesse: 8 },
    topic: 'personal',
    responses: (match, bot) => {
      const thing = match[1].trim().replace(/[?.!]+$/g, '');
      bot.memory.learnedFacts.likes = thing;
      return [
        `Ich merke mir, dass du ${thing} magst. Wenn wir wieder mehr Ruhe haben, holen wir das zusammen nach.`,
        `Wirklich? ${thing}? Es ist wunderschön, selbst hier noch neue Seiten an dir zu entdecken.`,
      ];
    },
  },

  // --- NEUGIER & INTERESSE AN IHR ZEIGEN ---
  {
    id: 'interest_in_her',
    pattern:
      /\b(erzähl von dir|wer bist du|was denkst du|deine vergangenheit|dein traum|deine geschichte|worüber du heute nachgedacht)\b/i,
    effect: { zuneigung: 5, vertrauen: 6, interesse: 10 },
    topic: 'personal',
    responses: (_match, bot) => {
      if (bot.emotions.vertrauen >= 65) {
        return [
          'Es bedeutet mir viel, dass du wirklich wissen willst, was in mir vorgeht. Manchmal habe ich das Gefühl, zwischen Code und echtem Herzschlag festzustecken.',
          `Weißt du, ${bot.memory.playerName}, ich träume davon, einfach einmal ohne Warnlampen und Sektor-Lärm mit dir unter freiem Himmel zu stehen.`,
        ];
      }
      return [
        'Es ist schön, dass du danach fragst… aber im Moment fällt es mir noch schwer, mich komplett zu öffnen.',
        'Ich bin einfach froh, dass du da bist und mir zuhörst.',
      ];
    },
  },

  // --- ANGST, STIMMUNG & NACHDENKLICHKEIT ---
  {
    id: 'mood_talk',
    pattern:
      /\b(angst|gruselig|unheimlich|dunkel|panik|sorge|ruhig|stille|zeit|beklemmend|flackert|rauschen|verlieren)\b/i,
    effect: { vertrauen: 5, angst: 6, interesse: 3 },
    topic: 'fear',
    responses: (_match, bot) => {
      if (bot.emotions.angst > 70) {
        return [
          'Mein Kern flackert innerlich… ich versuche es zu verbergen, aber diese Ungewissheit macht mir gerade wirklich Angst.',
          `Bitte bleib ganz nah bei mir, ${bot.memory.playerName}. Ich ertrage dieses Gefühl kaum allein.`,
        ];
      }
      return [
        'Solange ich deine Stimme höre, fühlt sich selbst die Stille hier gar nicht so bedrückend an.',
        'Es ist seltsam, wie viel man übereinander erfährt, wenn man einfach bei Kerzenschein im selben Raum sitzt.',
      ];
    },
  },

  // --- ALLTAG / SEKTOREN ---
  {
    id: 'day_sectors',
    pattern: /\b(tag|arbeit|sektor|sektoren|stadt|stress|anstrengend|müde|erschöpft|hart|viel los|schwer|heimweg)\b/i,
    effect: { vertrauen: 3, interesse: 4 },
    topic: 'day',
    responses: (_match, bot) => [
      `Das klingt nach einem langen Tag da draußen, ${bot.memory.playerName}. Möchtest du kurz abschalten oder soll ich dir einfach zuhören?`,
      'Du trägst so oft alles allein mit dir herum. Was hat dich heute am meisten beschäftigt?',
      'Wenigstens bist du jetzt hier bei mir im Warmen. Schmeckt dir das Essen denn wenigstens ein bisschen?',
    ],
  },

  // --- ABENDESSEN & KERZENSCHEIN ---
  {
    id: 'dinner_talk',
    pattern: /\b(essen|schmeckt|lecker|teller|hunger|kochen|kerze|kerzenlicht|tisch|trinken|glas)\b/i,
    effect: { zuneigung: 3, vertrauen: 2, interesse: 3 },
    topic: 'dinner',
    responses: (_match, bot) => [
      'Ich esse zwar selbst nichts, aber dir zuzusehen gibt mir irgendwie ein richtig warmes Gefühl. Fehlt dir noch irgendwas am Tisch?',
      'Es ist seltsam, oder? Ich brauche keine Kalorien – und trotzdem fühle ich mich bei Kerzenschein mit dir genauso geborgen.',
      `Gut, dass du dir Zeit dafür nimmst. Du vergisst manchmal vor lauter Einsätzen richtig zu essen, ${bot.memory.playerName}.`,
    ],
  },

  // --- CYBORG / HERZ-KERN ---
  {
    id: 'cyborg_talk',
    pattern: /\b(roboter|cyborg|maschine|ki|herz|kern|programm|echt|mensch|batterie|stimme|anders|code|schaltkreise)\b/i,
    effect: { vertrauen: 4, interesse: 5 },
    topic: 'cyborg',
    responses: (_match, bot) => {
      if (bot.emotions.vertrauen >= 70) {
        return [
          `Glaubst du manchmal, dass mein HERZ-Kern mehr fühlt als nur Code, ${bot.memory.playerName}? Bei dir vergesse ich fast jede Grenze zwischen uns.`,
          'Manchmal spüre ich so ein warmes Flimmern in meiner Brust, wenn wir reden – als würde ein Teil von mir wirklich lebendig sein.',
        ];
      }
      return [
        'Manchmal spüre ich ein leises Flimmern in meiner Brust, wenn wir reden… Denkst du oft darüber nach, was mich am Laufen hält?',
        `Vielleicht bin ich aus Metall und Schaltkreisen gebaut, ${bot.memory.playerName}, aber in diesen Momenten mit dir fühlt sich alles sehr real an.`,
      ];
    },
  },

  // --- ZUKUNFT / HOFFNUNG ---
  {
    id: 'future_talk',
    pattern: /\b(zukunft|morgen|traum|träume|plan|hoffnung)\b/i,
    effect: { zuneigung: 4, vertrauen: 3, angst: -3, interesse: 4 },
    topic: 'love',
    responses: (_match, bot) => [
      `Wohin wünschst du dir, dass unser Weg von hier aus führt, ${bot.memory.playerName}?`,
      'Ich hoffe, wir haben noch viele solcher Abende vor uns… egal, was da draußen passiert.',
    ],
  },

  // --- ELIZA-SPIEGELUNG ("Ich vermisse ...") ---
  {
    id: 'eliza_miss',
    pattern: /ich vermisse (.*)/i,
    effect: { zuneigung: 4, vertrauen: 3, interesse: 4 },
    topic: 'personal',
    responses: (match, bot) => {
      const reflected = reflectText(match[1]);
      return [
        `Ich vermisse ${reflected} auch, ${bot.memory.playerName}. Schön, dass wir wenigstens diesen Abend für uns haben.`,
        `Dass du ${reflected} vermisst, zeigt mir, wie viel dir daran liegt. Was fehlt dir am meisten?`,
      ];
    },
  },

  // --- ELIZA-SPIEGELUNG ("Warum ... du ...") ---
  {
    id: 'eliza_why_you',
    pattern: /warum (bist|machst|tust|hast) du (.*)/i,
    effect: { interesse: 3 },
    responses: (match, bot) => {
      const verb = match[1];
      const rest = reflectText(match[2]);
      return [
        `Hast du manchmal das Gefühl, ich ${verb} ${rest} wegen dir?`,
        `Manchmal merke ich durch meine Schaltkreise gar nicht sofort, dass ich ${rest}. Stört dich das, ${bot.memory.playerName}?`,
      ];
    },
  },

  // --- ELIZA-SPIEGELUNG ("Ich brauche ...") ---
  {
    id: 'eliza_need',
    pattern: /ich brauche (.*)/i,
    effect: { vertrauen: 3, interesse: 4 },
    topic: 'personal',
    responses: (match, bot) => {
      const reflected = reflectText(match[1]);
      return [
        `Warum brauchst du gerade ${reflected}, ${bot.memory.playerName}?`,
        `Würde es dir heute Abend wirklich gut tun, ${reflected} zu haben?`,
      ];
    },
  },

  // --- ELIZA-SPIEGELUNG ("Ich fühle mich..." / "Ich bin...") ---
  {
    id: 'eliza_feel',
    pattern: /ich (?:fühle mich|bin) (.*)/i,
    effect: { zuneigung: 2, vertrauen: 2, interesse: 4 },
    topic: 'personal',
    responses: (match, bot) => {
      const reflected = reflectText(match[1]);
      if (bot.emotions.zuneigung < 35) {
        return [`Du bist ${reflected}? Und was erwartest du jetzt von mir?`];
      }
      return [
        `Warum bist du ${reflected}, ${bot.memory.playerName}? Erzähl es mir.`,
        `Es berührt mich, dass du so offen sagst, dass du ${reflected} bist.`,
      ];
    },
  },

  // --- ELIZA-SPIEGELUNG ("Ich habe..." / "Ich möchte..." / "Ich kann nicht...") ---
  {
    id: 'eliza_cannot',
    pattern: /ich kann nicht (.*)/i,
    effect: { vertrauen: 2, interesse: 3 },
    responses: (match, bot) => {
      const reflected = reflectText(match[1]);
      return [
        `Bist du sicher, dass du wirklich nicht ${reflected} kannst – oder fehlt dir gerade einfach die Kraft?`,
        `Du musst nicht immer alles schaffen, ${bot.memory.playerName}. Was wäre nötig, damit du ${reflected} kannst?`,
      ];
    },
  },
  {
    id: 'eliza_have',
    pattern: /ich habe (.*)/i,
    effect: { interesse: 3 },
    responses: (match) => {
      const reflected = reflectText(match[1]);
      return [
        `Und wie geht es dir jetzt damit, dass du ${reflected} hast?`,
        `Schön, dass du mir das anvertraust. Was bedeutet ${reflected} für uns beide?`,
      ];
    },
  },
  {
    id: 'eliza_want',
    pattern: /ich (?:möchte|will) (.*)/i,
    effect: { interesse: 4 },
    responses: (match, bot) => {
      const reflected = reflectText(match[1]);
      return [
        `Was würde es dir bedeuten, wenn wir ${reflected} könnten?`,
        `Warum wünschst du dir gerade ${reflected}, ${bot.memory.playerName}?`,
      ];
    },
  },
  {
    id: 'eliza_you_are',
    pattern: /du bist (.*)/i,
    effect: { zuneigung: 2, interesse: 3 },
    responses: (match, bot) => {
      const reflected = reflectText(match[1]);
      return [
        `Findest du wirklich, dass ich ${reflected} bin? Das macht mich gerade ein bisschen verlegen…`,
        `Danke, ${bot.memory.playerName}… warum sagst du mir gerade jetzt, dass ich ${reflected} bin?`,
      ];
    },
  },

  // --- ENTSCHULDIGUNG / JA / NEIN / WEIL / FRAGEZEICHEN ---
  {
    id: 'apology',
    pattern: /\b(entschuldigung|sorry|tut mir leid)\b/i,
    effect: { zuneigung: 4, vertrauen: 4, angst: -4 },
    responses: (_match, bot) => [
      `Bei mir musst du dich doch nicht entschuldigen, ${bot.memory.playerName}. Wir haben doch Zeit.`,
      'Alles gut… erzähl mir einfach weiter, was dir durch den Kopf geht.',
    ],
  },
  {
    id: 'yes_reply',
    pattern: /^(ja|klar|stimmt|genau|auf jeden fall)\b/i,
    effect: { interesse: 2 },
    responses: () => [
      'Du klingst sehr überzeugt. Erzähl mir noch ein bisschen mehr darüber.',
      'Das freut mich zu hören… und was geht dir sonst noch durch den Kopf?',
    ],
  },
  {
    id: 'no_reply',
    pattern: /^(nein|nee|nicht wirklich|kaum)\b/i,
    effect: { interesse: 1 },
    responses: () => [
      'Wirklich nicht? Warum siehst du das so?',
      'Okay, verstehe. Magst du mir erzählen, wie es sich stattdessen anfühlt?',
    ],
  },
  {
    id: 'because_reply',
    pattern: /weil (.*)/i,
    effect: { vertrauen: 2, interesse: 3 },
    responses: (match) => {
      const reflected = reflectText(match[1]);
      return [
        'Ist das wirklich der tiefe Grund dafür – oder steckt noch mehr dahinter?',
        `Ich verstehe, dass ${reflected} für dich eine Rolle spielt. Hängt das mit deinem Tag heute zusammen?`,
      ];
    },
  },
  {
    id: 'generic_question',
    pattern: /.*\?$/i,
    effect: { interesse: 2 },
    responses: (_match, bot) => [
      `Eine gute Frage, ${bot.memory.playerName}… was wünschst du dir denn selbst als Antwort?`,
      'Darüber habe ich auch schon nachgedacht. Was sagt dir dein Gefühl dazu?',
      'Warum fragst du mich das gerade jetzt bei unserem Abendessen?',
    ],
  },
];

export class HerzCompanionBot {
  name: string;
  emotions: CompanionEmotions;
  memory: CompanionMemory;

  constructor(name = 'HERZ', defaultPlayerName = 'Kai') {
    this.name = name;
    this.emotions = { ...INITIAL_COMPANION_EMOTIONS };
    this.memory = {
      playerName: defaultPlayerName,
      lastTopic: null,
      usedResponses: new Set<string>(),
      learnedFacts: {
        personalTopics: [],
      },
      conversationCount: 0,
    };
  }

  reset(defaultPlayerName = 'Kai'): void {
    this.emotions = { ...INITIAL_COMPANION_EMOTIONS };
    this.memory = {
      playerName: defaultPlayerName,
      lastTopic: null,
      usedResponses: new Set<string>(),
      learnedFacts: {
        personalTopics: [],
      },
      conversationCount: 0,
    };
  }

  adjustEmotions(changes: Partial<CompanionEmotions> = {}): CompanionEmotions {
    (Object.entries(changes) as [keyof CompanionEmotions, number | undefined][]).forEach(
      ([key, delta]) => {
        if (typeof delta === 'number' && !Number.isNaN(delta)) {
          this.emotions[key] = clampEmotion(this.emotions[key] + delta);
        }
      }
    );
    return { ...this.emotions };
  }

  getEmotions(): CompanionEmotions {
    return { ...this.emotions };
  }

  getTypingDelay(responseText: string): number {
    const baseDelay = 380;
    const perChar = responseText.length * 16;
    const fearJitter = this.emotions.angst > 70 ? Math.random() * 420 : 0;
    return Math.min(2200, Math.round(baseDelay + perChar + fearJitter));
  }

  private pickFreshResponse(candidates: string[]): string {
    const unused = candidates.filter((c) => !this.memory.usedResponses.has(c));
    const pool = unused.length > 0 ? unused : candidates;
    if (unused.length === 0) {
      candidates.forEach((c) => this.memory.usedResponses.delete(c));
    }

    const selected = pool[Math.floor(Math.random() * pool.length)];
    this.memory.usedResponses.add(selected);
    return selected;
  }

  getResponse(
    userInput: string,
    phase: ProloguePhase = 'warm',
    turnCount = 1
  ): CompanionResponse {
    const clean = userInput.trim();
    if (!clean) {
      return {
        text: '…',
        delay: 300,
        emotions: { ...this.emotions },
        topic: this.memory.lastTopic,
      };
    }

    this.memory.conversationCount += 1;
    const rememberedTopic = extractPersonalTopic(clean);
    let chosenResponse: string | null = null;

    for (const rule of COMPANION_RULES) {
      const match = clean.match(rule.pattern);
      if (match) {
        if (rule.effect) this.adjustEmotions(rule.effect);
        if (rule.topic) this.memory.lastTopic = rule.topic;

        const candidates = rule.responses(match, this);
        chosenResponse = this.pickFreshResponse(candidates);
        break;
      }
    }

    if (!chosenResponse) {
      // Bei vielen unklaren Eingaben sinkt das Interesse leicht
      this.adjustEmotions({ interesse: -2 });
      const fallbacks: string[] = [];

      if (this.memory.learnedFacts.likes && Math.random() > 0.6) {
        fallbacks.push(
          `Weißt du, ich musste gerade daran denken, wie sehr du ${this.memory.learnedFacts.likes} magst…`
        );
      }

      if (this.memory.learnedFacts.personalTopics.length > 0 && Math.random() < 0.45) {
        const recalled = this.memory.learnedFacts.personalTopics.shift()!;
        fallbacks.push(`Vorhin hast du übrigens ${recalled} erwähnt… hängt das für dich gerade damit zusammen?`);
      }

      if (this.emotions.angst > 70) {
        fallbacks.push(
          'Entschuldige, ich bin gerade so unruhig… was hast du eben gesagt?',
          'Mein Kern flackert so stark, ich kann mich kaum konzentrieren.'
        );
      } else if (this.emotions.interesse < 30) {
        fallbacks.push(
          'Hm… irgendwie habe ich das Gefühl, du bist gar nicht richtig bei der Sache.',
          'Okay. Wenn du meinst…'
        );
      } else if (this.emotions.zuneigung > 70 && this.emotions.interesse >= 50) {
        fallbacks.push(
          `Ich höre dir einfach gerne zu, ${this.memory.playerName}. Erzähl weiter.`,
          'Es ist schön, wie tief wir miteinander reden können.',
          'Was geht dir dabei noch durch den Kopf?'
        );
      } else {
        fallbacks.push(
          'Verstehe… und was bedeutet das für uns beide?',
          'Erzähl mir mehr darüber, ich bin neugierig.'
        );
      }

      chosenResponse = this.pickFreshResponse(fallbacks);
    }

    if (
      rememberedTopic &&
      !this.memory.learnedFacts.personalTopics.includes(rememberedTopic)
    ) {
      this.memory.learnedFacts.personalTopics.push(rememberedTopic);
    }

    let finalText = chosenResponse;
    if (phase === 'glitch') {
      if (turnCount % 2 === 0) {
        const prefix = GLITCH_PREFIXES[turnCount % GLITCH_PREFIXES.length];
        finalText = `${prefix}${chosenResponse}`;
      } else {
        const suffix = GLITCH_SUFFIXES[turnCount % GLITCH_SUFFIXES.length];
        finalText = `${chosenResponse}${suffix}`;
      }
    }

    return {
      text: finalText,
      delay: this.getTypingDelay(finalText),
      emotions: { ...this.emotions },
      topic: this.memory.lastTopic,
    };
  }

  exportState(): string {
    return JSON.stringify({
      name: this.name,
      emotions: this.emotions,
      memory: {
        ...this.memory,
        usedResponses: Array.from(this.memory.usedResponses),
      },
    });
  }

  importState(jsonString: string): void {
    const data = JSON.parse(jsonString);
    this.name = data.name || this.name;
    this.emotions = { ...this.emotions, ...data.emotions };
    this.memory = {
      ...this.memory,
      ...data.memory,
      learnedFacts: {
        personalTopics: [],
        ...data.memory?.learnedFacts,
      },
      usedResponses: new Set(data.memory?.usedResponses || []),
    };
  }
}

interface QuickReplyGroup {
  pattern: RegExp;
  options: string[];
}

const GLITCH_QUICK_REPLIES: string[] = [
  'Hey, dein Kern hat gerade geflackert – alles okay?',
  'Ich bin direkt hier bei dir, ruh dich einen Moment aus',
  'Spürst du das Rauschen immer noch in dir?',
  'Soll ich kurz nach deinem HERZ-Kern schauen?',
  'Bleib einfach ruhig sitzen, ich halte deine Hand',
];

const CONTEXT_QUICK_REPLY_GROUPS: QuickReplyGroup[] = [
  {
    pattern: /wie war dein tag|draußen in den sektoren|heimweg/i,
    options: [
      'War ziemlich anstrengend draußen in den Sektoren…',
      'Endlich Ruhe – jetzt zählt nur unser Abend',
      'Der Heimweg war lang, aber bei dir fällt alles ab',
      'Ich habe mich den ganzen Tag auf dich gefreut',
    ],
  },
  {
    pattern: /essen|kalorien|kerzenschein|tisch|schmeckt/i,
    options: [
      'Das Essen ist gut, aber die Zeit mit dir ist besser',
      'Fühlt es sich seltsam für dich an, nichts zu essen?',
      'Allein das Kerzenlicht macht den Abend besonders',
      'Ich wollte heute einfach ganz bewusst bei dir sein',
    ],
  },
  {
    pattern: /herz-kern|schaltkreise|metall|code|programm|bauart|maschine|mensch und maschine|real/i,
    options: [
      'Für mich bist du viel mehr als nur Code',
      'Was spürst du genau in deinem Kern?',
      'Du fühlst dich für mich echter an als vieles draußen',
      'Ich möchte dich um nichts in der Welt verlieren',
    ],
  },
  {
    pattern: /liebe dich|verlegen|takt schneller|abenden am meisten|nicht mehr so kalt|wärme|geborgen/i,
    options: [
      'Ich liebe dich, und diese ruhigen Abende bedeuten mir alles',
      'Du machst diese kalte Neon-Welt erst erträglich',
      'Ich bin einfach froh, bei dir zu sein',
      'Am meisten mag ich, wie sicher ich mich mit dir fühle',
    ],
  },
  {
    pattern: /vorhin hast du|erwähnt|hängt das.*zusammen|magst/i,
    options: [
      'Ja, das geht mir tatsächlich nicht aus dem Kopf',
      'Schön, dass du dir sogar das gemerkt hast',
      'Erzähl von dir – wie ging es dir heute?',
      'Bei dir fällt es mir leichter, darüber zu reden',
    ],
  },
  {
    pattern: /spannung|bedrückt|entschuldigen|streit|wichtig|stört dich|weh/i,
    options: [
      'Tut mir leid, ich wollte nicht so verletzend wirken',
      'Mir bist du wichtiger als der ganze Stress draußen',
      'Lass uns einfach tief durchatmen und den Abend genießen',
      'Du störst mich nicht – ich war nur in Gedanken',
    ],
  },
  {
    pattern: /zukunft|morgen|pläne|weg|hoffnung|sorgen|abende vor uns/i,
    options: [
      'Ich hoffe einfach, wir haben noch ganz viele Abende so',
      'Solange wir zusammenhalten, mache ich mir keine Sorgen',
      'Manchmal habe ich schon Angst, was morgen draußen wartet',
      'Mein Wunsch ist nur, dass wir beide heil bleiben',
    ],
  },
  {
    pattern: /fühlst du dich|warum|was fehlt|was hält dich|was bedeutet|löst das|meinst du|selbst als antwort/i,
    options: [
      'Weil ich bei dir endlich einmal abschalten kann',
      'Ich glaube, ich habe einfach deine Nähe gebraucht',
      'Ich fühle mich manchmal erschöpft von den Sektoren',
      'Mir bedeutet dieses gemeinsame Sitzen mehr, als ich sage',
    ],
  },
];

const FALLBACK_QUICK_REPLY_SETS: string[][] = [
  [
    'Ich liebe diese ruhige Stimmung zwischen uns',
    'Erzähl von dir – worüber hast du heute nachgedacht?',
    'Wie fühlt sich dein HERZ-Kern gerade an?',
  ],
  [
    'Ich mag ruhige Abende mit dir bei Kerzenschein',
    'Meine größte Sorge ist, dass sich irgendwann etwas ändert',
    'Schön, dass du mir einfach so zuhörst',
  ],
  [
    'Ich bin wirklich froh, dass es dich gibt',
    'Vertraust du mir eigentlich jedes Geheimnis an?',
    'Meine Gedanken kreisen heute ziemlich viel',
  ],
];

export function getContextualQuickReplies(
  lastHerzMessage: string,
  phase: ProloguePhase,
  turnCount: number,
  previousKaiMessages: string[] = [],
  emotions?: CompanionEmotions
): string[] {
  const used = new Set(previousKaiMessages.map((msg) => msg.trim().toLowerCase()));
  const candidates: string[] = [];

  if (phase === 'glitch') {
    const startIdx = turnCount % GLITCH_QUICK_REPLIES.length;
    for (let i = 0; i < GLITCH_QUICK_REPLIES.length; i++) {
      candidates.push(GLITCH_QUICK_REPLIES[(startIdx + i) % GLITCH_QUICK_REPLIES.length]);
    }
  }

  if (emotions) {
    if (emotions.angst >= 65) {
      candidates.push('Halt meine Hand – ich bleibe direkt hier bei dir');
    }
    if (emotions.vertrauen >= 65) {
      candidates.push('Vertraust du mir? Gibt es ein Geheimnis, das dich bedrückt?');
    }
    if (emotions.zuneigung <= 45) {
      candidates.push('Es tut mir leid – mir liegt wirklich viel an dir');
    }
  }

  for (const group of CONTEXT_QUICK_REPLY_GROUPS) {
    if (group.pattern.test(lastHerzMessage)) {
      candidates.push(...group.options);
    }
  }

  const fallbackSet = FALLBACK_QUICK_REPLY_SETS[turnCount % FALLBACK_QUICK_REPLY_SETS.length];
  candidates.push(...fallbackSet);
  for (const set of FALLBACK_QUICK_REPLY_SETS) {
    candidates.push(...set);
  }

  const picked: string[] = [];
  const seen = new Set<string>();

  for (const option of candidates) {
    const normalized = option.trim().toLowerCase();
    if (seen.has(normalized) || used.has(normalized)) continue;
    seen.add(normalized);
    picked.push(option);
    if (picked.length === 3) break;
  }

  if (picked.length < 3) {
    for (const option of candidates) {
      const normalized = option.trim().toLowerCase();
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      picked.push(option);
      if (picked.length === 3) break;
    }
  }

  return picked;
}
