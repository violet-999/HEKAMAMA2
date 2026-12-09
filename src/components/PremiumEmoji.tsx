import React from 'react';

// Map standard emojis to high-quality Twemoji codepoints
const twemojiMap: Record<string, string> = {
  '👶🏾': '1f476-1f3fe',
  '🥗': '1f957',
  '🤖': '1f916',
  '⚠️': '26a0',
  '🍎': '1f34e',
  '🍼': '1f37c',
  '🤰🏾': '1f930-1f3fe',
  '👩🏾‍⚕️': '1f469-1f3fe-200d-2695-fe0f',
  '🏥': '1f3e5',
  '📅': '1f4c5',
  '💬': '1f4ac',
  '💊': '1f48a',
  '🩺': '1fa7a',
  '✅': '2705',
  '🔥': '1f525',
  '💧': '1f4a7',
  '🌟': '1f31f',
  '🩸': '1fa78',
  '😴': '1f634',
  '🏃🏾‍♀️': '1f3c3-1f3fe-200d-2640-fe0f'
};

interface PremiumEmojiProps {
  emoji: string;
  size?: number;
  className?: string;
}

export default function PremiumEmoji({ emoji, size = 20, className = '' }: PremiumEmojiProps) {
  const codepoint = twemojiMap[emoji];

  // Fallback if we haven't mapped the emoji yet
  if (!codepoint) {
    return <span className={className} style={{ fontSize: size }}>{emoji}</span>;
  }

  return (
    <img
      src={`https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoint}.svg`}
      alt={emoji}
      className={className}
      style={{ 
        width: size, 
        height: size, 
        display: 'inline-block', 
        verticalAlign: 'middle',
        margin: '0 2px'
      }}
    />
  );
}