import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Grid3X3,
  HelpCircle,
  Lightbulb,
  Lock,
  Puzzle,
  RotateCcw,
  Shuffle,
  Star,
  Type,
  Unlock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DuduBubuStage } from '../components/DuduBubuMascots';
import { TopBar } from '../components/TopBar';

type GameMode = 'riddles' | 'scramble' | 'memory' | 'sliding';

interface RiddleItem {
  id: string;
  badge: string;
  emoji: string;
  question: string;
  answers: string[];
  correct: string;
  hint: string;
}

const RIDDLES: RiddleItem[] = [
  {
    id: 'r1',
    badge: 'SKY RIDDLE',
    emoji: '☁️',
    question: 'I have no wings, yet I fly across the sky. Sometimes I cry raindrops! What am I?',
    answers: ['A Cloud', 'A Balloon', 'An Owl', 'A Paper Plane'],
    correct: 'A Cloud',
    hint: 'I look like fluffy cotton candy floating high above Dudu & Bubu!',
  },
  {
    id: 'r2',
    badge: 'COLOR RIDDLE',
    emoji: '🌈',
    question: 'I wear seven bright colors and only come out to play when Sun and Rain meet. Who am I?',
    answers: ['A Firework', 'A Rainbow', 'A Paintbrush', 'A Star'],
    correct: 'A Rainbow',
    hint: 'Red, orange, yellow, green, blue, indigo, violet — all in a big arch!',
  },
  {
    id: 'r3',
    badge: 'SUNNY RIDDLE',
    emoji: '☀️',
    question: 'I wake up in the east, warm up your picnic, and hide when bedtime comes. What am I?',
    answers: ['A Flashlight', 'The Sun', 'A Candle', 'The Moon'],
    correct: 'The Sun',
    hint: 'I am a giant glowing star in the daytime sky!',
  },
  {
    id: 'r4',
    badge: 'WINTER RIDDLE',
    emoji: '❄️',
    question: 'I fall gently from cold clouds, have six lacy arms, and melt on your nose! What am I?',
    answers: ['A Feather', 'A Snowflake', 'A Marshmallow', 'Popcorn'],
    correct: 'A Snowflake',
    hint: 'Bubu catches me on her mittens when it is freezing outside!',
  },
  {
    id: 'r5',
    badge: 'BREEZE RIDDLE',
    emoji: '🌬️',
    question: 'You cannot see me, but you feel me tickle your cheeks and make kites dance!',
    answers: ['The Wind', 'A Shadow', 'Thunder', 'Echo'],
    correct: 'The Wind',
    hint: 'I blow leaves around and spin windmills!',
  },
];

interface ScrambleWord {
  word: string;
  clue: string;
  emoji: string;
}

const SCRAMBLE_WORDS: ScrambleWord[] = [
  { word: 'RAINBOW', clue: '7 colorful stripes in the sky after rain!', emoji: '🌈' },
  { word: 'SUNNY', clue: 'Bright golden weather for sunglasses!', emoji: '☀️' },
  { word: 'CLOUD', clue: 'A fluffy floating sky pillow!', emoji: '☁️' },
  { word: 'BREEZE', clue: 'A gentle, cool wind that flies kites!', emoji: '🍃' },
  { word: 'PUDDLE', clue: 'Splashy water left on the ground after rain!', emoji: '💧' },
];

const MEMORY_SYMBOLS = [
  { key: 'sun', label: 'Sun', emoji: '☀️' },
  { key: 'rainbow', label: 'Rainbow', emoji: '🌈' },
  { key: 'cloud', label: 'Cloud', emoji: '☁️' },
  { key: 'drop', label: 'Rain', emoji: '💧' },
  { key: 'dudu', label: 'Dudu', emoji: '🐻' },
  { key: 'bubu', label: 'Bubu', emoji: '🐼' },
];

interface MemoryCard {
  uid: number;
  key: string;
  label: string;
  emoji: string;
  matched: boolean;
}

