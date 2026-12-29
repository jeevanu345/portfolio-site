import { replyParts } from '../lib/reply';

// A reply that has just arrived writes itself out. The whole text is on the page
// from the start, so nothing shifts and screen readers hear it once.
export default function ReplyText({
  text,
  onDone,
}: {
  text: string;
  onDone: () => void;
}) {
  return (
    <>
      {replyParts(text).map(({ part, delay, last }, index) =>
        delay === undefined ? (
          part
        ) : (
          <span
            key={index}
            className="reply-word"
            style={{ animationDelay: `${delay}ms` }}
            onAnimationEnd={last ? onDone : undefined}
          >
            {part}
          </span>
        )
      )}
    </>
  );
}
