// All user-facing UI text. Code stays in English; the page is shown in Polish.
// To add another language, create e.g. en.js with the same keys and switch the imports.

/** Polish plural: plural(1, ["karta", "karty", "kart"]) → "karta"; 2–4 → "karty"; 5+ → "kart". */
const plural = (n, [one, few, many]) => {
  if (n === 1) return one;
  const tens = n % 100, units = n % 10;
  return units >= 2 && units <= 4 && (tens < 12 || tens > 14) ? few : many;
};

export const t = {
  rotation: { eyebrow: "Aktualna", title: "Rotacja", prev: "Poprzednie dodatki", next: "Następne dodatki" },
  sections: { standings: "Punktacja", rules: "Zasady" },
  status: { played: "Rozegrany", current: "Aktualny", upcoming: "Wkrótce", core: "Core" },
  expansions: {
    listTitle: "Dodatki w bloku",
    showMatches: "Zobacz pojedynki",
    locked: "Jeszcze niedostępny",
    core: "Karty core · bez punktacji",
    setSize: (cards, packs) => `${cards} ${plural(cards, ["karta", "karty", "kart"])} · ${packs} ${plural(packs, ["paczka", "paczki", "paczek"])}`,
  },
  standings: {
    title: (block) => `Punktacja ${block}`,
    progress: (done, total) => `${done}/${total} dodatków`,
    columns: { rank: "#", player: "Gracz", wins: "Zwycięstwa", points: "Pkt", packs: "Paczki", rerolls: "Re-rolle" },
  },
  closedBlock: { label: "Blok zamknięty · Zwycięzca", meta: "Blok zamknięty", noWinner: "—" },
  expansionResult: { title: "Wynik dodatku", liveTitle: "Tabela dodatku · w trakcie" },
  matches: {
    title: "Pojedynki",
    tiebreakers: "Dogrywki",
    back: "Punktacja bloku",
    progress: (done, total, format) => `${done} / ${total} ${plural(total, ["pojedynek", "pojedynki", "pojedynków"])} · ${format}`,
    pending: "Do rozegrania",
  },
  dataWarnings: {
    title: (n) => `Uwaga: w danych ${n === 1 ? "jest 1 błąd" : `są błędy (${n})`}. Błędne wyniki nie są liczone, dopóki nie zostaną poprawione.`,
    details: "Szczegóły",
  },
  errors: {
    load: "Nie udało się wczytać danych sezonu.",
    fileProtocol: "Otwórz stronę przez serwer (patrz README), nie bezpośrednio z dysku.",
  },
};
