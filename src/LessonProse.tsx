import React from 'react';

type Block =
  | {type: 'paragraph'; text: string}
  | {type: 'ul' | 'ol'; items: string[]}
  | {type: 'callout'; tone: 'remember' | 'caution'; text: string};

// Deliberately small, safe inline vocabulary for editorial content. React renders
// all strings as text; no raw HTML, generated components, or executable markup.
export function InlineText({text}: {text: string}): React.ReactElement {
  const segments = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return <>{segments.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
      return <strong key={i}><InlineText text={part.slice(2, -2)}/></strong>;
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
      return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2)
      return <em key={i}>{part.slice(1, -1)}</em>;
    return <React.Fragment key={i}>{part}</React.Fragment>;
  })}</>;
}

export function LessonBlock({block}: {block: Block}) {
  if (block.type === 'paragraph') return <p><InlineText text={block.text}/></p>;
  if (block.type === 'callout') {
    const label = block.tone === 'caution' ? 'Important' : 'Key takeaway';
    return <aside className={`lesson-callout ${block.tone}`} aria-label={label}>
      <div className="callout-label">{label}</div>
      <p><InlineText text={block.text}/></p>
    </aside>;
  }
  const Tag = block.type;
  return <Tag className={`lesson-list ${block.type === 'ol' ? 'steps' : 'points'}`}>
    {block.items.map((item, i) => <li key={i}><InlineText text={item}/></li>)}
  </Tag>;
}
