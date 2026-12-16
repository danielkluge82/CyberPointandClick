/**
 * Kammerspiel-Companion-Engine (1-Raum-Setting) für Point-and-Click-Adventures
 * Kombiniert ELIZA-Mustererkennung mit dem Julia-Prinzip (Gedächtnis & Emotionen).
 *
 * Enthält 4 Kern-Emotionen (0 bis 100):
 * - zuneigung (Romantik / Wärme)
 * - angst (Anspannung / Furcht)
 * - vertrauen (Offenheit / schaltet tiefe Geheimnisse & Rätsel-Hilfe frei)
 * - interesse (Neugier / Gesprächsengagement)
 */
class SingleRoomCompanionBot {
  constructor(name = "Elena") {
    this.name = name;

    // 1. Vierdimensionales Emotions-System (jeweils 0 bis 100)
    this.emotions = {
      zuneigung: 65, // Romantik, Wärme, Verbundenheit
      angst: 35,     // Furcht, Beklemmung, innere Unruhe
      vertrauen: 50, // Sicherheit, Offenheit für Geheimnisse
      interesse: 60  // Neugier auf den Spieler, Aufmerksamkeit
    };

    // 2. Gesprächs-Gedächtnis
    this.memory = {
      playerName: "Liebling",
      lastTopic: null,          // Merkt sich das letzte Thema für Rückfragen ("Warum?")
      usedResponses: new Set(), // Verhindert doppelte Antworten
      learnedFacts: {},         // Merkt sich persönliche Infos (z. B. Vorlieben)
      conversationCount: 0      // Zählt die bisherigen Gesprächszüge
    };

    // Pronomen-Spiegelung (ELIZA-Prinzip)
    this.reflections = {
      "ich": "du",
      "mich": "dich",
      "mir": "dir",
      "mein": "dein",
      "meine": "deine",
      "meinen": "deinen",
      "bin": "bist",
      "habe": "hast",
      "du": "ich",
      "dich": "mich",
      "dir": "mir",
      "dein": "mein",
      "deine": "meine"
    };

    // 3. Dialog-Regeln (Kammerspiel-Fokus mit allen 4 Emotionen)
    this.rules = [
      // --- KONTEXT-FOLGEFRAGEN ("Warum?", "Erzähl mehr", "Wie meinst du das?") ---
      {
        id: "follow_up",
        pattern: /^(warum|wieso|weshalb|erzähl mehr|wie meinst du das|und weiter|echt|wirklich)\??$/i,
        effect: { interesse: +5 },
        responses: () => {
          if (this.memory.lastTopic === "love") {
            return [
              "Weil ich mich nirgendwo sonst so geborgen fühle wie bei dir.",
              "Selbst in diesem einen Raum wird es mir nicht eng, solange du bei mir bist."
            ];
          }
          if (this.memory.lastTopic === "secret") {
            return [
              "Ich habe lange darüber nachgedacht, ob ich es dir sagen soll... aber du verdienst die Wahrheit.",
              "Schau dir die Dinge hier im Raum noch einmal in Ruhe an – manches erzählt unsere eigene Geschichte."
            ];
          }
          if (this.memory.lastTopic === "fear") {
            return [
              "Es ist diese Stille hier drin. Manchmal fängt man an, über zu viele Dinge nachzudenken.",
              "Ich versuche stark zu bleiben, aber die Ungewissheit nagt an mir."
            ];
          }
          if (this.memory.lastTopic === "personal") {
            return [
              "Ich liebe es, solche Kleinigkeiten über dich zu erfahren. Dadurch wirkt alles hier weniger bedrohlich.",
              "Erzähl mir ruhig noch mehr davon – ich höre dir gerade so gerne zu."
            ];
          }
          return ["Ich weiß gar nicht genau, wie ich das in Worte fassen soll... es fühlt sich einfach sehr intensiv an."];
        }
      },

      // --- PERSÖNLICHE FAKTEN LERNEN ("Ich mag ...", "Ich liebe ... [Sache]") ---
      {
        id: "learn_likes",
        pattern: /ich mag ([a-zA-ZäöüÄÖÜß\s]+)/i,
        effect: { zuneigung: +4, vertrauen: +3, interesse: +8 },
        topic: "personal",
        responses: (match) => {
          const thing = match[1].trim().replace(/[?.!]/g, "");
          this.memory.learnedFacts.likes = thing;
          return [
            `Ich merke mir, dass du ${thing} magst. Wenn das hier vorbei ist, holen wir das zusammen nach.`,
            `Wirklich? ${thing}? Es ist wunderschön, selbst hier noch neue Seiten an dir zu entdecken.`
          ];
        }
      },

      // --- NAME MERKEN ("Ich heiße ...") ---
      {
        id: "learn_name",
        pattern: /ich heiße ([a-zA-ZäöüÄÖÜß]+)/i,
        effect: { zuneigung: +5, vertrauen: +5, interesse: +6 },
        responses: (match) => {
          this.memory.playerName = match[1];
          return [`${this.memory.playerName}... sag meinen Namen auch mal wieder so.`];
        }
      },

      // --- ROMANTIK & NÄHE ---
      {
        id: "love_express",
        pattern: /\b(liebe dich|vermisse dich|kuss|küsse|umarme|umarmen|süß|wundervoll|schön|nähe|hand|herz)\b/i,
        effect: { zuneigung: +10, vertrauen: +5, angst: -10, interesse: +4 },
        topic: "love",
        responses: () => {
          if (this.emotions.angst > 70) {
            return [
              `Halt mich einfach fest, ${this.memory.playerName}... solange ich deine Nähe spüre, lässt die Angst etwas nach.`,
              "Bitte lass meine Hand nicht los. Bei dir fühle ich mich sicher."
            ];
          }
          if (this.emotions.zuneigung > 80) {
            return [
              `Komm ein Stück näher, ${this.memory.playerName}... ich liebe dich über alles.`,
              "Wenn du so mit mir sprichst, vergesse ich völlig, dass wir hier feststecken."
            ];
          }
          return [
            "Das tut gerade unglaublich gut zu hören...",
            "Du weißt genau, wie du mein Herz beruhigen kannst."
          ];
        }
      },

      // --- NEUGIER & INTERESSE AN IHR ZEIGEN ("Erzähl von dir", "Wer bist du", "Was denkst du") ---
      {
        id: "interest_in_her",
        pattern: /\b(erzähl von dir|wer bist du|was denkst du|deine vergangenheit|dein traum|deine geschichte)\b/i,
        effect: { zuneigung: +5, vertrauen: +6, interesse: +10 },
        topic: "personal",
        responses: () => {
          if (this.emotions.vertrauen >= 65) {
            return [
              "Es bedeutet mir viel, dass du wirklich wissen willst, was in mir vorgeht. Ich habe oft das Gefühl, hier drin festzustecken – nicht nur räumlich.",
              "Weißt du, ich träume davon, einfach wieder unter freiem Himmel mit dir zu stehen. Ohne dieses beklemmende Gefühl."
            ];
          }
          return [
            "Es ist schön, dass du danach fragst... aber im Moment fällt es mir noch schwer, mich komplett zu öffnen.",
            "Ich bin einfach froh, dass du da bist und mir zuhörst."
          ];
        }
      },

      // --- STREIT / VERLETZENDE WORTE / DESINTERESSE ---
      {
        id: "conflict",
        pattern: /\b(hasse|nervst|egal|halt die klappe|dumm|idiot|nervig|schuld|langweilig|interessiert mich nicht)\b/i,
        effect: { zuneigung: -15, vertrauen: -12, angst: +10, interesse: -15 },
        topic: "conflict",
        responses: () => {
          if (this.emotions.vertrauen < 25) {
            return ["Hier drin gibt es keinen Ort, um voreinander wegzulaufen... also tu uns das nicht an."];
          }
          return [
            "Autsch... das tut weh. Besonders jetzt, wo wir nur uns beide haben.",
            "Wenn es dir so egal ist, warum redest du dann überhaupt noch mit mir?"
          ];
        }
      },

      // --- GEHEIMNISSE & SUBTILE RÄTSEL-IMPULSE (abhängig von Vertrauen & Interesse) ---
      {
        id: "secret_hint",
        pattern: /\b(geheimnis|vertraust du mir|hilfe|rätsel|weiter|tipp|ausgang|tür|schlüssel|was tun|lösung)\b/i,
        effect: { interesse: +4 },
        topic: "secret",
        responses: () => {
          if (this.emotions.vertrauen < 45) {
            return ["Ich bin mir noch nicht sicher, ob ich dir alles anvertrauen kann... sprich erst ein wenig ehrlich mit mir."];
          }
          if (this.emotions.vertrauen >= 75) {
            return [
              `Weil ich dir blind vertraue, ${this.memory.playerName}: Hast du dir die kleinen Details hier im Raum wirklich alle angesehen? Manches ist persönlicher, als es wirkt.`,
              "Ich verrate dir was: Die Lösung liegt nicht in roher Gewalt – denk an das, was uns verbindet."
            ];
          }
          return ["Lass uns nichts überstürzen. Schau dich in Ruhe um – und wenn du feststeckst, bin ich hier."];
        }
      },

      // --- ANGST, STIMMUNG & NACHDENKLICHKEIT ---
      {
        id: "mood_talk",
        pattern: /\b(angst|gruselig|unheimlich|dunkel|panik|sorge|ruhig|stille|zeit|beklemmend)\b/i,
        effect: { vertrauen: +5, angst: +6, interesse: +3 },
        topic: "fear",
        responses: () => {
          if (this.emotions.angst > 70) {
            return [
              "Mein Herz rast... ich versuche es zu verbergen, aber diese Stille hier macht mir wirklich Angst.",
              "Bitte bleib ganz nah bei mir. Ich ertrage dieses Gefühl gerade kaum allein."
            ];
          }
          return [
            "Solange ich deine Stimme höre, fühlt sich dieser Raum gar nicht so bedrückend an.",
            "Es ist seltsam, wie viel man übereinander erfährt, wenn man einfach mal nur im selben Raum ist."
          ];
        }
      },

      // --- DIREKTE FRAGEN AN SIE ---
      {
        id: "ask_love",
        pattern: /liebst du mich/i,
        effect: { zuneigung: +4, interesse: +3 },
        topic: "love",
        responses: () => {
          if (this.emotions.zuneigung >= 65) return ["Von ganzem Herzen. Das weißt du doch!"];
          if (this.emotions.zuneigung >= 35) return ["Ich habe tiefe Gefühle für dich, auch wenn es gerade nicht leicht ist."];
          return ["Im Moment fällt es mir schwer, das einfach so zu sagen..."];
        }
      },
      {
        id: "ask_feeling",
        pattern: /wie geht es dir|wie fühlst du dich/i,
        effect: { zuneigung: +3, interesse: +5 },
        responses: () => {
          if (this.emotions.angst > 70) return ["Ehrlich gesagt habe ich ziemlich große Angst... aber es hilft, dass du fragst."];
          if (this.emotions.interesse < 30) return ["Ich weiß nicht... ich habe das Gefühl, wir reden aneinander vorbei."];
          if (this.emotions.zuneigung > 75) return ["Viel besser, jetzt wo du dich mir zuwendest."];
          return ["Ich komme zurecht. Und wie sieht es tief in dir aus?"];
        }
      },

      // --- ELIZA-SPIEGELUNG ("Ich bin...", "Ich fühle mich...") ---
      {
        id: "eliza_feel",
        pattern: /ich (?:fühle mich|bin) (.*)/i,
        effect: { zuneigung: +2, vertrauen: +2, interesse: +4 },
        responses: (match) => {
          const reflected = this.reflect(match[1]);
          if (this.emotions.zuneigung < 35) {
            return [`Du bist ${reflected}? Und was erwartest du jetzt von mir?`];
          }
          return [
            `Warum bist du ${reflected}, ${this.memory.playerName}? Erzähl es mir.`,
            `Es berührt mich, dass du so offen sagst, dass du ${reflected} bist.`
          ];
        }
      }
    ];
  }

