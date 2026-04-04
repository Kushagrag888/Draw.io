const WORDS = {
  easy: [
    'cat', 'dog', 'sun', 'moon', 'star', 'fish', 'bird', 'tree', 'house', 'car',
    'ball', 'book', 'apple', 'banana', 'chair', 'table', 'door', 'window', 'bed',
    'hat', 'shoe', 'hand', 'foot', 'eye', 'nose', 'ear', 'mouth', 'heart', 'key',
    'pen', 'cup', 'cake', 'milk', 'egg', 'bread', 'water', 'fire', 'rain', 'snow',
    'boat', 'plane', 'train', 'bike', 'flower', 'cloud', 'mountain', 'river', 'sea',
    'lion', 'bear', 'mouse', 'horse', 'duck', 'frog', 'bee', 'ant', 'spider', 'bug',
  ],
  medium: [
    'elephant', 'guitar', 'piano', 'camera', 'umbrella', 'butterfly', 'dinosaur',
    'helicopter', 'mountain', 'volcano', 'pyramid', 'castle', 'rainbow', 'telescope',
    'basketball', 'football', 'hamburger', 'pizza', 'sandwich', 'chocolate', 'ice cream',
    'sunglasses', 'backpack', 'laptop', 'smartphone', 'television', 'microphone',
    'penguin', 'crocodile', 'kangaroo', 'zebra', 'giraffe', 'dolphin', 'octopus',
    'astronaut', 'rocket', 'planet', 'galaxy', 'tornado', 'earthquake', 'waterfall',
    'skyscraper', 'bridge', 'lighthouse', 'windmill', 'tent', 'campfire', 'compass',
    'treasure', 'pirate', 'crown', 'dragon', 'unicorn', 'wizard', 'robot', 'alien',
  ],
  hard: [
    'photosynthesis', 'electromagnetic', 'archaeologist', 'entrepreneur', 'philosophy',
    'kaleidoscope', 'xylophone', 'chrysanthemum', 'hippopotamus', 'rhinoceros',
    'metamorphosis', 'encyclopedia', 'magnificent', 'extraordinary', 'sophisticated',
    'thermometer', 'microscope', 'telescope', 'kaleidoscope', 'stethoscope',
    'choreography', 'orchestra', 'symphony', 'archipelago', 'peninsula',
    'bureaucracy', 'democracy', 'aristocracy', 'hypothesis', 'paradox',
    'serendipity', 'melancholy', 'nostalgia', 'euphoria', 'ambidextrous',
    'supercalifragilisticexpialidocious', 'antidisestablishmentarianism',
    'hippomonstrosesquippedaliophobia', 'pneumonoultramicroscopicsilicovolcanoconiosis',
  ],
};

function getRandomWord(difficulty = 'medium') {
  const list = WORDS[difficulty] || WORDS.medium;
  return list[Math.floor(Math.random() * list.length)];
}

function getWordByDifficulty(difficulty) {
  const weights = { easy: 0.2, medium: 0.5, hard: 0.3 };
  const r = Math.random();
  if (difficulty === 'easy') return getRandomWord('easy');
  if (difficulty === 'hard') return getRandomWord('hard');
  if (r < weights.easy) return getRandomWord('easy');
  if (r < weights.easy + weights.medium) return getRandomWord('medium');
  return getRandomWord('hard');
}

module.exports = { WORDS, getRandomWord, getWordByDifficulty };
