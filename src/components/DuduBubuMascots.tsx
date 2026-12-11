import { useEffect, useState, type CSSProperties } from 'react';

export type MascotSceneMood = 'play' | 'sunny' | 'cloudy' | 'rain' | 'snow' | 'storm' | 'night';

export function moodFromWeather(code?: number, isDay = 1): MascotSceneMood {
  if (isDay === 0) return 'night';
  if (code === undefined) return 'sunny';
  if (code === 0) return 'sunny';
  if (code <= 48) return 'cloudy';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'rain';
  if (code <= 77 || (code >= 85 && code <= 86)) return 'snow';
  if (code >= 95) return 'storm';
  return 'cloudy';
}

const DEFAULT_CHEERS: Record<MascotSceneMood, string[]> = {
  play: [
    'Tap us anytime! Solve 2 puzzles to unlock Weather World!',
    'Bubu believes in you! Let’s win those stars!',
    'Dudu says: You are super smart!',
  ],
  sunny: [
    'Sunscreen & cool shades on! Tap us for a high-five!',
    'What a bright day for a picnic with Dudu & Bubu!',
    'Warm sunshine makes Bubu do a happy wiggle!',
  ],
  cloudy: [
    'Fluffy clouds look like giant marshmallows!',
    'Cozy breeze today—Dudu is cloud-watching!',
    'Bubu spots a heart-shaped cloud above!',
  ],
  rain: [
    'Sharing our pink umbrella! Splish splash!',
    'Puddle-jumping weather! Stay dry with Dudu & Bubu!',
    'Listen to the cozy pitter-patter of raindrops!',
  ],
  snow: [
    'Brrr! Scarves wrapped tight—catch a snowflake!',
    'Hot cocoa time for Dudu & Bubu!',
    'Snowy paws and rosy cheeks!',
  ],
  storm: [
    'Thunder hug! Stay safe and cozy indoors!',
    'Dudu & Bubu are holding paws till the storm passes!',
    'Watch the lightning from inside your blanket fort!',
  ],
  night: [
    'Twinkle twinkle! Counting stars with Bubu!',
    'Sleepy bear stretch—good evening sky!',
    'Moonlight makes the clouds glow softly!',
  ],
};