  // --- HELFER & EMOTIONS-STEUERUNG ---

  /**
   * Passt die 4 Emotionen (zuneigung, angst, vertrauen, interesse) sauber zwischen 0 und 100 an.
   * Kann auch direkt vom Point-and-Click-Spiel bei Events aufgerufen werden!
   */
  adjustEmotions(changes = {}) {
    for (const [key, delta] of Object.entries(changes)) {
      if (this.emotions[key] !== undefined) {
        this.emotions[key] = Math.max(0, Math.min(100, this.emotions[key] + delta));
      }
    }
  }

  reflect(text) {
    return text
      .toLowerCase()
      .replace(/[?.!]/g, "")
      .split(/\s+/)
      .map(w => this.reflections[w] || w)
      .join(" ");
  }

  // Simuliert menschliche Tipp-Zeit (Julia-Prinzip)
  getTypingDelay(responseText) {
    const baseDelay = 450;
    const perChar = responseText.length * 25;
    const fearJitter = this.emotions.angst > 70 ? Math.random() * 500 : 0;
    return Math.min(3500, baseDelay + perChar + fearJitter);
  }

  /**
   * Hauptfunktion für den Chat im Spiel:
   * Gibt Antworttext, Tipp-Verzögerung und den aktuellen Stand aller 4 Emotionen zurück.
   */
  getResponse(userInput) {
    const clean = userInput.trim();
    if (!clean) {
      return {
        text: "...",
        delay: 300,
        emotions: { ...this.emotions }
      };
    }

    this.memory.conversationCount++;
    let chosenResponse = null;

    // 1. Passende Regel suchen
    for (const rule of this.rules) {
      const match = clean.match(rule.pattern);
      if (match) {
        if (rule.effect) this.adjustEmotions(rule.effect);
        if (rule.topic) this.memory.lastTopic = rule.topic;

        const candidates = rule.responses(match);
        chosenResponse = this.pickFreshResponse(candidates);
        break;
      }
    }

    // 2. Stimmungs- und gedächtnisabhängiger Fallback (nutzt alle 4 Emotionen)
    if (!chosenResponse) {
      // Bei vielen unklaren Eingaben sinkt das Interesse leicht
      this.adjustEmotions({ interesse: -2 });
      const fallbacks = [];

      if (this.memory.learnedFacts.likes && Math.random() > 0.65) {
        fallbacks.push(`Weißt du, ich musste gerade daran denken, wie sehr du ${this.memory.learnedFacts.likes} magst...`);
      }

      if (this.emotions.angst > 70) {
        fallbacks.push(
          "Entschuldige, ich bin gerade so unruhig... was hast du eben gesagt?",
          "Mein Herz klopft so laut, ich kann mich kaum konzentrieren."
        );
      } else if (this.emotions.interesse < 30) {
        fallbacks.push(
          "Hm... irgendwie habe ich das Gefühl, du bist gar nicht richtig bei der Sache.",
          "Okay. Wenn du meinst..."
        );
      } else if (this.emotions.zuneigung > 70 && this.emotions.interesse >= 50) {
        fallbacks.push(
          `Ich höre dir einfach gerne zu, ${this.memory.playerName}. Erzähl weiter.`,
          "Es ist schön, wie tief wir miteinander reden können.",
          "Was geht dir dabei noch durch den Kopf?"
        );
      } else {
        fallbacks.push(
          "Verstehe... und was bedeutet das für uns?",
          "Erzähl mir mehr darüber, ich bin neugierig."
        );
      }

      chosenResponse = this.pickFreshResponse(fallbacks);
    }

    return {
      text: chosenResponse,
      delay: this.getTypingDelay(chosenResponse),
      emotions: { ...this.emotions } // { zuneigung, angst, vertrauen, interesse }
    };
  }