function createMemoryDeck(): MemoryCard[] {
  const doubled = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((item, index) => ({
    uid: index,
    ...item,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

function createSolvableSlidingBoard(): number[] {
  const board = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  let blank = 8;
  let prev = -1;
  for (let step = 0; step < 36; step++) {
    const row = Math.floor(blank / 3);
    const col = blank % 3;
    const neighbors: number[] = [];
    if (row > 0) neighbors.push(blank - 3);
    if (row < 2) neighbors.push(blank + 3);
    if (col > 0) neighbors.push(blank - 1);
    if (col < 2) neighbors.push(blank + 1);
    const choices = neighbors.filter((n) => n !== prev);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    [board[blank], board[pick]] = [board[pick], board[blank]];
    prev = blank;
    blank = pick;
  }
  return board;
}

function scrambleLetters(word: string): Array<{ id: number; char: string }> {
  const arr = word.split('').map((char, idx) => ({ id: idx, char }));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.map((a) => a.char).join('') === word && arr.length > 1) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

const REQUIRED_PUZZLES = 2;

export function Gate({
  unlocked,
  onUnlock,
  darkMode,
  onToggleTheme,
  selectedCityId,
}: {
  unlocked: boolean;
  onUnlock: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  selectedCityId: string;
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<GameMode>('riddles');
  const [stars, setStars] = useState(0);
  const [puzzlesSolved, setPuzzlesSolved] = useState(0);
  const [showUnlockChoice, setShowUnlockChoice] = useState(false);
  const [mascotMessage, setMascotMessage] = useState<string>('');
  const [celebrating, setCelebrating] = useState(false);

  // Riddle state
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [selectedAns, setSelectedAns] = useState<string | null>(null);
  const [riddleChecked, setRiddleChecked] = useState(false);
  const [showRiddleHint, setShowRiddleHint] = useState(false);
  const [solvedRiddles, setSolvedRiddles] = useState<string[]>([]);

  // Word Scramble state
  const [wordIdx, setWordIdx] = useState(0);
  const currentWord = SCRAMBLE_WORDS[wordIdx];
  const [pool, setPool] = useState<Array<{ id: number; char: string }>>(() => scrambleLetters(SCRAMBLE_WORDS[0].word));
  const [pickedIds, setPickedIds] = useState<number[]>([]);
  const [scrambleStatus, setScrambleStatus] = useState<'idle' | 'win' | 'try'>('idle');
  const [showWordHint, setShowWordHint] = useState(false);
  const [solvedWords, setSolvedWords] = useState<string[]>([]);

  // Memory Match state
  const [deck, setDeck] = useState<MemoryCard[]>(() => createMemoryDeck());
  const [flippedUids, setFlippedUids] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryBusy, setMemoryBusy] = useState(false);
  const [memoryRoundClaimed, setMemoryRoundClaimed] = useState(false);

  // Sliding Tile Puzzle state
  const [tiles, setTiles] = useState<number[]>(() => createSolvableSlidingBoard());
  const [slideMoves, setSlideMoves] = useState(0);
  const [slideWon, setSlideWon] = useState(false);

  function triggerCelebration(msg: string) {
    setMascotMessage(msg);
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 1200);
  }

  function recordPuzzleSolved(starReward: number, message: string) {
    setStars((s) => s + starReward);
    setPuzzlesSolved((prev) => {
      const next = prev + 1;
      if (next >= REQUIRED_PUZZLES) {
        onUnlock();
        if (prev < REQUIRED_PUZZLES) {
          setShowUnlockChoice(true);
          triggerCelebration('🎉 Woohoo! 2 puzzles solved — Weather App is UNLOCKED!');
        } else {
          triggerCelebration(message);
        }
      } else {
        triggerCelebration(`${message} (${next}/${REQUIRED_PUZZLES} to unlock!)`);
      }
      return next;
    });
  }

  // --- Riddle Handlers ---
  const riddle = RIDDLES[riddleIdx];
  const riddleCorrect = selectedAns === riddle.correct;

  function handleCheckRiddle() {
    if (!selectedAns) return;
    setRiddleChecked(true);
    if (selectedAns === riddle.correct) {
      if (!solvedRiddles.includes(riddle.id)) {
        setSolvedRiddles((prev) => [...prev, riddle.id]);
        recordPuzzleSolved(1, '🌟 Yay! Riddle solved! +1 Star!');
      } else {
        triggerCelebration('🐼 You already solved this riddle—try the next one!');
      }
    } else {
      setMascotMessage('🐻 Oops! Read Bubu’s hint and try another choice!');
    }
  }

  function handleNextRiddle() {
    setRiddleIdx((prev) => (prev + 1) % RIDDLES.length);
    setSelectedAns(null);
    setRiddleChecked(false);
    setShowRiddleHint(false);
  }

  // --- Word Scramble Handlers ---
  function loadWord(index: number) {
    const nextIdx = index % SCRAMBLE_WORDS.length;
    setWordIdx(nextIdx);
    setPool(scrambleLetters(SCRAMBLE_WORDS[nextIdx].word));
    setPickedIds([]);
    setScrambleStatus('idle');
    setShowWordHint(false);
  }

  function pickTile(tileId: number) {
    if (scrambleStatus === 'win' || pickedIds.includes(tileId)) return;
    const nextPicked = [...pickedIds, tileId];
    setPickedIds(nextPicked);
    setScrambleStatus('idle');
    if (nextPicked.length === currentWord.word.length) {
      const spelled = nextPicked
        .map((id) => pool.find((item) => item.id === id)?.char ?? '')
        .join('');
      if (spelled === currentWord.word) {
        setScrambleStatus('win');
        if (!solvedWords.includes(currentWord.word)) {
          setSolvedWords((prev) => [...prev, currentWord.word]);
          recordPuzzleSolved(1, `🌟 Awesome! You spelled ${currentWord.word}!`);
        } else {
          triggerCelebration(`🐼 ${currentWord.word} mastered!`);
        }
      } else {
        setScrambleStatus('try');
        setMascotMessage('🐻 Almost! Tap a letter box to swap it!');
      }
    }
  }

  function removePickedAt(slotIndex: number) {
    if (scrambleStatus === 'win') return;
    setPickedIds((prev) => prev.filter((_, idx) => idx !== slotIndex));
    setScrambleStatus('idle');
  }

  // --- Memory Match Handlers ---
  const matchedPairs = useMemo(() => deck.filter((c) => c.matched).length / 2, [deck]);
  const memoryWon = matchedPairs === MEMORY_SYMBOLS.length;

  function flipCard(uid: number) {
    if (memoryBusy || flippedUids.includes(uid)) return;
    const card = deck.find((c) => c.uid === uid);
    if (!card || card.matched) return;

    const nextFlipped = [...flippedUids, uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemoryMoves((m) => m + 1);
      const [firstUid, secondUid] = nextFlipped;
      const first = deck.find((c) => c.uid === firstUid)!;
      const second = deck.find((c) => c.uid === secondUid)!;
      if (first.key === second.key) {
        const nextDeck = deck.map((c) =>
          c.uid === firstUid || c.uid === secondUid ? { ...c, matched: true } : c
        );
        setDeck(nextDeck);
        setFlippedUids([]);
        if (nextDeck.every((c) => c.matched) && !memoryRoundClaimed) {
          setMemoryRoundClaimed(true);
          recordPuzzleSolved(2, '🎊 Super Memory! You matched all 6 pairs!');
        }
      } else {
        setMemoryBusy(true);
        window.setTimeout(() => {
          setFlippedUids([]);
          setMemoryBusy(false);
        }, 700);
      }
    }
  }

  function resetMemory() {
    setDeck(createMemoryDeck());
    setFlippedUids([]);
    setMemoryMoves(0);
    setMemoryBusy(false);
    setMemoryRoundClaimed(false);
  }

  // --- Sliding Puzzle Handlers ---
  function moveTile(index: number) {
    if (slideWon) return;
    const blank = tiles.indexOf(0);
    const r1 = Math.floor(index / 3);
    const c1 = index % 3;
    const r2 = Math.floor(blank / 3);
    const c2 = blank % 3;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const next = [...tiles];
    [next[index], next[blank]] = [next[blank], next[index]];
    setTiles(next);
    setSlideMoves((m) => m + 1);

    const solved = next.every((val, i) => (i === 8 ? val === 0 : val === i + 1));
    if (solved) {
      setSlideWon(true);
      recordPuzzleSolved(2, '🏆 Tile Slide Master! +2 Stars!');
    }
  }

  function resetSliding() {
    setTiles(createSolvableSlidingBoard());
    setSlideMoves(0);
    setSlideWon(false);
  }

  const isWeatherUnlocked = unlocked || puzzlesSolved >= REQUIRED_PUZZLES;
  const remainingToUnlock = Math.max(0, REQUIRED_PUZZLES - puzzlesSolved);

  function enterWeatherApp() {
    if (!isWeatherUnlocked) return;
    navigate(`/weather?city=${encodeURIComponent(selectedCityId)}`);
  }

  return (
    <div className="page-shell gate-shell">
      <TopBar
        section="gate"
        darkMode={darkMode}
        onToggleTheme={onToggleTheme}
        unlocked={isWeatherUnlocked}
        selectedCityId={selectedCityId}
      />

      <main className="gate-main">
        {/* Left Column: Unlock Mission + Interactive Dudu & Bubu */}
        <section className="gate-intro">
          <div className="pill-badge">
            <span>🐻🐼</span> DUDU &amp; BUBU PLAYGROUND
          </div>
          <h1>
            Solve 2 Puzzles to <br />
            <span>Unlock Weather!</span>
          </h1>
          <p className="gate-deck">
            Complete at least <strong>2 puzzles or riddles</strong> to unlock the 3D Dudu &amp; Bubu Weather App.
            Once unlocked, you can jump straight into live weather or keep playing more games!
          </p>

          <DuduBubuStage
            mood="play"
            badgeText={isWeatherUnlocked ? 'UNLOCKED! TAP US!' : 'SOLVE 2 PUZZLES TO UNLOCK'}
            reactionMessage={mascotMessage}
            celebrating={celebrating}
          />

          <div className={`quest-progress-card ${isWeatherUnlocked ? 'is-unlocked' : ''}`}>
            <div className="quest-progress-top">
              <span>
                <Star size={17} className="star-filled" /> Stars Earned: <strong>{stars}</strong>
              </span>
              <span className={`unlock-status-pill ${isWeatherUnlocked ? 'open' : 'locked'}`}>
                {isWeatherUnlocked ? <Unlock size={13} /> : <Lock size={13} />}
                {isWeatherUnlocked
                  ? 'Weather App Unlocked!'
                  : `${puzzlesSolved} / ${REQUIRED_PUZZLES} Mandatory Puzzles`}
              </span>
            </div>

            <div className="unlock-steps-row" aria-label="Unlock progress steps">
              {[0, 1].map((step) => {
                const done = puzzlesSolved > step;
                return (
                  <div key={step} className={`unlock-step-pill ${done ? 'done' : ''}`}>
                    <Star size={14} className={done ? 'star-filled' : ''} />
                    <span>Puzzle {step + 1} {done ? 'Solved!' : 'Pending'}</span>
                  </div>
                );
              })}
            </div>

            <div className="quest-bar-track" aria-hidden="true">
              <div
                className="quest-bar-fill"
                style={{ width: `${Math.min(100, (puzzlesSolved / REQUIRED_PUZZLES) * 100)}%` }}
              />
            </div>

            <div className="quest-actions">
              <button
                type="button"
                className={`button button-primary-3d ${isWeatherUnlocked ? 'is-ready' : ''}`}
                onClick={enterWeatherApp}
                disabled={!isWeatherUnlocked}
              >
                {isWeatherUnlocked ? (
                  <>
                    Open 3D Weather App <ArrowRight size={17} />
                  </>
                ) : (
                  <>
                    <Lock size={16} /> Solve {remainingToUnlock} More {remainingToUnlock === 1 ? 'Puzzle' : 'Puzzles'} to Unlock
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Interactive Playable Puzzles & Riddles */}
        <section className="playroom-card" aria-label="Kids playable riddles and puzzles">
          <div className="game-tabs" role="tablist" aria-label="Choose a kids game">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'riddles'}
              className={mode === 'riddles' ? 'active' : ''}
              onClick={() => setMode('riddles')}
            >
              <HelpCircle size={15} /> Riddles
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'scramble'}
              className={mode === 'scramble' ? 'active' : ''}
              onClick={() => setMode('scramble')}
            >
              <Type size={15} /> Word Puzzle
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'memory'}
              className={mode === 'memory' ? 'active' : ''}
              onClick={() => setMode('memory')}
            >
              <Puzzle size={15} /> Memory Match
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'sliding'}
              className={mode === 'sliding' ? 'active' : ''}
              onClick={() => setMode('sliding')}
            >
              <Grid3X3 size={15} /> Tile Slide
            </button>
          </div>

          {/* 1. RIDDLES */}
          {mode === 'riddles' && (
            <div className="game-panel">
              <div className="game-panel-top">
                <span className="game-chip">
                  {riddle.emoji} {riddle.badge}
                </span>
                <span className="game-counter">
                  Riddle {riddleIdx + 1} of {RIDDLES.length}
                </span>
              </div>

              <h2 className="game-question">{riddle.question}</h2>

              <div className="answer-grid">
                {riddle.answers.map((answer, idx) => {
                  const isSelected = selectedAns === answer;
                  const stateClass =
                    riddleChecked && isSelected ? (riddleCorrect ? 'correct' : 'incorrect') : '';
                  return (
                    <button
                      type="button"
                      key={answer}
                      className={`answer-option ${isSelected ? 'selected' : ''} ${stateClass}`}
                      onClick={() => {
                        setSelectedAns(answer);
                        setRiddleChecked(false);
                      }}
                    >
                      <span className="answer-letter">{String.fromCharCode(65 + idx)}</span>
                      <strong>{answer}</strong>
                      {riddleChecked && isSelected && riddleCorrect && <Check size={17} className="answer-check" />}
                    </button>
                  );
                })}
              </div>

              <div className="game-hint-row">
                <button type="button" className="hint-pill-btn" onClick={() => setShowRiddleHint((v) => !v)}>
                  <Lightbulb size={14} /> {showRiddleHint ? 'Hide Bubu Hint' : 'Ask Bubu for a Hint'}
                </button>
              </div>

              {(showRiddleHint || (riddleChecked && !riddleCorrect)) && (
                <p className="bubu-speech-bubble">
                  🐼 <strong>Bubu says:</strong> {riddle.hint}
                </p>
              )}

              {riddleChecked && riddleCorrect && (
                <p className="quiz-success">
                  🎉 Yay! You earned a star! {isWeatherUnlocked ? 'Weather App is unlocked!' : 'Solve 1 more to unlock!'}
                </p>
              )}

              <div className="game-footer-actions">
                {!(riddleChecked && riddleCorrect) ? (
                  <button
                    type="button"
                    className="button button-primary-3d full-btn"
                    onClick={handleCheckRiddle}
                    disabled={!selectedAns}
                  >
                    Check My Answer <Check size={17} />
                  </button>
                ) : (
                  <button type="button" className="button button-mint-3d full-btn" onClick={handleNextRiddle}>
                    Play Next Riddle <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 2. WORD SCRAMBLE */}
          {mode === 'scramble' && (
            <div className="game-panel">
              <div className="game-panel-top">
                <span className="game-chip">
                  {currentWord.emoji} WORD SCRAMBLE
                </span>
                <span className="game-counter">
                  Word {wordIdx + 1} of {SCRAMBLE_WORDS.length}
                </span>
              </div>

              <h2 className="game-question">Tap the letters to spell Dudu&apos;s secret sky word!</h2>
              <p className="scramble-clue">Clue: {currentWord.clue}</p>

              <div className="scramble-slots" aria-label="Word answer slots">
                {Array.from({ length: currentWord.word.length }).map((_, slotIdx) => {
                  const tileId = pickedIds[slotIdx];
                  const tile = pool.find((p) => p.id === tileId);
                  return (
                    <button
                      type="button"
                      key={slotIdx}
                      className={`scramble-slot ${tile ? 'filled' : ''} ${scrambleStatus === 'win' ? 'win' : ''} ${scrambleStatus === 'try' ? 'try' : ''}`}
                      onClick={() => tile && removePickedAt(slotIdx)}
                      aria-label={tile ? `Remove letter ${tile.char}` : `Empty letter slot ${slotIdx + 1}`}
                    >
                      {tile?.char ?? ''}
                    </button>
                  );
                })}
              </div>

              <div className="scramble-pool" aria-label="Available letter tiles">
                {pool.map((tile) => {
                  const used = pickedIds.includes(tile.id);
                  return (
                    <button
                      type="button"
                      key={tile.id}
                      className={`letter-tile-3d ${used ? 'used' : ''}`}
                      onClick={() => pickTile(tile.id)}
                      disabled={used || scrambleStatus === 'win'}
                    >
                      {tile.char}
                    </button>
                  );
                })}
              </div>

              <div className="game-hint-row">
                <button type="button" className="hint-pill-btn" onClick={() => setPool(scrambleLetters(currentWord.word))}>
                  <Shuffle size={14} /> Shuffle
                </button>
                <button type="button" className="hint-pill-btn" onClick={() => setPickedIds([])}>
                  <RotateCcw size={14} /> Clear
                </button>
                <button type="button" className="hint-pill-btn" onClick={() => setShowWordHint((v) => !v)}>
                  <Lightbulb size={14} /> First Letter
                </button>
              </div>

              {showWordHint && (
                <p className="bubu-speech-bubble">
                  🐻 <strong>Dudu whispers:</strong> It starts with &ldquo;{currentWord.word[0]}&rdquo; and ends with &ldquo;{currentWord.word[currentWord.word.length - 1]}&rdquo;!
                </p>
              )}

              {scrambleStatus === 'try' && (
                <p className="quiz-feedback">Almost! Tap a letter in the boxes above to swap it out.</p>
              )}

              {scrambleStatus === 'win' && (
                <div className="game-win-box">
                  <p className="quiz-success">🌟 Super speller! You spelled {currentWord.word}!</p>
                  <button type="button" className="button button-mint-3d full-btn" onClick={() => loadWord(wordIdx + 1)}>
                    Play Next Word <ArrowRight size={17} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 3. MEMORY MATCH */}
          {mode === 'memory' && (
            <div className="game-panel">
              <div className="game-panel-top">
                <span className="game-chip">🐼 MEMORY MATCH</span>
                <span className="game-counter">
                  Pairs: {matchedPairs}/{MEMORY_SYMBOLS.length} · Moves: {memoryMoves}
                </span>
              </div>

              <h2 className="game-question">Flip two cozy cards to match Dudu, Bubu &amp; sky friends!</h2>

              <div className="memory-grid">
                {deck.map((card) => {
                  const isOpen = card.matched || flippedUids.includes(card.uid);
                  return (
                    <button
                      type="button"
                      key={card.uid}
                      className={`memory-card-3d ${isOpen ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
                      onClick={() => flipCard(card.uid)}
                      aria-label={isOpen ? card.label : 'Hidden memory card'}
                    >
                      <span className="memory-face memory-back">★</span>
                      <span className="memory-face memory-front">
                        <span className="memory-emoji">{card.emoji}</span>
                        <small>{card.label}</small>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="game-footer-actions">
                {memoryWon && (
                  <p className="quiz-success">🎊 Amazing memory! You matched all 6 pairs and earned +2 Stars!</p>
                )}
                <button type="button" className="hint-pill-btn" onClick={resetMemory}>
                  <RotateCcw size={14} /> New Shuffle
                </button>
              </div>
            </div>
          )}

          {/* 4. 3x3 SLIDING PUZZLE */}
          {mode === 'sliding' && (
            <div className="game-panel">
              <div className="game-panel-top">
                <span className="game-chip">🧩 SLIDE PUZZLE</span>
                <span className="game-counter">Moves: {slideMoves}</span>
              </div>

              <h2 className="game-question">Slide tiles next to the empty spot to put 1–8 in order!</h2>

              <div className="sliding-board" role="grid" aria-label="3 by 3 sliding puzzle">
                {tiles.map((val, idx) => {
                  const isRightSpot = val !== 0 && val === idx + 1;
                  return val === 0 ? (
                    <div key="empty" className="sliding-empty" aria-label="Empty slot" />
                  ) : (
                    <button
                      type="button"
                      key={val}
                      className={`sliding-tile-3d ${isRightSpot ? 'in-place' : ''}`}
                      onClick={() => moveTile(idx)}
                    >
                      <span>{val}</span>
                      <small>{['☀️', '🌤️', '☁️', '🌈', '💧', '❄️', '🐻', '🐼'][val - 1]}</small>
                    </button>
                  );
                })}
              </div>

              <div className="game-footer-actions">
                {slideWon && (
                  <p className="quiz-success">🏆 Puzzle Master! You solved it in {slideMoves} moves (+2 Stars)!</p>
                )}
                <button type="button" className="hint-pill-btn" onClick={resetSliding}>
                  <RotateCcw size={14} /> Shuffle Board
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Unlock Celebration Modal: Mandatory 2 puzzles complete -> Open Weather App OR Play More */}
      {showUnlockChoice && (
        <div className="unlock-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="unlock-modal-title">
          <div className="unlock-modal-card">
            <div className="unlock-modal-bears" aria-hidden="true">
              <span>🐻</span>
              <span>🎉</span>
              <span>🐼</span>
            </div>
            <h2 id="unlock-modal-title">Weather App Unlocked!</h2>
            <p>
              You solved <strong>{puzzlesSolved} puzzles</strong> and earned <strong>{stars} Stars</strong>!
              Dudu &amp; Bubu are ready to show you live world weather, or you can keep playing more puzzles.
            </p>
            <div className="unlock-modal-buttons">
              <button type="button" className="button button-primary-3d" onClick={enterWeatherApp}>
                Open Weather App <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="button button-soft-3d"
                onClick={() => setShowUnlockChoice(false)}
              >
                Play More Puzzles
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="page-footer">
        <span>DUDU &amp; BUBU SKY CLUB</span>
        <span>SOLVE 2 PUZZLES TO UNLOCK WEATHER WORLD</span>
      </footer>
    </div>
  );
}
