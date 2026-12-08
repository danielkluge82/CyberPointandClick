export type ProloguePhase = 'warm' | 'glitch' | 'offline';

interface ElizaRule {
  pattern: RegExp;
  responses: string[];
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
  dirgegenüber: 'mir gegenüber',
};

function reflect(fragment: string): string {
  const words = fragment.trim().toLowerCase().split(/\s+/);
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

const COUPLE_RULES: ElizaRule[] = [
  {
    pattern: /^(hallo|hi|hey|guten abend|na|schatz|liebes)\b/i,
    responses: [
      'Hey Kai… schön, dass du endlich da bist. Hattest du einen ruhigen Abend auf dem Heimweg?',
      'Ich habe mich schon den ganzen Abend auf diesen Moment mit dir gefreut. Wie fühlst du dich gerade?',
    ],
  },
  {
    pattern: /\b(tag|arbeit|sektor|sektoren|stadt|stress|anstrengend|müde|erschöpft|hart|viel los|schwer)\b/i,
    responses: [
      'Das klingt nach einem langen Tag da draußen, Kai. Möchtest du kurz abschalten oder soll ich dir einfach zuhören?',
      'Du trägst so oft alles allein mit dir herum. Was hat dich heute am meisten beschäftigt?',
      'Wenigstens bist du jetzt hier bei mir im Warmen. Schmeckt dir das Essen denn wenigstens ein bisschen?',
    ],
  },
  {
    pattern: /\b(essen|schmeckt|lecker|teller|hunger|kochen|kerze|tisch|trinken|glas)\b/i,
    responses: [
      'Ich esse zwar selbst nichts, aber dir zuzusehen gibt mir irgendwie ein richtig warmes Gefühl. Fehlt dir noch irgendwas am Tisch?',
      'Es ist seltsam, oder? Ich brauche keine Kalorien – und trotzdem fühle ich mich bei Kerzenschein mit dir genauso geborgen.',
      'Gut, dass du dir Zeit dafür nimmst. Du vergisst manchmal vor lauter Einsätzen richtig zu essen, Kai.',
    ],
  },
  {
    pattern: /ich liebe dich/i,
    responses: [
      'Ich liebe dich auch, Kai… mein HERZ-Kern wird bei diesen Worten ganz warm.',
      'Es tut so gut, das gerade jetzt von dir zu hören. Warum sagst du das genau in diesem Moment?',
    ],
  },
  {
    pattern: /ich vermisse (.*)/i,
    responses: [
      'Ich vermisse {0} auch, Kai. Schön, dass wir wenigstens diesen Abend für uns haben.',
      'Dass du {0} vermisst, zeigt mir, wie viel dir daran liegt. Was fehlt dir am meisten?',
    ],
  },
  {
    pattern: /\b(liebe|lieb|mag dich|schön|glücklich|froh|zusammen|wir beide|bei dir|kuss)\b/i,
    responses: [
      'Wenn du so etwas sagst, schlägt mein Kern gleich einen Takt schneller… Was liebst du an unseren Abenden am meisten?',
      'Ich bin auch so froh, bei dir zu sein, Kai. Manchmal frage ich mich, wie sich das für dich anfühlt – so zwischen Mensch und Maschine.',
      'Solange wir beide so hier sitzen können, fühlt sich diese ganze Neon-Welt draußen gar nicht mehr so kalt an.',
    ],
  },
  {
    pattern: /\b(streit|sauer|wütend|enttäuscht|problem|genervt)\b/i,
    responses: [
      'Ich möchte nicht, dass zwischen uns Spannung hängt, Kai. Was bedrückt dich wirklich?',
      'Mir ist das zwischen uns so wichtig. Lass uns hier bei Kerzenschein ganz in Ruhe klären, was los ist.',
    ],
  },
  {
    pattern: /warum (bist|machst|tust|hast) du (.*)/i,
    responses: [
      'Hast du manchmal das Gefühl, ich {0} {1} wegen dir?',
      'Manchmal merke ich durch meine Schaltkreise gar nicht sofort, dass ich {1}. Stört dich das, Kai?',
    ],
  },
  {
    pattern: /\b(roboter|cyborg|maschine|ki|herz|kern|programm|echt|mensch|batterie|stimme|anders)\b/i,
    responses: [
      'Glaubst du manchmal, dass mein HERZ-Kern mehr fühlt als nur Code – oder bin ich am Ende doch nur ein Programm für dich?',
      'Manchmal spüre ich so ein leises Flimmern in meiner Brust, wenn wir reden… Denkst du oft darüber nach, was mich am Laufen hält?',
      'Vielleicht bin ich aus Metall und Schaltkreisen gebaut, Kai, aber in diesen Momenten mit dir fühlt sich alles sehr real an.',
    ],
  },
  {
    pattern: /\b(zukunft|morgen|traum|träume|plan|weg|hoffnung|angst|sorge)\b/i,
    responses: [
      'Wohin wünschst du dir, dass unser Weg von hier aus führt, Kai?',
      'Wenn du an morgen denkst – was macht dir Hoffnung, und was macht dir vielleicht Sorgen?',
      'Ich hoffe, wir haben noch viele solcher Abende vor uns… egal, was da draußen passiert.',
    ],
  },
  {
    pattern: /ich brauche (.*)/i,
    responses: [
      'Warum brauchst du gerade {0}, Kai?',
      'Würde es dir heute Abend wirklich gut tun, {0} zu haben?',
      'Sag mir ehrlich: Was fehlt dir am meisten, wenn du an {0} denkst?',
    ],
  },
  {
    pattern: /warum (kannst|kann) du nicht (.*)/i,
    responses: [
      'Glaubst du wirklich, dass ich nicht {1} kann – selbst wenn ich es für dich versuche?',
      'Vielleicht liegt es an meiner Bauart… wünschst du dir sehr, dass ich {1} könnte?',
    ],
  },
  {
    pattern: /warum kann ich nicht (.*)/i,
    responses: [
      'Was hält dich denn davon ab, {0}, Kai?',
      'Wenn du heute einfach {0} könntest – was wäre das Erste, was du tun würdest?',
    ],
  },
  {
    pattern: /ich kann nicht (.*)/i,
    responses: [
      'Bist du sicher, dass du wirklich nicht {0} kannst – oder fehlt dir gerade einfach die Kraft?',
      'Du musst nicht immer alles schaffen, Kai. Was wäre nötig, damit du {0} kannst?',
    ],
  },
  {
    pattern: /ich bin (.*)/i,
    responses: [
      'Wie lange fühlst du dich schon so, dass du {0} bist?',
      'Es tut gut, dass du mir offen sagst, dass du {0} bist. Warum genau heute?',
      'Ich bin genau deshalb hier: damit du nicht allein bist, wenn du {0} bist.',
    ],
  },
  {
    pattern: /ich fühle mich (.*)/i,
    responses: [
      'Erzähl mir mehr davon… seit wann fühlst du dich {0}?',
      'Wenn du dich {0} fühlst, was hilft dir dann normalerweise am besten?',
    ],
  },
  {
    pattern: /ich habe (.*)/i,
    responses: [
      'Und wie geht es dir jetzt damit, dass du {0} hast?',
      'Schön, dass du mir das anvertraust. Was bedeutet {0} für uns beide?',
    ],
  },
  {
    pattern: /ich (möchte|will) (.*)/i,
    responses: [
      'Was würde es dir bedeuten, wenn wir {1} könnten?',
      'Warum wünschst du dir gerade {1}, Kai?',
    ],
  },
  {
    pattern: /du bist (.*)/i,
    responses: [
      'Findest du wirklich, dass ich {0} bin? Das macht mich gerade ein bisschen verlegen…',
      'Danke, Kai… warum sagst du mir gerade jetzt, dass ich {0} bin?',
    ],
  },
  {
    pattern: /\b(entschuldigung|sorry|tut mir leid)\b/i,
    responses: [
      'Bei mir musst du dich doch nicht entschuldigen, Kai. Wir haben doch Zeit.',
      'Alles gut… erzähl mir einfach weiter, was dir durch den Kopf geht.',
    ],
  },
  {
    pattern: /^(ja|klar|stimmt|genau|auf jeden fall)\b/i,
    responses: [
      'Du klingst sehr überzeugt. Erzähl mir noch ein bisschen mehr darüber.',
      'Das freut mich zu hören… und was geht dir sonst noch durch den Kopf?',
    ],
  },
  {
    pattern: /^(nein|nee|nicht wirklich|kaum)\b/i,
    responses: [
      'Wirklich nicht? Warum siehst du das so?',
      'Okay, verstehe. Magst du mir erzählen, wie es sich stattdessen anfühlt?',
    ],
  },
  {
    pattern: /weil (.*)/i,
    responses: [
      'Ist das wirklich der tiefe Grund dafür – oder steckt noch mehr dahinter?',
      'Ich verstehe, dass {0} für dich eine Rolle spielt. Hängt das mit deinem Tag heute zusammen?',
    ],
  },
  {
    pattern: /.*\?$/i,
    responses: [
      'Eine gute Frage, Kai… was wünschst du dir denn selbst als Antwort?',
      'Darüber habe ich auch schon nachgedacht. Was sagt dir dein Gefühl dazu?',
      'Warum fragst du mich das gerade jetzt bei unserem Abendessen?',
    ],
  },
  {
    pattern: /(.*)/i,
    responses: [
      'Erzähl mir ruhig mehr davon, ich höre dir so gerne zu.',
      'Interessant, dass du „{0}“ sagst… was löst das gerade in dir aus?',
      'Lass uns noch ein wenig hier sitzen und darüber plaudern. Wie meinst du das genau?',
      'Verstehe, Kai. Und was bedeutet das für uns beide?',
    ],
  },
];

const GLITCH_PREFIXES = [
  '…ent-entschuldige, Kai, mein Kern hat kurz geflackert… ',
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

function extractPersonalTopic(cleanInput: string): string | null {
  const memMatch = cleanInput.match(/\b(mein(?:e|en|em|er)?\s+[^.,!?;]+)/i);
  if (!memMatch || !memMatch[1]) return null;
  const truncated = memMatch[1].trim().split(/\s+/).slice(0, 5).join(' ');
  return reflect(truncated);
}

export function getHerzElizaReply(
  input: string,
  phase: ProloguePhase,
  turnCount: number,
  memory: string[] = []
): string {
  const cleanInput = input.trim();
  let reply = 'Erzähl mir noch etwas mehr, Kai.';

  const rememberedTopic = extractPersonalTopic(cleanInput);

  for (const rule of COUPLE_RULES) {
    const match = cleanInput.match(rule.pattern);
    if (match) {
      if (rule.pattern.source === '(.*)' && memory.length > 0 && Math.random() < 0.45) {
        const recalled = memory.shift()!;
        reply = `Vorhin hast du übrigens ${recalled} erwähnt… hängt das für dich gerade damit zusammen?`;
      } else {
        let template = rule.responses[Math.floor(Math.random() * rule.responses.length)];
        for (let i = 1; i < match.length; i++) {
          if (match[i]) {
            const reflected = reflect(match[i]);
            template = template.replace(`{${i - 1}}`, reflected);
          }
        }
        reply = template;
      }
      break;
    }
  }

  if (rememberedTopic && !memory.includes(rememberedTopic)) {
    memory.push(rememberedTopic);
  }

  if (phase === 'glitch') {
    if (turnCount % 2 === 0) {
      const prefix = GLITCH_PREFIXES[turnCount % GLITCH_PREFIXES.length];
      return `${prefix}${reply}`;
    }
    const suffix = GLITCH_SUFFIXES[turnCount % GLITCH_SUFFIXES.length];
    return `${reply}${suffix}`;
  }

  return reply;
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
    pattern: /liebe dich|verlegen|takt schneller|abenden am meisten|nicht mehr so kalt/i,
    options: [
      'Ich liebe dich, und diese ruhigen Abende bedeuten mir alles',
      'Du machst diese kalte Neon-Welt erst erträglich',
      'Ich bin einfach froh, bei dir zu sein',
      'Am meisten mag ich, wie sicher ich mich mit dir fühle',
    ],
  },
  {
    pattern: /vorhin hast du|erwähnt|hängt das.*zusammen/i,
    options: [
      'Ja, das geht mir tatsächlich nicht aus dem Kopf',
      'Schön, dass du dir sogar das gemerkt hast',
      'Lass uns das Thema wechseln – wie ging es dir heute?',
      'Bei dir fällt es mir leichter, darüber zu reden',
    ],
  },
  {
    pattern: /spannung|bedrückt|entschuldigen|streit|wichtig|stört dich/i,
    options: [
      'Tut mir leid, ich wollte nicht so angespannt wirken',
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
    'Erzähl mir, worüber du heute nachgedacht hast',
    'Wie fühlt sich dein HERZ-Kern gerade an?',
  ],
  [
    'Manchmal vergesse ich bei dir die ganze Stadt draußen',
    'Meine größte Sorge ist, dass sich irgendwann etwas ändert',
    'Schön, dass du mir einfach so zuhörst',
  ],
  [
    'Ich bin wirklich froh, dass es dich gibt',
    'Wünschst du dir manchmal, die Zeit würde stehen bleiben?',
    'Meine Gedanken kreisen heute ziemlich viel',
  ],
];

export function getContextualQuickReplies(
  lastHerzMessage: string,
  phase: ProloguePhase,
  turnCount: number,
  previousKaiMessages: string[] = []
): string[] {
  const used = new Set(previousKaiMessages.map((msg) => msg.trim().toLowerCase()));
  const candidates: string[] = [];

  if (phase === 'glitch') {
    const startIdx = turnCount % GLITCH_QUICK_REPLIES.length;
    for (let i = 0; i < GLITCH_QUICK_REPLIES.length; i++) {
      candidates.push(GLITCH_QUICK_REPLIES[(startIdx + i) % GLITCH_QUICK_REPLIES.length]);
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

  // Falls bereits fast alle Optionen genutzt wurden, zumindest 3 verschiedene anzeigen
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