  // Vermeidet doppelte Antworten hintereinander
  pickFreshResponse(candidates) {
    const unused = candidates.filter(c => !this.memory.usedResponses.has(c));
    const pool = unused.length > 0 ? unused : candidates;
    if (unused.length === 0) {
      candidates.forEach(c => this.memory.usedResponses.delete(c));
    }

    const selected = pool[Math.floor(Math.random() * pool.length)];
    this.memory.usedResponses.add(selected);
    return selected;
  }

  // --- SPEICHERN & LADEN FÜR DEN SPIELSTAND ---
  exportState() {
    return JSON.stringify({
      name: this.name,
      emotions: this.emotions,
      memory: {
        ...this.memory,
        usedResponses: Array.from(this.memory.usedResponses)
      }
    });
  }

  importState(jsonString) {
    const data = JSON.parse(jsonString);
    this.name = data.name || this.name;
    this.emotions = { ...this.emotions, ...data.emotions };
    this.memory = {
      ...this.memory,
      ...data.memory,
      usedResponses: new Set(data.memory?.usedResponses || [])
    };
  }
}

// ============================================================
// KURZES ANWENDUNGSBEISPIEL (Kannst du beim Einbau entfernen)
// ============================================================
/*
const elena = new SingleRoomCompanionBot("Elena");

const antwort1 = elena.getResponse("Ich habe etwas Angst vor dieser Stille hier.");
console.log("Elena:", antwort1.text);
console.log("Emotionen:", antwort1.emotions);
// -> { zuneigung: 65, angst: 41, vertrauen: 55, interesse: 63 }

const antwort2 = elena.getResponse("Ich liebe dich, wir schaffen das.");
console.log("Elena:", antwort2.text);
console.log("Emotionen:", antwort2.emotions);
// -> { zuneigung: 75, angst: 31, vertrauen: 60, interesse: 67 }
*/
