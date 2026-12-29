import { createElement, CSSProperties, Fragment, HTMLAttributes } from 'react';

// One span per letter so each can move on its own. Screen readers get the
// whole phrase from aria-label on the element that wraps these.
function Letters({ text }: { text: string }) {
  let index = 0;
  return (
    <>
      {text.split(' ').map((word, w) => (
        <Fragment key={w}>
          {w > 0 && ' '}
          <span className="word" aria-hidden="true">
            {Array.from(word).map((letter, l) => (
              <span
                key={l}
                className="letter"
                style={{ '--i': index++ } as CSSProperties}
              >
                {letter}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </>
  );
}

type Props = HTMLAttributes<HTMLHeadingElement> & {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
};

export default function Title({ text, as = 'h2', className, ...rest }: Props) {
  return createElement(
    as,
    {
      ...rest,
      className: className ? 'title ' + className : 'title',
      'aria-label': text,
      'data-motion': 'title',
    },
    <Letters text={text} />
  );
}
