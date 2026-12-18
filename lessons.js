// Inhalte der Lektionen.
// latin: Lautschrift in lateinischen Buchstaben (wird angezeigt)
// ethi:  amharische Schreibweise, wird NICHT angezeigt, nur an die Computerstimme gegeben
// audio: optional, Pfad zu einer echten Aufnahme (z. B. "audio/selam.mp3"). Wenn gesetzt, wird sie statt der Computerstimme abgespielt.
// audioLabel: optional, kleiner Hinweis unter dem Wort, z. B. für Testaufnahmen.
// Alle Inhalte sind noch nicht von Muttersprachlern geprüft.

const LESSONS = [
  {
    id: "l1",
    title: "Begrüßen und danken",
    words: [
      {
        id: "selam",
        latin: "Selam",
        syll: "se · lam",
        ethi: "ሰላም",
        de: "Hallo",
        note: "Begrüßung zu jeder Tageszeit. Wörtlich bedeutet es „Frieden“.",
        audio: "audio/selam.mp3",
        audioLabel: "Testaufnahme, wird noch ersetzt"
      },
      {
        id: "ameseginalehu",
        latin: "Ameseginalehu",
        syll: "a · me · se · gi · na · le · hu",
        ethi: "አመሰግናለሁ",
        de: "Danke",
        note: "Wörtlich: „Ich danke.“"
      },
      {
        id: "yikirta",
        latin: "Yikirta",
        syll: "yi · kir · ta",
        ethi: "ይቅርታ",
        de: "Entschuldigung",
        note: "Zum Entschuldigen, auch im Sinn von „Verzeihung“."
      }
    ],
    // falsche Antworten, die im Quiz zusätzlich angeboten werden
    distractors: ["Tschüss", "Bitte"]
  },
  { id: "l2", title: "Sich vorstellen", locked: true },
  { id: "l3", title: "Zahlen von 1 bis 10", locked: true },
  { id: "l4", title: "Familie", locked: true },
  { id: "l5", title: "Alltagssätze", locked: true }
];
