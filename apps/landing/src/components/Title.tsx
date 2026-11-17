import type { ElementType } from 'react';

/**
 * A headline in two voices: plain white, with one phrase in bold mint.
 * The phrase is looked up inside the text, so the wording lives in one place; no match, no emphasis.
 */
export const Title = ({ as: Tag = 'h2', text, accent, className }: { as?: ElementType; text: string; accent?: string; className?: string }) => {
  const i = accent ? text.indexOf(accent) : -1;
  return (
    <Tag className={className}>
      {i < 0 ? text : <>{text.slice(0, i)}<em className="accent">{accent}</em>{text.slice(i + accent!.length)}</>}
    </Tag>
  );
};
