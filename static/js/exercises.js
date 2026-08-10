/**
 * Barcha mashqlar uchun statik ma'lumotlar (savollar bazasi).
 * Har bir o'yin turi uchun savollar shu yerda saqlanadi.
 * Xohlasangiz shu massivlarga yangi so'z/harflar qo'shishingiz mumkin.
 */

const WORD_BANK = [
  { emoji: "🍎", word: "OLMA", letter: "O" },
  { emoji: "🐱", word: "MUSHUK", letter: "M" },
  { emoji: "🐶", word: "IT", letter: "I" },
  { emoji: "🚗", word: "MASHINA", letter: "M" },
  { emoji: "🌞", word: "QUYOSH", letter: "Q" },
  { emoji: "🐟", word: "BALIQ", letter: "B" },
  { emoji: "🍌", word: "BANAN", letter: "B" },
  { emoji: "🏠", word: "UY", letter: "U" },
  { emoji: "🌸", word: "GUL", letter: "G" },
  { emoji: "⭐", word: "YULDUZ", letter: "Y" },
  { emoji: "🐦", word: "QUSH", letter: "Q" },
  { emoji: "🦋", word: "KAPALAK", letter: "K" },
  { emoji: "🍉", word: "TARVUZ", letter: "T" },
  { emoji: "🐮", word: "SIGIR", letter: "S" },
  { emoji: "🚀", word: "RAKETA", letter: "R" },
];

const LETTERS_ALL = ["A", "B", "D", "E", "G", "I", "K", "M", "O", "Q", "R", "S", "T", "U", "Y"];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom(arr, n) {
  return shuffle(arr).slice(0, n);
}

/** 1) "Harflarni top" o'yini uchun savollar generatsiyasi */
function generateLettersQuestions(count = 6) {
  const items = pickRandom(WORD_BANK, count);
  return items.map((item) => {
    const wrongLetters = pickRandom(
      LETTERS_ALL.filter((l) => l !== item.letter),
      3
    );
    const options = shuffle([item.letter, ...wrongLetters]);
    return {
      type: "letters",
      emoji: item.emoji,
      question: `"${item.word}" so'zi qaysi harf bilan boshlanadi?`,
      options,
      answer: item.letter,
    };
  });
}

/** 2) "Tovushni ayt" o'yini: so'z talaffuz qilinadi (TTS), bola mos rasmni topadi */
function generateSoundsQuestions(count = 6) {
  const items = pickRandom(WORD_BANK, count);
  return items.map((item) => {
    const wrongItems = pickRandom(
      WORD_BANK.filter((w) => w.word !== item.word),
      3
    );
    const options = shuffle([item, ...wrongItems]);
    return {
      type: "sounds",
      speakWord: item.word,
      question: `Eshiting va to'g'ri rasmni tanlang 🔊`,
      options: options.map((o) => ({ label: o.emoji, value: o.word })),
      answer: item.word,
    };
  });
}

/** 3) "Rasm va so'z" o'yini: rasm ko'rsatiladi, mos so'zni tanlash kerak */
function generateWordsQuestions(count = 6) {
  const items = pickRandom(WORD_BANK, count);
  return items.map((item) => {
    const wrongItems = pickRandom(
      WORD_BANK.filter((w) => w.word !== item.word),
      3
    );
    const options = shuffle([item.word, ...wrongItems.map((w) => w.word)]);
    return {
      type: "words",
      emoji: item.emoji,
      question: "Rasmga mos so'zni tanlang",
      options,
      answer: item.word,
    };
  });
}

const GAME_GENERATORS = {
  letters: generateLettersQuestions,
  sounds: generateSoundsQuestions,
  words: generateWordsQuestions,
};

const GAME_TITLES = {
  letters: "Harflarni top",
  sounds: "Tovushni ayt",
  words: "Rasm va so'z",
};
