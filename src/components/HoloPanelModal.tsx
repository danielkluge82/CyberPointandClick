import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Droplets,
  Heart,
  MapPin,
  Monitor,
  ShieldAlert,
  Snowflake,
  Sun,
  Wind,
} from 'lucide-react';
import { tronSounds } from '../utils/soundEffects';

interface HoloPanelModalProps {
  isRaining: boolean;
  hasReadContactPad: boolean;
  onClose: () => void;
}

type PanelProfile = 'kai' | 'eliza';
type CalendarScope = 'day' | 'week';
type WeatherKind = 'rain' | 'drizzle' | 'storm' | 'fog' | 'cloudy' | 'clear' | 'sleet';
type VirusClueLevel = 'anomaly' | 'suspect' | 'clean';

interface WeatherDay {
  offset: number;
  label: string;
  dateStr: string;
  kind: WeatherKind;
  condition: string;
  tempMin: number;
  tempMax: number;
  rainChance: number;
  windKmh: number;
  detail: string;
}

interface CalendarAppointment {
  id: string;
  dayOffset: number; // 0 = heute, negative = Vergangenheit, positive = Zukunft
  time: string;
  title: string;
  location: string;
  note: string;
  priority: 'urgent' | 'high' | 'normal';
  virusClue?: VirusClueLevel;
}

const MIN_DAY_OFFSET = -21;
const MAX_DAY_OFFSET = 14;

const FORECAST_TEMPLATES: Omit<WeatherDay, 'offset' | 'label' | 'dateStr'>[] = [
  {
    kind: 'rain',
    condition: 'Neon-Regen',
    tempMin: 6,
    tempMax: 11,
    rainChance: 85,
    windKmh: 22,
    detail: 'Anhaltender Nachtregen über Sektor 7, nasse Straßen und leichte Nebelbänke am Hafen.',
  },
  {
    kind: 'drizzle',
    condition: 'Säure-Niesel',
    tempMin: 5,
    tempMax: 10,
    rainChance: 70,
    windKmh: 18,
    detail: 'Feiner Sprühregen mit erhöhtem Industrie-Aerosol-Wert. Visor-Schutz empfohlen.',
  },
  {
    kind: 'fog',
    condition: 'Dichter Smog',
    tempMin: 4,
    tempMax: 9,
    rainChance: 25,
    windKmh: 9,
    detail: 'Inversionswetterlage zwischen den Megablöcken; Sichtweite in der Unterstadt unter 400 m.',
  },
  {
    kind: 'storm',
    condition: 'Gewitterzelle',
    tempMin: 5,
    tempMax: 12,
    rainChance: 95,
    windKmh: 46,
    detail: 'Starke Böen und elektromagnetische Entladungen über dem Nordwest-Terminal.',
  },
  {
    kind: 'cloudy',
    condition: 'Bedeckt',
    tempMin: 3,
    tempMax: 8,
    rainChance: 35,
    windKmh: 16,
    detail: 'Geschlossene Wolkendecke ohne Niederschlag, kühler Ostwind ab dem späten Abend.',
  },
  {
    kind: 'sleet',
    condition: 'Schneeregen',
    tempMin: 1,
    tempMax: 5,
    rainChance: 75,
    windKmh: 28,
    detail: 'Kaltfront senkt die Temperatur nahe dem Gefrierpunkt; glatte Rampen am Parkdeck.',
  },
  {
    kind: 'clear',
    condition: 'Klar & Kalt',
    tempMin: 0,
    tempMax: 7,
    rainChance: 10,
    windKmh: 12,
    detail: 'Seltener klarer Nachthimmel über Neo-Sektor 7 mit starkem Frost am frühen Morgen.',
  },
];

function renderWeatherIcon(kind: WeatherKind, className = 'w-4 h-4') {
  switch (kind) {
    case 'rain':
      return <CloudRain className={`${className} text-cyan-300`} />;
    case 'drizzle':
      return <Droplets className={`${className} text-emerald-300`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-amber-300`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-300`} />;
    case 'sleet':
      return <Snowflake className={`${className} text-sky-200`} />;
    case 'clear':
      return <Sun className={`${className} text-orange-300`} />;
    case 'cloudy':
    default:
      return <Cloud className={`${className} text-cyan-200/80`} />;
  }
}