export function DuduBubuStage({
  mood = 'sunny',
  compact = false,
  badgeText,
  reactionMessage,
  celebrating = false,
}: {
  mood?: MascotSceneMood;
  compact?: boolean;
  badgeText?: string;
  reactionMessage?: string;
  celebrating?: boolean;
}) {
  const [tapCount, setTapCount] = useState(0);
  const [activeBurst, setActiveBurst] = useState<'none' | 'dudu' | 'bubu'>('none');
  const [customBubble, setCustomBubble] = useState<string | null>(null);

  useEffect(() => {
    if (!reactionMessage) return;
    setCustomBubble(reactionMessage);
    const timer = window.setTimeout(() => setCustomBubble(null), 3200);
    return () => window.clearTimeout(timer);
  }, [reactionMessage]);

  useEffect(() => {
    if (activeBurst === 'none') return;
    const timer = window.setTimeout(() => setActiveBurst('none'), 950);
    return () => window.clearTimeout(timer);
  }, [activeBurst]);

  function triggerBearReaction(who: 'dudu' | 'bubu') {
    setActiveBurst(who);
    const list = DEFAULT_CHEERS[mood];
    const nextMsg = list[tapCount % list.length];
    setTapCount((c) => c + 1);
    setCustomBubble(`${who === 'dudu' ? '🐻 Dudu:' : '🐼 Bubu:'} ${nextMsg}`);
  }

  return (
    <div
      className={`db-stage db-mood-${mood} ${compact ? 'db-stage-compact' : ''} ${celebrating || activeBurst !== 'none' ? 'is-celebrating' : ''}`}
      role="region"
      aria-label="Interactive Dudu and Bubu animated scene"
    >
      <div className="db-backdrop-glow" />

      {/* 3D Sky Props */}
      {(mood === 'sunny' || mood === 'play') && (
        <div className={`db-sun-3d ${mood === 'play' ? 'db-sun-play' : ''}`}>
          <div className="db-sun-rays" />
          <div className="db-sun-core" />
        </div>
      )}

      {mood === 'night' && (
        <>
          <div className="db-moon-3d" />
          <span className="db-star-3d s1">★</span>
          <span className="db-star-3d s2">★</span>
          <span className="db-star-3d s3">★</span>
        </>
      )}

      {(mood === 'cloudy' || mood === 'rain' || mood === 'storm' || mood === 'play') && (
        <>
          <div className="db-cloud-3d c1" />
          <div className="db-cloud-3d c2" />
        </>
      )}

      {mood === 'rain' && (
        <div className="db-rain-layer">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span
              key={idx}
              className="db-raindrop-3d"
              style={{ '--delay': `${idx * 0.18}s`, '--left': `${14 + idx * 10}%` } as CSSProperties}
            />
          ))}
        </div>
      )}

      {mood === 'snow' && (
        <div className="db-snow-layer">
          {Array.from({ length: 9 }).map((_, idx) => (
            <span
              key={idx}
              className="db-snowflake-3d"
              style={{ '--delay': `${idx * 0.28}s`, '--left': `${10 + idx * 9}%` } as CSSProperties}
            >
              ❄
            </span>
          ))}
        </div>
      )}

      {mood === 'storm' && <div className="db-bolt-3d">⚡</div>}

      {/* Floating hearts / bursts */}
      <span className="db-heart-pop h1">♥</span>
      <span className="db-heart-pop h2">🌸</span>
      {(activeBurst !== 'none' || celebrating) && (
        <div className="db-burst-particles" aria-hidden="true">
          <span>💖</span>
          <span>🌟</span>
          <span>🍓</span>
          <span>🍯</span>
        </div>
      )}

      {/* Interactive Bubble */}
      {customBubble && <div className="db-interactive-bubble">{customBubble}</div>}

      {/* 3D Umbrella for rain */}
      {mood === 'rain' && (
        <div className="db-umbrella-3d">
          <div className="db-umbrella-canopy" />
          <div className="db-umbrella-stick" />
        </div>
      )}

      {/* Interactive Clickable Dudu & Bubu Characters */}
      <div className="db-duo">
        <button
          type="button"
          className={`db-char db-dudu-wrap db-char-btn ${activeBurst === 'dudu' || celebrating ? 'db-jump' : ''}`}
          onClick={() => triggerBearReaction('dudu')}
          aria-label="Tap Dudu to wave and say hi"
          title="Tap Dudu!"
        >
          <DuduBearSVG sunglasses={mood === 'sunny'} cozy={mood === 'snow' || mood === 'storm'} happy={activeBurst === 'dudu' || celebrating} />
        </button>
        <button
          type="button"
          className={`db-char db-bubu-wrap db-char-btn ${activeBurst === 'bubu' || celebrating ? 'db-jump' : ''}`}
          onClick={() => triggerBearReaction('bubu')}
          aria-label="Tap Bubu to wave and say hi"
          title="Tap Bubu!"
        >
          <BubuBearSVG sunglasses={mood === 'sunny'} cozy={mood === 'snow' || mood === 'storm'} happy={activeBurst === 'bubu' || celebrating} />
        </button>
      </div>

      {badgeText && <span className="db-stage-badge">{badgeText}</span>}
    </div>
  );
}

