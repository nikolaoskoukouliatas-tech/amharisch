// Amharisch hören: kleine Lern-Webseite ohne Login.
// Fortschritt wird nur im Browser gespeichert (localStorage).

(function () {
  "use strict";

  const app = document.getElementById("app");
  const STORE_KEY = "amh.progress.v1";

  const ICON = {
    speaker: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    back: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    check: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    cross: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    // Selbst gezeichnet: die ineinanderliegenden Kreuze auf dem Dach von Bete Giyorgis (Lalibela)
    cross3: '<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M20 2h24v18h18v24H44v18H20V44H2V20h18z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="miter"/><path d="M26 11h12v15h15v12H38v15H26V38H11V26h15z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M29.5 21h5v8.5H43v5h-8.5V43h-5v-8.5H21v-5h8.5z" fill="var(--sun)"/></svg>',
    lock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };

  // ---------- Hilfsfunktionen ----------

  // Element bauen: h("button", {class: "x", onclick: fn}, ["Text", child])
  function h(tag, attrs, children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v; // nur für die festen Icons oben
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of [].concat(children || [])) {
      if (c === null || c === undefined || c === false) continue;
      el.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return el;
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) { /* privat-Modus o. ä. */ }
  }

  // ---------- Aussprache ----------

  let amVoice = null;
  let currentAudio = null;
  function findVoice() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    amVoice = voices.find(v => /^am([-_]|$)/i.test(v.lang)) || null;
  }
  if ("speechSynthesis" in window) {
    findVoice();
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      findVoice();
      // Stimme kam erst später: Hinweis wieder ausblenden
      if (amVoice && state.noVoice) { state.noVoice = false; render(); }
    });
  }

  // Spielt ein Wort ab. Gibt false zurück, wenn es keine Möglichkeit gibt.
  function speak(word, slow) {
    if (word.audio) {
      // vorherige Aufnahme stoppen, damit sich nichts überlagert
      if (currentAudio) currentAudio.pause();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      const a = new Audio(word.audio);
      a.playbackRate = slow ? 0.75 : 1;
      currentAudio = a;
      a.play().catch(() => {});
      return true;
    }
    findVoice();
    if (!amVoice) {
      if (!state.noVoice) { state.noVoice = true; render(); }
      return false;
    }
    if (currentAudio) currentAudio.pause();
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word.ethi);
    u.voice = amVoice;
    u.lang = amVoice.lang;
    u.rate = slow ? 0.6 : 0.9;
    window.speechSynthesis.speak(u);
    return true;
  }

  function voiceNote() {
    return h("p", { class: "note", role: "status" },
      "Auf diesem Gerät gibt es keine amharische Computerstimme. Am PC klappt es vermutlich mit Microsoft Edge. Echte Aufnahmen kommen später.");
  }

  // ---------- Zustand ----------

  const state = {
    view: "home",
    lesson: null,
    idx: 0,          // Lernkarte
    questions: [],
    q: 0,            // aktuelle Frage
    picked: null,    // gewählte Antwort
    revealed: false, // Wort im Hörquiz angezeigt
    correct: 0,
    noVoice: false
  };
  let lastView = null;

  function go(view) {
    state.view = view;
    render();
    window.scrollTo(0, 0);
  }

  function startLesson(lesson) {
    state.lesson = lesson;
    state.idx = 0;
    go("learn");
  }

  function buildQuestions(lesson) {
    const meanings = lesson.words.map(w => w.de);
    const qs = [];
    for (const w of lesson.words) {
      const wrong = shuffle(meanings.filter(m => m !== w.de).concat(lesson.distractors || [])).slice(0, 3);
      qs.push({ type: "hear", word: w, answer: w.de, options: shuffle([w.de].concat(wrong)) });
      qs.push({ type: "pick", word: w, answer: w.latin, options: shuffle(lesson.words.map(x => x.latin)) });
    }
    return shuffle(qs);
  }

  function startQuiz() {
    state.questions = buildQuestions(state.lesson);
    state.q = 0;
    state.correct = 0;
    state.picked = null;
    state.revealed = false;
    go("quiz");
    autoPlay();
  }

  function autoPlay() {
    const q = state.questions[state.q];
    if (q && q.type === "hear") speak(q.word, false);
  }

  function answer(option) {
    if (state.picked !== null) return;
    const q = state.questions[state.q];
    state.picked = option;
    if (option === q.answer) state.correct++;
    render();
    if (q.type === "pick") speak(q.word, false);
  }

  function nextQuestion() {
    if (state.q + 1 >= state.questions.length) {
      const p = loadProgress();
      const prev = p[state.lesson.id] || {};
      p[state.lesson.id] = {
        best: Math.max(prev.best || 0, state.correct),
        total: state.questions.length,
        last: state.correct,
        doneAt: new Date().toISOString()
      };
      saveProgress(p);
      go("done");
      return;
    }
    state.q++;
    state.picked = null;
    state.revealed = false;
    render();
    autoPlay();
  }

  // ---------- Ansichten ----------

  function viewHome() {
    const progress = loadProgress();
    const doneCount = LESSONS.filter(l => !l.locked && progress[l.id]).length;
    const items = LESSONS.map((l, i) => {
      const num = h("span", { class: "num" }, String(i + 1));
      if (l.locked) {
        return h("div", { class: "lesson" }, [
          num,
          h("span", { class: "txt" }, [h("span", { class: "title" }, l.title), h("span", { class: "sub" }, "Kommt bald")]),
          h("span", { class: "tag", html: ICON.lock, role: "img", "aria-label": "Noch gesperrt" })
        ]);
      }
      const done = progress[l.id];
      const sub = done ? "Zuletzt " + done.last + " von " + done.total + " richtig" : l.words.length + " Wörter";
      return h("button", { class: "lesson open", type: "button", onclick: () => startLesson(l) }, [
        num,
        h("span", { class: "txt" }, [h("span", { class: "title" }, l.title), h("span", { class: "sub" }, sub)]),
        h("span", { class: "tag" }, done ? "Nochmal" : "Start")
      ]);
    });

    return [
      h("header", { class: "hero" }, [
        h("div", { class: "hero-top" }, [
          h("span", { html: ICON.cross3 }),
          h("div", { class: "stack" }, [
            h("span", { class: "eyebrow" }, "Amharisch · Grundlagen"),
            h("h1", { tabindex: "-1" }, "Hören und sprechen")
          ])
        ]),
        h("p", { class: "muted" }, "Ohne Lesen und Schreiben. Eine Lektion dauert etwa fünf Minuten."),
        h("div", { class: "stack" }, [
          h("span", { class: "progress-label", id: "overall-label" }, doneCount + " von " + LESSONS.length + " Lektionen geschafft"),
          h("div", { class: "tibeb-progress", role: "progressbar", "aria-labelledby": "overall-label", "aria-valuemin": "0", "aria-valuemax": String(LESSONS.length), "aria-valuenow": String(doneCount) },
            h("div", { style: "width:" + Math.round((doneCount / LESSONS.length) * 100) + "%" }))
        ])
      ]),
      h("div", { class: "lessons" }, items),
      h("p", { class: "note" }, "Testversion. Die Wörter sind noch nicht von Muttersprachlern geprüft, und die Aussprache kommt größtenteils von einer Computerstimme."),
      h("p", { class: "foot" }, [
        "Das Zeichen oben ist dem Dach der Felsenkirche Bete Giyorgis in Lalibela nachempfunden. ",
        "Dein Fortschritt wird nur in diesem Browser gespeichert."
      ])
    ];
  }

  function topbar(icon, label, onBack, done, total) {
    return h("div", { class: "topbar" }, [
      h("button", { class: "iconbtn", type: "button", "aria-label": label, html: icon, onclick: onBack }),
      h("div", { class: "bar", role: "progressbar", "aria-label": "Fortschritt", "aria-valuemin": "0", "aria-valuemax": String(total), "aria-valuenow": String(done) },
        h("div", { style: "width:" + Math.round((done / total) * 100) + "%" })),
      h("span", { class: "count" }, done + " von " + total)
    ]);
  }

  function viewLearn() {
    const words = state.lesson.words;
    const w = words[state.idx];
    const last = state.idx === words.length - 1;

    return [
      topbar(ICON.back, "Zur Übersicht", () => go("home"), state.idx + 1, words.length),
      h("div", { class: "card" }, [
        h("span", { class: "muted" }, "Auf Deutsch: " + w.de),
        h("h1", { class: "word" + (w.latin.length > 10 ? " long" : ""), tabindex: "-1" }, w.latin),
        h("span", { class: "syll" }, w.syll),
        h("button", { class: "play", type: "button", "aria-label": w.latin + " anhören", html: ICON.speaker, onclick: () => speak(w, false) }),
        h("button", { class: "slow", type: "button", onclick: () => speak(w, true) }, "Langsam anhören"),
        w.audio
          ? (w.audioLabel ? h("span", { class: "chip" }, w.audioLabel) : null)
          : h("span", { class: "chip" }, "Computerstimme, vorläufig"),
        h("p", { class: "explain" }, w.note),
        state.noVoice && !w.audio ? voiceNote() : null
      ]),
      h("button", {
        class: "primary", type: "button",
        onclick: () => { if (last) startQuiz(); else { state.idx++; render(); } }
      }, last ? "Zum Quiz" : "Weiter")
    ];
  }

  function viewQuiz() {
    const q = state.questions[state.q];
    const w = q.word;
    const answered = state.picked !== null;
    const isRight = state.picked === q.answer;

    const head = q.type === "hear"
      ? [
          h("h1", { tabindex: "-1" }, "Was heißt das?"),
          h("div", { class: "listen" }, [
            h("button", { class: "play small", type: "button", "aria-label": "Wort anhören", html: ICON.speaker, onclick: () => speak(w, false) }),
            h("div", { class: "stack" }, [
              h("span", { class: "muted" }, "Hör zu und wähle die Bedeutung."),
              state.revealed || answered
                ? h("strong", {}, w.latin)
                : h("button", { class: "reveal", type: "button", onclick: () => { state.revealed = true; render(); } }, "Wort anzeigen")
            ])
          ])
        ]
      : [
          h("h1", { tabindex: "-1" }, "Wie sagt man das?"),
          h("p", { class: "prompt" }, "„" + w.de + "“")
        ];

    const options = h("div", { class: "options" }, q.options.map(opt => {
      let cls = "option";
      let icon = null;
      if (answered && opt === q.answer) { cls += " right"; icon = ICON.check; }
      else if (answered && opt === state.picked) { cls += " wrong"; icon = ICON.cross; }
      return h("button", { class: cls, type: "button", disabled: answered, onclick: () => answer(opt) },
        [h("span", {}, opt), icon ? h("span", { html: icon, role: "img", "aria-label": opt === q.answer ? "richtig" : "falsch" }) : null]);
    }));

    const lastQ = state.q + 1 >= state.questions.length;
    const feedback = answered
      ? h("div", { class: "feedback " + (isRight ? "ok" : "bad"), role: "status" }, [
          h("div", { class: "stack" }, [
            h("strong", {}, isRight ? "Richtig" : "Nicht ganz"),
            h("span", {}, w.latin + " heißt " + w.de + ".")
          ]),
          h("button", { class: "primary", type: "button", onclick: nextQuestion }, lastQ ? "Ergebnis ansehen" : "Weiter")
        ])
      : null;

    return [
      topbar(ICON.close, "Quiz beenden", () => go("home"), state.q + 1, state.questions.length),
      ...head,
      options,
      state.noVoice && q.type === "hear" && !w.audio ? voiceNote() : null,
      feedback
    ];
  }

  function viewDone() {
    const l = state.lesson;
    const total = state.questions.length;
    return [
      h("div", { class: "tibeb", "aria-hidden": "true" }),
      h("div", { class: "stack" }, [
        h("span", { class: "eyebrow" }, "Lektion " + (LESSONS.indexOf(l) + 1) + " · " + l.title),
        h("h1", { tabindex: "-1" }, "Geschafft"),
        h("p", {}, "Tippe auf den Lautsprecher, um die Wörter noch einmal zu hören.")
      ]),
      h("div", { class: "list" }, l.words.map(w =>
        h("div", { class: "row" }, [
          h("span", { class: "txt" }, [h("span", { class: "w" }, w.latin), h("span", { class: "muted" }, w.de)]),
          h("button", { class: "ring", type: "button", "aria-label": w.latin + " anhören", html: ICON.speaker.replace(/40/g, "22"), onclick: () => speak(w, false) })
        ])
      )),
      h("div", { class: "score" }, [h("b", {}, state.correct + " von " + total), h("span", { class: "muted" }, "Quizfragen richtig")]),
      h("div", { class: "actions" }, [
        h("button", { class: "primary", type: "button", onclick: () => go("home") }, "Zur Übersicht"),
        h("button", { class: "secondary", type: "button", onclick: () => startLesson(l) }, "Wörter wiederholen")
      ])
    ];
  }

  function render() {
    const views = { home: viewHome, learn: viewLearn, quiz: viewQuiz, done: viewDone };
    app.replaceChildren(...views[state.view]().filter(Boolean));
    const key = state.view + ":" + state.idx + ":" + state.q;
    if (key !== lastView) {
      const heading = app.querySelector("h1");
      if (heading && lastView !== null) heading.focus({ preventScroll: true });
      lastView = key;
    }
  }

  render();
})();
