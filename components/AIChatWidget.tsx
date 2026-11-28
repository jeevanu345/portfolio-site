import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';

const ChatPanel = dynamic(() => import('./ChatPanel'), {
  loading: () => <p role="status">Opening Sequoia…</p>,
});

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [visited, setVisited] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const widget = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = widget.current;
    if (!open || !viewport || !element) return;
    const measure = () => {
      element.style.setProperty('--chat-view-height', `${viewport.height}px`);
      element.style.setProperty(
        '--chat-keyboard-inset',
        `${Math.max(0, innerHeight - viewport.height - viewport.offsetTop)}px`
      );
    };
    measure();
    viewport.addEventListener('resize', measure);
    viewport.addEventListener('scroll', measure);
    return () => {
      viewport.removeEventListener('resize', measure);
      viewport.removeEventListener('scroll', measure);
      element.style.removeProperty('--chat-view-height');
      element.style.removeProperty('--chat-keyboard-inset');
    };
  }, [open]);
  if (router.pathname === '/sequoia') return null;
  return (
    <div className="portfolio-chat-widget" ref={widget}>
      {visited && (
        <div
          hidden={!open}
          id="jeevan-chat-widget"
          className="portfolio-chat-panel"
        >
          <ChatPanel
            active={open}
            onClose={() => {
              setOpen(false);
              trigger.current?.focus();
            }}
          />
        </div>
      )}
      <button
        ref={trigger}
        type="button"
        aria-label={open ? 'Minimize Sequoia AI' : 'Open Sequoia AI'}
        aria-expanded={open}
        aria-controls={visited ? 'jeevan-chat-widget' : undefined}
        onClick={() => {
          setVisited(true);
          setOpen(!open);
        }}
        className="bg-primary text-primary-foreground p-4 rounded-full shadow-xl focus-visible:ring-2 focus-visible:ring-primary"
      >
        <MessageCircle size={24} />
      </button>
    </div>
  );
}