export function DuduBearSVG({
  sunglasses = false,
  cozy = false,
  happy = false,
}: {
  sunglasses?: boolean;
  cozy?: boolean;
  happy?: boolean;
}) {
  return (
    <svg viewBox="0 0 140 140" className="db-svg">
      <defs>
        <radialGradient id="duduHead" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#c78a65" />
          <stop offset="55%" stopColor="#a36744" />
          <stop offset="100%" stopColor="#7c4a2e" />
        </radialGradient>
        <radialGradient id="duduBody" cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#bd815c" />
          <stop offset="65%" stopColor="#995d3b" />
          <stop offset="100%" stopColor="#734227" />
        </radialGradient>
        <radialGradient id="duduMuzzle" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fff9f2" />
          <stop offset="100%" stopColor="#f2dfc9" />
        </radialGradient>
        <filter id="duduShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#5c351e" floodOpacity="0.22" />
        </filter>
      </defs>

      <g filter="url(#duduShadow)">
        {/* Ears */}
        <g className="db-ears">
          <circle cx="36" cy="36" r="15" fill="url(#duduHead)" />
          <circle cx="36" cy="37" r="8" fill="#f7b8a8" />
          <circle cx="104" cy="36" r="15" fill="url(#duduHead)" />
          <circle cx="104" cy="37" r="8" fill="#f7b8a8" />
        </g>

        {/* Chubby Body */}
        <ellipse cx="70" cy="108" rx="34" ry="26" fill="url(#duduBody)" />
        <ellipse cx="70" cy="110" rx="20" ry="16" fill="url(#duduMuzzle)" opacity="0.9" />

        {/* Waving Paws */}
        <ellipse cx="38" cy="102" rx="11" ry="9" transform="rotate(-24 38 102)" fill="url(#duduBody)" className="db-paw-left" />
        <ellipse cx="102" cy="102" rx="11" ry="9" transform="rotate(24 102 102)" fill="url(#duduBody)" className="db-paw-right" />

        {/* Cozy Scarf */}
        {cozy && (
          <g>
            <rect x="43" y="83" width="54" height="12" rx="6" fill="#ff7d93" />
            <rect x="80" y="88" width="12" height="22" rx="5" fill="#ff617b" />
          </g>
        )}

        {/* Head */}
        <ellipse cx="70" cy="58" rx="42" ry="36" fill="url(#duduHead)" />
        <ellipse cx="54" cy="37" rx="14" ry="7" transform="rotate(-15 54 37)" fill="#ffffff" opacity="0.25" />

        {/* Muzzle */}
        <ellipse cx="70" cy="67" rx="18" ry="13" fill="url(#duduMuzzle)" />

        {/* Cheeks */}
        <ellipse cx="42" cy="66" rx={happy ? 10 : 8} ry={happy ? 6 : 5} fill="#ff94aa" opacity={happy ? 0.92 : 0.72} />
        <ellipse cx="98" cy="66" rx={happy ? 10 : 8} ry={happy ? 6 : 5} fill="#ff94aa" opacity={happy ? 0.92 : 0.72} />

        {/* Eyes */}
        {sunglasses ? (
          <g>
            <rect x="42" y="47" width="23" height="14" rx="6" fill="#2d2638" stroke="#ffe18c" strokeWidth="2" />
            <rect x="75" y="47" width="23" height="14" rx="6" fill="#2d2638" stroke="#ffe18c" strokeWidth="2" />
            <line x1="65" y1="53" x2="75" y2="53" stroke="#ffe18c" strokeWidth="2.5" />
            <line x1="47" y1="51" x2="54" y2="51" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
            <line x1="80" y1="51" x2="87" y2="51" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          </g>
        ) : happy ? (
          <g>
            <path d="M46 55 Q52 48 58 55" fill="none" stroke="#2b1e1a" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M82 55 Q88 48 94 55" fill="none" stroke="#2b1e1a" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        ) : (
          <g className="db-eyes">
            <circle cx="52" cy="54" r="5" fill="#2b1e1a" />
            <circle cx="50.5" cy="52" r="1.8" fill="#ffffff" />
            <circle cx="88" cy="54" r="5" fill="#2b1e1a" />
            <circle cx="86.5" cy="52" r="1.8" fill="#ffffff" />
          </g>
        )}

        {/* Nose & Smile */}
        <ellipse cx="70" cy="62" rx="5.2" ry="3.6" fill="#3a231c" />
        <path
          d={happy ? 'M62 67 Q70 77 78 67' : 'M64 68 Q70 74 76 68'}
          fill="none"
          stroke="#3a231c"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function BubuBearSVG({
  sunglasses = false,
  cozy = false,
  happy = false,
}: {
  sunglasses?: boolean;
  cozy?: boolean;
  happy?: boolean;
}) {
  return (
    <svg viewBox="0 0 140 140" className="db-svg">
      <defs>
        <radialGradient id="bubuHead" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#fdf6ef" />
          <stop offset="100%" stopColor="#ead9cc" />
        </radialGradient>
        <radialGradient id="bubuBody" cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="68%" stopColor="#faf0e8" />
          <stop offset="100%" stopColor="#e5d3c5" />
        </radialGradient>
        <filter id="bubuShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#7c5c4a" floodOpacity="0.18" />
        </filter>
      </defs>

      <g filter="url(#bubuShadow)">
        {/* Ears */}
        <g className="db-ears">
          <circle cx="37" cy="36" r="14" fill="url(#bubuHead)" />
          <circle cx="37" cy="37" r="7.5" fill="#ffb8c8" />
          <circle cx="103" cy="36" r="14" fill="url(#bubuHead)" />
          <circle cx="103" cy="37" r="7.5" fill="#ffb8c8" />
        </g>

        {/* Chubby Body */}
        <ellipse cx="70" cy="108" rx="33" ry="25" fill="url(#bubuBody)" />
        <ellipse cx="70" cy="110" rx="19" ry="15" fill="#ffeaf0" opacity="0.85" />

        {/* Waving Paws */}
        <ellipse cx="39" cy="101" rx="10.5" ry="8.5" transform="rotate(-22 39 101)" fill="url(#bubuBody)" className="db-paw-left" />
        <ellipse cx="101" cy="101" rx="10.5" ry="8.5" transform="rotate(22 101 101)" fill="url(#bubuBody)" className="db-paw-right" />

        {/* Cozy Scarf */}
        {cozy && (
          <g>
            <rect x="44" y="83" width="52" height="12" rx="6" fill="#7ec8ff" />
            <rect x="48" y="88" width="12" height="21" rx="5" fill="#5eb3f7" />
          </g>
        )}

        {/* Head */}
        <ellipse cx="70" cy="59" rx="41" ry="35" fill="url(#bubuHead)" />
        <ellipse cx="54" cy="38" rx="14" ry="7" transform="rotate(-15 54 38)" fill="#ffffff" opacity="0.7" />

        {/* Cheeks */}
        <ellipse cx="42" cy="67" rx={happy ? 10.5 : 8.5} ry={happy ? 6 : 5} fill="#ff9bb2" opacity={happy ? 0.94 : 0.75} />
        <ellipse cx="98" cy="67" rx={happy ? 10.5 : 8.5} ry={happy ? 6 : 5} fill="#ff9bb2" opacity={happy ? 0.94 : 0.75} />

        {/* Eyes */}
        {sunglasses ? (
          <g>
            <rect x="42" y="48" width="23" height="14" rx="6" fill="#2d2638" stroke="#ff9db5" strokeWidth="2" />
            <rect x="75" y="48" width="23" height="14" rx="6" fill="#2d2638" stroke="#ff9db5" strokeWidth="2" />
            <line x1="65" y1="54" x2="75" y2="54" stroke="#ff9db5" strokeWidth="2.5" />
            <line x1="47" y1="52" x2="54" y2="52" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
            <line x1="80" y1="52" x2="87" y2="52" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          </g>
        ) : happy ? (
          <g>
            <path d="M46 56 Q52 49 58 56" fill="none" stroke="#2b1e1a" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M82 56 Q88 49 94 56" fill="none" stroke="#2b1e1a" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        ) : (
          <g className="db-eyes">
            <circle cx="52" cy="55" r="4.8" fill="#2b1e1a" />
            <circle cx="50.5" cy="53" r="1.7" fill="#ffffff" />
            <circle cx="88" cy="55" r="4.8" fill="#2b1e1a" />
            <circle cx="86.5" cy="53" r="1.7" fill="#ffffff" />
          </g>
        )}

        {/* Nose & Cute Smile */}
        <ellipse cx="70" cy="63" rx="4.5" ry="3.2" fill="#52362d" />
        <path
          d={happy ? 'M62.5 67.5 Q70 77 77.5 67.5' : 'M64.5 68.5 Q70 74 75.5 68.5'}
          fill="none"
          stroke="#52362d"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