function addDays(base: Date, days: number): Date {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function getMondayIndex(date: Date): number {
  // 0 = Montag .. 6 = Sonntag
  return (date.getDay() + 6) % 7;
}

export const HoloPanelModal: React.FC<HoloPanelModalProps> = ({
  isRaining,
  hasReadContactPad,
  onClose,
}) => {
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [selectedWeatherIdx, setSelectedWeatherIdx] = useState<number>(0);
  const [activeProfile, setActiveProfile] = useState<PanelProfile>('kai');
  const [calendarScope, setCalendarScope] = useState<CalendarScope>('week');
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>('apt-vex');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        tronSounds.playTick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const {
    cyberToday,
    formattedTodayDate,
    formattedSelectedDate,
    liveTime,
    forecastDays,
    weekDays,
    weekLabel,
    relativeDayBadge,
  } = useMemo(() => {
    const realNow = new Date(nowTick);
    const baseToday = new Date(2084, realNow.getMonth(), realNow.getDate());
    const selectedDate = addDays(baseToday, selectedDayOffset);

    const fullDateFmt = new Intl.DateTimeFormat('de-DE', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    const shortWeekdayFmt = new Intl.DateTimeFormat('de-DE', { weekday: 'short' });
    const shortDateFmt = new Intl.DateTimeFormat('de-DE', {
      day: '2-digit',
      month: '2-digit',
    });

    const secStr = String(realNow.getSeconds()).padStart(2, '0');
    const minOffset = 14 + (realNow.getMinutes() % 5);
    const timeStr = `00:${String(minOffset).padStart(2, '0')}:${secStr}`;

    const days: WeatherDay[] = FORECAST_TEMPLATES.map((tpl, idx) => {
      const d = addDays(baseToday, idx);
      const isToday = idx === 0;
      const effectiveKind: WeatherKind = isToday ? (isRaining ? 'rain' : 'cloudy') : tpl.kind;
      const effectiveCondition = isToday
        ? isRaining
          ? 'Neon-Regen'
          : 'Trocken / Bewölkt'
        : tpl.condition;
      const effectiveRainChance = isToday ? (isRaining ? 90 : 30) : tpl.rainChance;

      return {
        ...tpl,
        kind: effectiveKind,
        condition: effectiveCondition,
        rainChance: effectiveRainChance,
        offset: idx,
        label: isToday
          ? 'Heute'
          : idx === 1
          ? 'Morgen'
          : shortWeekdayFmt.format(d).replace('.', ''),
        dateStr: shortDateFmt.format(d),
      };
    });

    const todayMonIdx = getMondayIndex(baseToday);
    const selectedMonIdx = getMondayIndex(selectedDate);
    const weekMondayOffset = selectedDayOffset - selectedMonIdx;
    const weekShift = Math.round((weekMondayOffset - -todayMonIdx) / 7);

    const weekDayItems = Array.from({ length: 7 }, (_, i) => {
      const offset = weekMondayOffset + i;
      const d = addDays(baseToday, offset);
      return {
        offset,
        shortWeekday: shortWeekdayFmt.format(d).replace('.', ''),
        dayNum: String(d.getDate()).padStart(2, '0'),
        dateStr: shortDateFmt.format(d),
      };
    });

    const weekStartStr = shortDateFmt.format(addDays(baseToday, weekMondayOffset));
    const weekEndStr = shortDateFmt.format(addDays(baseToday, weekMondayOffset + 6));
    const wLabel =
      weekShift === 0
        ? `Diese Woche (${weekStartStr} – ${weekEndStr})`
        : weekShift === -1
        ? `Vor 1 Woche (${weekStartStr} – ${weekEndStr})`
        : weekShift < -1
        ? `Vor ${Math.abs(weekShift)} Wochen (${weekStartStr} – ${weekEndStr})`
        : weekShift === 1
        ? `Nächste Woche (${weekStartStr} – ${weekEndStr})`
        : `In ${weekShift} Wochen (${weekStartStr} – ${weekEndStr})`;

    const relBadge =
      selectedDayOffset === 0
        ? 'HEUTE'
        : selectedDayOffset === -1
        ? 'GESTERN'
        : selectedDayOffset === 1
        ? 'MORGEN'
        : selectedDayOffset < 0
        ? `VOR ${Math.abs(selectedDayOffset)} TAGEN`
        : `IN ${selectedDayOffset} TAGEN`;

    return {
      cyberToday: baseToday,
      formattedTodayDate: fullDateFmt.format(baseToday).toUpperCase(),
      formattedSelectedDate: fullDateFmt.format(selectedDate).toUpperCase(),
      liveTime: timeStr,
      forecastDays: days,
      weekDays: weekDayItems,
      weekLabel: wLabel,
      relativeDayBadge: relBadge,
    };
  }, [isRaining, nowTick, selectedDayOffset]);

  const kaiAppointments: CalendarAppointment[] = useMemo(
    () => [
      {
        id: 'apt-kai-past-2',
        dayOffset: -13,
        time: '18:00',
        title: 'Netzwerk-Backup Apartment 3B',
        location: 'Apartment 3B · Heim-Server',
        note: 'Verschlüsseltes Vollbackup aller lokalen Partitionen erfolgreich angelegt.',
        priority: 'normal',
      },
      {
        id: 'apt-kai-past-1',
        dayOffset: -6,
        time: '22:30',
        title: 'Spätschicht Frachtabfertigung',
        location: 'Hafen-Terminal · Dock 4',
        note: 'Erster Hinweis von Vex über eine unregelmäßige Container-Lieferung.',
        priority: 'normal',
      },
      {
        id: 'apt-kai-yesterday',
        dayOffset: -1,
        time: '19:00',
        title: 'Abendessen mit Eliza planen',
        location: 'Apartment 3B · Sektor 7',
        note: 'Synth-Wein besorgt. Eliza wirkte abends kurz nachdenklich wegen eines Signalflackerns.',
        priority: 'normal',
      },
      {
        id: 'apt-vex',
        dayOffset: 0,
        time: '00:30',
        title: 'Treffen mit Kontaktperson Vex',
        location: 'Cyber-Café · Sektor 7 (gegenüber)',
        note: hasReadContactPad
          ? 'Datenpad im Café bereits gesichtet – Abholung am Container-Pier im Hafen läuft.'
          : 'Dringend: Daten-Update zur verlorenen Frachtkapsel im Café abholen.',
        priority: 'urgent',
      },
      {
        id: 'apt-harbor',
        dayOffset: 0,
        time: '02:00',
        title: 'Nachtschicht Container-Pier',
        location: 'Hafen-Terminal · Sektor Nordwest',
        note: 'Hover-Taxi am Taxistand rufen. Zufahrt zu Dock 4 prüfen.',
        priority: 'high',
      },
      {
        id: 'apt-rooms',
        dayOffset: 1,
        time: '14:00',
        title: 'ROOMS Kapsel-Abrechnung',
        location: 'Wohnblock-Lobby · Postfach 3B',
        note: 'Monatliche Strom- & Netzgebühr kontrollieren; Paketfach checken.',
        priority: 'normal',
      },
      {
        id: 'apt-garage',
        dayOffset: 2,
        time: '21:15',
        title: 'Parkdeck-Übergabe Sektor 7',
        location: 'Parkhaus-Einfahrt · Schranke Ost',
        note: 'Schranken-Interface benötigt funktionsfähige Grid-Keycard.',
        priority: 'normal',
      },
      {
        id: 'apt-herz',
        dayOffset: 4,
        time: '19:30',
        title: 'HERZ-Kern Diagnose & Kalibrierung',
        location: 'Apartment 3B · Heim-Server',
        note: 'Letzte Log-Abweichung überprüfen und Kühlung testen.',
        priority: 'normal',
      },
    ],
    [hasReadContactPad]
  );

  const elizaAppointments: CalendarAppointment[] = useMemo(
    () => [
      {
        id: 'eliza-konzern',
        dayOffset: -17,
        time: '13:00',
        title: 'Passierschein-Prüfung Konzern-Gate',
        location: 'Konzern-Viertel · Sektor Nordost',
        note: 'Strenge Sicherheits-Firewall – keinerlei fremde Datenpakete oder Fehler im Protokoll.',
        priority: 'normal',
        virusClue: 'clean',
      },
      {
        id: 'eliza-tech-relay',
        dayOffset: -15,
        time: '14:20',
        title: 'Diagnose-Port Relais-Station Ost',
        location: 'Tech-Sektor · Energie-Kuppel',
        note: 'VERDÄCHTIG: Offenes Wartungsterminal gekoppelt. Kurz danach taucht ein unbekannter Kernel-Hook [VIR-0x48] im Log auf!',
        priority: 'high',
        virusClue: 'anomaly',
      },
      {
        id: 'eliza-harbor-cargo',
        dayOffset: -10,
        time: '22:10',
        title: 'Funk-Abgleich Container-Transponder',
        location: 'Hafen-Terminal · Pier Süd',
        note: 'VERDÄCHTIG: Ungesicherter Fracht-Transponder sendete Signatur [0x48-CORRUPT]. Ab diesem Abend erste Mikro-Aussetzer!',
        priority: 'high',
        virusClue: 'anomaly',
      },
      {
        id: 'eliza-unterstadt',
        dayOffset: -8,
        time: '19:40',
        title: 'Testlauf Optik-Adapter ‚NullPointer‘',
        location: 'Unterstadt · Schattenmarkt',
        note: 'Gebrauchten Adapter angesteckt – Schutzfilter schlug Alarm wegen fremder Signatur, Verbindung getrennt.',
        priority: 'high',
        virusClue: 'suspect',
      },
      {
        id: 'eliza-medtech',
        dayOffset: -5,
        time: '15:20',
        title: 'MedTech-Klinik Routinescan',
        location: 'Sektor 3 · Schalter B',
        note: 'Auffällig langsamer Handshake am Service-Kabel; Techniker nutzte veralteten Wartungsstick.',
        priority: 'normal',
        virusClue: 'suspect',
      },
      {
        id: 'eliza-lobby',
        dayOffset: -3,
        time: '11:15',
        title: 'Paketabholung Schließfach 3B',
        location: 'Wohnblock ROOMS · Lobby',
        note: 'Nur optische Quittierung am ROOMS-Terminal, Firewall blieb durchgehend aktiv.',
        priority: 'normal',
        virusClue: 'clean',
      },
      {
        id: 'eliza-bazar',
        dayOffset: -1,
        time: '17:30',
        title: 'Einkauf für das Abendessen',
        location: 'Downtown Basar · Sektor 7',
        note: 'Kerzen und Gewürze bar per Token bezahlt – kein Schnittstellen-Kontakt.',
        priority: 'normal',
        virusClue: 'clean',
      },
      {
        id: 'eliza-dinner',
        dayOffset: 0,
        time: '20:00',
        title: 'Candlelight-Dinner mit Kai',
        location: 'Apartment 3B · Esstisch',
        note: 'Tisch gedeckt, Kerzenlicht aktiviert. Den Abend ruhig gemeinsam ausklingen lassen.',
        priority: 'urgent',
        virusClue: 'clean',
      },
      {
        id: 'eliza-core',
        dayOffset: 0,
        time: '23:45',
        title: 'HERZ-Kern Selbstkalibrierung',
        location: 'Apartment 3B · Internes Modul',
        note: 'Akute Takt-Aussetzer & Frequenz-Drift im Brustkern (Fehler 0x48). Infektionsherd liegt in den letzten 2 Wochen!',
        priority: 'high',
        virusClue: 'anomaly',
      },
      {
        id: 'eliza-optic',
        dayOffset: 1,
        time: '10:30',
        title: 'Optik- & Sprach-Abgleich',
        location: 'MedTech-Klinik · Sektor 3',
        note: 'Routine-Diagnose für Sensorik, Emotions-Matrix und Stimmmodulation.',
        priority: 'normal',
      },
      {
        id: 'eliza-market',
        dayOffset: 2,
        time: '16:30',
        title: 'Einkauf am Nachtmarkt',
        location: 'Downtown Basar · Sektor 7',
        note: 'Frische Synth-Kräuter, Gewürze und Ersatzkerzen für Kapsel 3B holen.',
        priority: 'normal',
      },
      {
        id: 'eliza-walk',
        dayOffset: 5,
        time: '21:00',
        title: 'Abendspaziergang am Hafen',
        location: 'Hafenpromenade · Sektor Nordwest',
        note: 'Ausflug mit Kai – ideal, sobald die Regenfront über Sektor 7 abzieht.',
        priority: 'normal',
      },
    ],
    []
  );

  const isElizaProfile = activeProfile === 'eliza';
  const allProfileAppointments = isElizaProfile ? elizaAppointments : kaiAppointments;

  const shortDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat('de-DE', {
        weekday: 'short',
        day: '2-digit',
        month: '2-digit',
      }),
    []
  );

  const formatOffsetShort = (offset: number): string => {
    if (offset === 0) return 'Heute';
    if (offset === -1) return 'Gestern';
    if (offset === 1) return 'Morgen';
    return shortDateFormatter.format(addDays(cyberToday, offset));
  };

  const visibleAppointments = useMemo(() => {
    if (calendarScope === 'day') {
      return allProfileAppointments.filter((a) => a.dayOffset === selectedDayOffset);
    }
    const minWeekOffset = weekDays[0]?.offset ?? selectedDayOffset;
    const maxWeekOffset = weekDays[6]?.offset ?? selectedDayOffset;
    return allProfileAppointments
      .filter((a) => a.dayOffset >= minWeekOffset && a.dayOffset <= maxWeekOffset)
      .sort((a, b) => a.dayOffset - b.dayOffset || a.time.localeCompare(b.time));
  }, [allProfileAppointments, calendarScope, selectedDayOffset, weekDays]);

  const selectedAppointment =
    visibleAppointments.find((a) => a.id === selectedAppointmentId) ??
    visibleAppointments[0] ??
    null;

  const clampOffset = (next: number) =>
    Math.max(MIN_DAY_OFFSET, Math.min(MAX_DAY_OFFSET, next));

  const updateDayOffset = (nextOffset: number, profileOverride?: PanelProfile) => {
    const clamped = clampOffset(nextOffset);
    setSelectedDayOffset(clamped);
    const list = (profileOverride ?? activeProfile) === 'eliza' ? elizaAppointments : kaiAppointments;
    const matchDay = list.find((a) => a.dayOffset === clamped);
    if (matchDay) {
      setSelectedAppointmentId(matchDay.id);
    }
  };

  const handleProfileChange = (nextProfile: PanelProfile) => {
    if (nextProfile === activeProfile) return;
    tronSounds.playBeep();
    setActiveProfile(nextProfile);
    const list = nextProfile === 'eliza' ? elizaAppointments : kaiAppointments;
    const sameDay = list.find((a) => a.dayOffset === selectedDayOffset);
    const fallback = list.find((a) => a.dayOffset === 0) ?? list[0];
    setSelectedAppointmentId((sameDay ?? fallback).id);
  };

  const selectedWeatherDay = forecastDays[selectedWeatherIdx] ?? forecastDays[0];
  const elizaAnomalyCount = useMemo(
    () => elizaAppointments.filter((a) => a.virusClue === 'anomaly' || a.virusClue === 'suspect').length,
    [elizaAppointments]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#02050d]/85 backdrop-blur-md select-none"
      onClick={(e) => {
        e.stopPropagation();
        tronSounds.playTick();
        onClose();
      }}
    >
      <div
        className="w-full max-w-[1140px] max-h-[92vh] flex flex-col rounded-2xl border border-cyan-400/50 bg-[#030711]/95 p-3 sm:p-4 shadow-[0_0_50px_rgba(0,242,255,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 mb-2.5 border-b border-cyan-500/30 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg border border-cyan-400/60 bg-cyan-950/50 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(0,242,255,0.22)]">
              <Monitor className="w-4 h-4 text-cyan-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-orbitron font-bold text-white tracking-wider truncate">
                WAND-HOLO-PANEL // KAPSEL 3B
              </h2>
              <p className="text-[11px] font-mono-code text-cyan-300/80 truncate">
                ROOMS-OS v4.8 · 7-Tage-Wetter, Systemdatum &amp; Kalender-Log (Kai / Eliza)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Profil-Schalter: Kai <-> Eliza */}
            <div
              role="group"
              aria-label="Kalenderprofil umschalten zwischen Kai und Eliza"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-cyan-400/40 bg-[#071526]/90 shadow-[0_0_12px_rgba(0,242,255,0.12)]"
            >
              <button
                type="button"
                onClick={() => handleProfileChange('kai')}
                className={`text-[11px] font-orbitron font-bold tracking-wider transition-colors cursor-pointer ${
                  !isElizaProfile ? 'text-orange-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                KAI
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={isElizaProfile}
                aria-label="Zwischen Kai und Eliza umschalten"
                onClick={() => handleProfileChange(isElizaProfile ? 'kai' : 'eliza')}
                className={`relative w-10 h-5 rounded-full border transition-colors cursor-pointer ${
                  isElizaProfile
                    ? 'bg-fuchsia-950/80 border-fuchsia-400/80'
                    : 'bg-orange-950/70 border-orange-400/75'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-3.5 h-3.5 rounded-full transition-all shadow-[0_0_8px_currentColor] ${
                    isElizaProfile
                      ? 'left-[21px] bg-fuchsia-300 text-fuchsia-300'
                      : 'left-[2px] bg-orange-300 text-orange-300'
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => handleProfileChange('eliza')}
                className={`flex items-center gap-1 text-[11px] font-orbitron font-bold tracking-wider transition-colors cursor-pointer ${
                  isElizaProfile ? 'text-fuchsia-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Heart className="w-3 h-3" />
                <span>ELIZA</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                tronSounds.playTick();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-cyan-400/70 bg-cyan-950/70 hover:bg-cyan-900/80 hover:border-white text-cyan-100 text-xs font-orbitron font-bold tracking-wider transition-colors cursor-pointer shrink-0 shadow-[0_0_12px_rgba(0,242,255,0.25)]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Zurück</span>
            </button>
          </div>
        </div>

        {/* Hologram Display Frame */}
        <div className="relative flex-1 min-h-0 rounded-xl border border-cyan-400/45 bg-gradient-to-br from-[#061324]/95 via-[#040c18]/95 to-[#081726]/95 overflow-y-auto p-3 sm:p-4 shadow-[inset_0_0_40px_rgba(0,242,255,0.12),0_0_24px_rgba(0,242,255,0.12)] flex flex-col gap-3">
          {/* Subtle Hologram Scanline */}
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(110,247,255,0.18) 0px, rgba(110,247,255,0.18) 1px, transparent 1px, transparent 4px)',
            }}
          />

          {/* 1. DATUM & SYSTEMZEIT BANNER */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border border-cyan-400/35 bg-[#04101f]/80">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-orange-400 shrink-0" />
              <div>
                <div className="text-[10px] font-mono-code text-cyan-300/70 tracking-widest uppercase">
                  SEKTOR 7 // SYSTEMDATUM {selectedDayOffset !== 0 ? `· ANSICHT: ${relativeDayBadge}` : ''}
                </div>
                <div className="text-xs sm:text-sm font-orbitron font-bold text-white tracking-wider">
                  {selectedDayOffset === 0 ? formattedTodayDate : formattedSelectedDate}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {isElizaProfile && (
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded border border-rose-400/45 bg-rose-950/40 text-[10px] font-mono-code text-rose-200">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>HERZ-LOG: {elizaAnomalyCount} verdächtige Kontakte in den letzten 2 Wochen</span>
                </div>
              )}

              <div className="text-right">
                <div className="text-[10px] font-mono-code text-emerald-300/80 uppercase tracking-wider">
                  Wohnblock ROOMS · 3B
                </div>
                <div className="flex items-center justify-end gap-1.5 text-sm sm:text-base font-mono-code font-bold text-cyan-200">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{liveTime}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. HAUPTBEREICH: 7-TAGE-WETTER (LINKS, 5 COLS) & KALENDER MIT TAGE/WOCHEN (RECHTS, 7 COLS) */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
            {/* LEFT: 7-TAGE-WETTERPROGNOSE */}
            <div className="lg:col-span-5 flex flex-col rounded-lg border border-cyan-500/30 bg-[#040c18]/85 p-3 gap-2.5">
              <div className="flex items-center justify-between gap-2 border-b border-cyan-500/20 pb-2">
                <div className="flex items-center gap-2">
                  {renderWeatherIcon(selectedWeatherDay.kind, 'w-5 h-5')}
                  <div>
                    <h3 className="text-xs font-orbitron font-bold text-cyan-100 tracking-wider uppercase">
                      7-Tage-Wetter · Sektor 7
                    </h3>
                    <p className="text-[10px] font-mono-code text-cyan-300/70">
                      Atmo-Sensor Dachantenne Nord
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-lg font-orbitron font-bold text-white">
                    {selectedWeatherDay.tempMax}°C
                  </span>
                  <span className="text-[11px] font-mono-code text-cyan-300/75 ml-1.5">
                    / {selectedWeatherDay.tempMin}°
                  </span>
                </div>
              </div>

              {/* Selected Day Quick Detail Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-cyan-950/35 border border-cyan-400/25 text-[11px] font-mono-code">
                <div className="flex items-center gap-2 text-cyan-100">
                  <span className="font-bold text-orange-300">{selectedWeatherDay.label}:</span>
                  <span>{selectedWeatherDay.condition}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-300">
                  <span className="flex items-center gap-1" title="Regenwahrscheinlichkeit">
                    <Droplets className="w-3 h-3 text-cyan-400" />
                    {selectedWeatherDay.rainChance}%
                  </span>
                  <span className="flex items-center gap-1" title="Windgeschwindigkeit">
                    <Wind className="w-3 h-3 text-emerald-300" />
                    {selectedWeatherDay.windKmh} km/h
                  </span>
                </div>
                <p className="w-full text-[10px] text-slate-300/85 leading-snug">
                  {selectedWeatherDay.detail}
                </p>
              </div>

              {/* 7-Day Forecast List */}
              <div className="flex flex-col gap-1">
                {forecastDays.map((day, idx) => {
                  const isSelected = idx === selectedWeatherIdx;
                  const leftPct = Math.max(0, Math.min(80, (day.tempMin / 14) * 100));
                  const widthPct = Math.max(14, ((day.tempMax - day.tempMin) / 14) * 100);
                  return (
                    <button
                      key={day.offset}
                      type="button"
                      onClick={() => {
                        tronSounds.playTick(680);
                        setSelectedWeatherIdx(idx);
                      }}
                      className={`w-full grid grid-cols-[68px_22px_1fr_42px_74px] items-center gap-1.5 px-2 py-1.5 rounded-md text-left font-mono-code text-[11px] transition-colors cursor-pointer border ${
                        isSelected
                          ? 'bg-cyan-900/40 border-cyan-400/70 text-white'
                          : 'bg-[#061120]/60 border-transparent hover:border-cyan-500/35 hover:bg-[#08172b] text-slate-200'
                      }`}
                    >
                      <div className="truncate">
                        <span
                          className={
                            idx === 0 ? 'text-emerald-300 font-bold' : 'text-cyan-100 font-semibold'
                          }
                        >
                          {day.label}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1">{day.dateStr}</span>
                      </div>

                      <div className="flex justify-center">
                        {renderWeatherIcon(day.kind, 'w-4 h-4')}
                      </div>

                      <div className="truncate text-slate-200">{day.condition}</div>

                      <div className="text-right text-[10px] text-cyan-300/85">
                        {day.rainChance}%
                      </div>

                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400 w-4 text-right">
                          {day.tempMin}°
                        </span>
                        <div className="relative flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-cyan-400 to-orange-400"
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-white font-semibold w-4">
                          {day.tempMax}°
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: KALENDER MIT TAGE/WOCHEN-STEUERUNG & VIRUS-SPURENSUCHE */}
            <div
              className={`lg:col-span-7 flex flex-col rounded-lg border bg-[#080d1a]/85 p-3 gap-2.5 transition-colors ${
                isElizaProfile ? 'border-fuchsia-400/35' : 'border-orange-400/30'
              }`}
            >
              {/* Header + Tage/Wochen-Ansicht Toggle */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 border-b pb-2 ${
                  isElizaProfile ? 'border-fuchsia-400/25' : 'border-orange-400/20'
                }`}
              >
                <div>
                  <h3
                    className={`text-xs font-orbitron font-bold tracking-wider uppercase ${
                      isElizaProfile ? 'text-fuchsia-200' : 'text-orange-200'
                    }`}
                  >
                    Kalender // {isElizaProfile ? 'Eliza' : 'Kai'}
                  </h3>
                  <p className="text-[10px] font-mono-code text-slate-400">
                    {isElizaProfile
                      ? 'Begleiterin · HERZ-Verlauf & Kontaktpunkte prüfen'
                      : 'Persönlicher Holo-Planer'}
                  </p>
                </div>

                {/* Tage / Wochen Ansichtsmodus */}
                <div className="flex items-center gap-2">
                  <div
                    role="group"
                    aria-label="Kalenderansicht Tage oder Wochen"
                    className="inline-flex rounded-md border border-cyan-500/35 bg-[#040a14] p-0.5 text-[10px] font-orbitron font-bold"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        tronSounds.playTick(700);
                        setCalendarScope('day');
                      }}
                      className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        calendarScope === 'day'
                          ? isElizaProfile
                            ? 'bg-fuchsia-500/30 text-fuchsia-100 border border-fuchsia-400/60'
                            : 'bg-orange-500/30 text-orange-100 border border-orange-400/60'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      TAGE
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        tronSounds.playTick(760);
                        setCalendarScope('week');
                      }}
                      className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                        calendarScope === 'week'
                          ? isElizaProfile
                            ? 'bg-fuchsia-500/30 text-fuchsia-100 border border-fuchsia-400/60'
                            : 'bg-orange-500/30 text-orange-100 border border-orange-400/60'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      WOCHEN
                    </button>
                  </div>

                  <span
                    className={`px-2 py-1 rounded border text-[10px] font-mono-code ${
                      isElizaProfile
                        ? 'bg-fuchsia-950/60 border-fuchsia-400/50 text-fuchsia-200'
                        : 'bg-orange-950/60 border-orange-400/50 text-orange-200'
                    }`}
                  >
                    {isElizaProfile ? 'HERZ-SYNC' : 'SYNC OK'}
                  </span>
                </div>
              </div>

              {/* Navigation Controls: Wochen & Tage blättern */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border border-cyan-500/25 bg-[#040c18]/90">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={selectedDayOffset <= MIN_DAY_OFFSET}
                    onClick={() => {
                      tronSounds.playTick(620);
                      updateDayOffset(selectedDayOffset - 7);
                    }}
                    title="1 Woche zurück"
                    className="flex items-center gap-0.5 px-2 py-1 rounded border border-cyan-500/30 bg-[#081326] hover:border-cyan-300 text-[10px] font-mono-code text-cyan-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3 h-3" />
                    <span>Woche</span>
                  </button>
                  <button
                    type="button"
                    disabled={selectedDayOffset <= MIN_DAY_OFFSET}
                    onClick={() => {
                      tronSounds.playTick(660);
                      updateDayOffset(selectedDayOffset - 1);
                    }}
                    title="1 Tag zurück"
                    className="flex items-center gap-0.5 px-2 py-1 rounded border border-cyan-500/30 bg-[#081326] hover:border-cyan-300 text-[10px] font-mono-code text-cyan-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3 h-3" />
                    <span>Tag</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono-code">
                  <span className="text-slate-200 font-semibold">{weekLabel}</span>
                  {selectedDayOffset !== 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        tronSounds.playBeep();
                        updateDayOffset(0);
                      }}
                      className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-400/50 text-[10px] text-emerald-200 hover:border-emerald-300 cursor-pointer"
                    >
                      Heute
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={selectedDayOffset >= MAX_DAY_OFFSET}
                    onClick={() => {
                      tronSounds.playTick(700);
                      updateDayOffset(selectedDayOffset + 1);
                    }}
                    title="1 Tag vor"
                    className="flex items-center gap-0.5 px-2 py-1 rounded border border-cyan-500/30 bg-[#081326] hover:border-cyan-300 text-[10px] font-mono-code text-cyan-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Tag</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={selectedDayOffset >= MAX_DAY_OFFSET}
                    onClick={() => {
                      tronSounds.playTick(740);
                      updateDayOffset(selectedDayOffset + 7);
                    }}
                    title="1 Woche vor"
                    className="flex items-center gap-0.5 px-2 py-1 rounded border border-cyan-500/30 bg-[#081326] hover:border-cyan-300 text-[10px] font-mono-code text-cyan-200 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Woche</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* 7-Tage-Wochenleiste (direkte Tagesauswahl mit Hinweis-Markern) */}
              <div className="grid grid-cols-7 gap-1">
                {weekDays.map((wd) => {
                  const dayEntries = allProfileAppointments.filter((a) => a.dayOffset === wd.offset);
                  const hasAnomaly =
                    isElizaProfile &&
                    dayEntries.some((a) => a.virusClue === 'anomaly' || a.virusClue === 'suspect');
                  const isSelectedDay = wd.offset === selectedDayOffset;
                  const isToday = wd.offset === 0;
                  const outOfRange = wd.offset < MIN_DAY_OFFSET || wd.offset > MAX_DAY_OFFSET;

                  return (
                    <button
                      key={wd.offset}
                      type="button"
                      disabled={outOfRange}
                      onClick={() => {
                        tronSounds.playTick(720);
                        updateDayOffset(wd.offset);
                      }}
                      className={`flex flex-col items-center py-1.5 px-1 rounded-md border font-mono-code transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                        isSelectedDay
                          ? isElizaProfile
                            ? 'bg-fuchsia-950/50 border-fuchsia-400 text-white'
                            : 'bg-orange-950/45 border-orange-400 text-white'
                          : isToday
                          ? 'bg-emerald-950/30 border-emerald-400/50 text-emerald-200 hover:border-emerald-300'
                          : 'bg-[#06101e] border-slate-800 text-slate-300 hover:border-cyan-500/50'
                      }`}
                    >
                      <span className="text-[9px] uppercase text-slate-400">{wd.shortWeekday}</span>
                      <span className="text-[11px] font-bold">{wd.dayNum}</span>
                      <div className="flex items-center gap-0.5 h-2 mt-0.5">
                        {dayEntries.length > 0 && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              hasAnomaly
                                ? 'bg-rose-400 animate-pulse'
                                : isElizaProfile
                                ? 'bg-fuchsia-400'
                                : 'bg-cyan-400'
                            }`}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Terminliste für gewählten Tag oder gewählte Woche */}
              <div className="flex flex-col gap-1.5 min-h-[168px] max-h-[220px] overflow-y-auto pr-0.5">
                {visibleAppointments.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-6 rounded-md border border-dashed border-slate-700/80 bg-[#050b16]/70">
                    <p className="text-xs font-mono-code text-slate-300 mb-2">
                      Für {formatOffsetShort(selectedDayOffset)} liegen keine Kalendereinträge vor.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        tronSounds.playTick();
                        setCalendarScope('week');
                      }}
                      className="px-3 py-1 rounded border border-cyan-400/60 bg-cyan-950/50 text-[11px] font-mono-code text-cyan-200 hover:bg-cyan-900/60 cursor-pointer"
                    >
                      Ganze Woche anzeigen
                    </button>
                  </div>
                ) : (
                  visibleAppointments.map((apt) => {
                    const isActive = apt.id === selectedAppointment?.id;
                    const isUrgent = apt.priority === 'urgent';
                    const isVirusAnomaly = isElizaProfile && apt.virusClue === 'anomaly';
                    const isVirusSuspect = isElizaProfile && apt.virusClue === 'suspect';

                    return (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={() => {
                          tronSounds.playTick(740);
                          setSelectedDayOffset(apt.dayOffset);
                          setSelectedAppointmentId(apt.id);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                          isActive
                            ? isVirusAnomaly
                              ? 'bg-rose-950/40 border-rose-400/85 shadow-[0_0_14px_rgba(244,63,94,0.22)]'
                              : isElizaProfile
                              ? 'bg-fuchsia-950/35 border-fuchsia-400/75 shadow-[0_0_12px_rgba(232,121,249,0.18)]'
                              : 'bg-orange-950/35 border-orange-400/75 shadow-[0_0_12px_rgba(255,157,66,0.16)]'
                            : isVirusAnomaly
                            ? 'bg-rose-950/15 border-rose-500/40 hover:border-rose-400'
                            : 'bg-[#07101d]/70 border-slate-800 hover:border-cyan-500/40 hover:bg-[#0b1627]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span
                            className={`text-[10px] font-mono-code font-bold tracking-wider ${
                              isVirusAnomaly
                                ? 'text-rose-300'
                                : isUrgent
                                ? 'text-emerald-300'
                                : apt.priority === 'high'
                                ? isElizaProfile
                                  ? 'text-fuchsia-300'
                                  : 'text-orange-300'
                                : 'text-cyan-300/80'
                            }`}
                          >
                            {formatOffsetShort(apt.dayOffset).toUpperCase()} · {apt.time}
                          </span>

                          {isVirusAnomaly ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-950/80 border border-rose-400/60 text-[9px] font-orbitron font-bold text-rose-200">
                              <AlertTriangle className="w-2.5 h-2.5 text-rose-300" />
                              SIGNATUR 0x48
                            </span>
                          ) : isVirusSuspect ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-400/50 text-[9px] font-orbitron font-bold text-amber-200">
                              AUFFÄLLIG
                            </span>
                          ) : isUrgent ? (
                            <span className="text-[9px] font-orbitron font-bold text-emerald-300 animate-pulse">
                              AKTUELL
                            </span>
                          ) : null}
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold text-white truncate">
                            {apt.title}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] font-mono-code text-slate-400 truncate shrink-0">
                            <MapPin className="w-3 h-3 text-cyan-400/80 shrink-0" />
                            <span>{apt.location}</span>
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Selected Appointment Note / Forensik-Detail Box */}
              <div
                className={`mt-auto px-3 py-2 rounded-md border text-[11px] font-mono-code leading-snug ${
                  isElizaProfile && selectedAppointment?.virusClue === 'anomaly'
                    ? 'border-rose-400/55 bg-rose-950/30 text-rose-100'
                    : isElizaProfile && selectedAppointment?.virusClue === 'suspect'
                    ? 'border-amber-400/45 bg-amber-950/25 text-amber-100'
                    : 'border-cyan-500/25 bg-[#040a14]/90 text-cyan-100/90'
                }`}
              >
                {selectedAppointment ? (
                  <>
                    <span
                      className={`font-bold ${
                        isElizaProfile && selectedAppointment.virusClue === 'anomaly'
                          ? 'text-rose-300'
                          : isElizaProfile
                          ? 'text-fuchsia-300'
                          : 'text-orange-300'
                      }`}
                    >
                      {isElizaProfile && selectedAppointment.virusClue === 'anomaly'
                        ? 'Virus-Analyse: '
                        : 'Notiz: '}
                    </span>
                    {selectedAppointment.note}
                  </>
                ) : (
                  <span className="text-slate-400">
                    Blättere mit „◀ Woche“ oder „◀ Tag“, um frühere Einträge zu untersuchen.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Caption */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-lg border border-cyan-500/25 bg-[#060c19]/90 shrink-0">
          <span className="text-xs font-mono-code text-cyan-200 truncate">
            {isElizaProfile
              ? 'Tipp: Blättere in Elizas Kalender 1–2 Wochen zurück, um verdächtige Kontaktpunkte (0x48) aufzuspüren.'
              : `Nächster Termin (Kai): ${kaiAppointments.find((a) => a.dayOffset === 0)?.time ?? '00:30'} Uhr – ${kaiAppointments.find((a) => a.dayOffset === 0)?.title ?? ''}`}
          </span>
          <span className="text-[10px] font-mono-code text-slate-400 hidden sm:inline shrink-0">
            ESC oder „Zurück“ zum Schließen
          </span>
        </div>
      </div>
    </div>
  );
};
