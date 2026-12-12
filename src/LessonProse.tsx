import React from 'react';

type DiagramNode = {label: string; relation?: string; children?: DiagramNode[]};
type DiagramBlock = {type: 'diagram'; kind: 'tree' | 'flow'; title: string; nodes: DiagramNode[]; note: string};

type Block =
  | {type: 'paragraph'; text: string}
  | {type: 'ul' | 'ol'; items: string[]}
  | DiagramBlock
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

// The incoming edge label explicitly tells readers what connects a node to
// its parent or the preceding step; nesting alone never implies containment.
function DiagramTree({nodes, nested=false}: {nodes: DiagramNode[]; nested?: boolean}) {
  return <ul className={nested ? 'relation-branches' : 'relation-roots'}>
    {nodes.map((node, i) => <li key={i} className="relation-branch">
      {node.relation && <span className="relation-edge">{node.relation}</span>}
      <div className="relation-node"><InlineText text={node.label}/></div>
      {node.children?.length ? <DiagramTree nodes={node.children} nested/> : null}
    </li>)}
  </ul>;
}

function RelationshipDiagram({block}: {block: DiagramBlock}) {
  return <figure className={`relationship-diagram diagram-${block.kind}`}>
    <figcaption>
      <span className="diagram-kicker">{block.kind === 'tree' ? 'CONCEPT RELATIONSHIPS' : 'HOW IT FLOWS'}</span>
      <h3>{block.title}</h3>
    </figcaption>
    {block.kind === 'tree' ? <DiagramTree nodes={block.nodes}/> :
      <ol className="relation-flow">{block.nodes.map((node, i) =>
        <li key={i}>
          {node.relation && <span className="flow-edge"><span aria-hidden="true">↓</span> {node.relation}</span>}
          <div className="relation-node"><span className="flow-index" aria-hidden="true">{i+1}</span><span><InlineText text={node.label}/></span></div>
        </li>
      )}</ol>}
    <p className="diagram-note"><InlineText text={block.note}/></p>
  </figure>;
}

export function LessonBlock({block}: {block: Block}) {
  if (block.type === 'diagram') return <RelationshipDiagram block={block}/>;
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
