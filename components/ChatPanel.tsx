import { useEffect, useRef, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import Link from 'next/link';
import { useChat } from '../hooks/useChat';
import ReplyText from './ReplyText';
import { MAX_CONTENT } from '../lib/chat';

export default function ChatPanel({
  onClose,
  active = true,
}: {
  onClose?: () => void;
  active?: boolean;
}) {
  const { messages, ready, loading, error, persistent, send, clear, stop } =
    useChat();
  const [input, setInput] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const follow = useRef(true);
  const textarea = useRef<HTMLTextAreaElement>(null);
  // Replies already in the conversation when it opened stay still.
  const [seen, setSeen] = useState<Set<string> | null>(null);
  useEffect(() => {
    if (ready) setSeen(new Set(messages.map(message => message.id)));
  }, [ready]);
  useEffect(() => {
    if (follow.current && scroller.current)
      scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [messages, loading, error]);
  useEffect(() => {
    if (active && onClose) textarea.current?.focus({ preventScroll: true });
    if (!active) stop();
  }, [active]);
  const submit = () => {
    if (!ready || loading || !input.trim()) return;
    follow.current = true;
    void send(input);
    setInput('');
  };
  return (
    <section
      aria-label="Sequoia AI chat"
      onKeyDown={event => {
        if (event.key === 'Escape' && onClose) {
          event.stopPropagation();
          onClose();
        }
      }}
      className="flex flex-col h-full min-h-0 bg-background text-foreground"
    >
      <header className="border-b border-border p-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Bot aria-hidden="true" size={24} />
          <div>
            {onClose ? (
              <h2 className="font-semibold">Sequoia AI</h2>
            ) : (
              <h1 className="font-semibold">Sequoia AI</h1>
            )}
            <p className="text-xs text-muted-foreground">
              Jeevan U Gowda’s portfolio assistant
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              clear();
              setInput('');
              follow.current = true;
              textarea.current?.focus();
            }}
            className="text-xs rounded px-2 py-2 border border-border focus-visible:ring-2 focus-visible:ring-primary"
          >
            New chat
          </button>
          {onClose && (
            <button
              type="button"
              aria-label="Close chat"
              onClick={onClose}
              className="p-2 rounded focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </header>
      <div
        ref={scroller}
        role="log"
        aria-label="Conversation"
        aria-live="polite"
        aria-busy={loading}
        onScroll={() => {
          const el = scroller.current;
          if (el)
            follow.current =
              el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4"
      >
        {!messages.length && (
          <div className="text-center py-8 space-y-4">
            <Bot className="mx-auto text-primary" size={32} />
            <h2 className="text-xl">Ask Sequoia AI</h2>
            <p className="text-sm text-muted-foreground">
              Ask about Jeevan’s projects, skills, or education.{' '}
              <Link href="/projects">
                <a className="underline">Browse project sources</a>
              </Link>
              .
            </p>
            {[
              'What projects has Jeevan built?',
              'What are Jeevan’s skills?',
              'What is Jeevan’s education?',
            ].map(q => (
              <button
                type="button"
                key={q}
                disabled={!ready || loading}
                onClick={() => {
                  follow.current = true;
                  void send(q);
                }}
                className="block mx-auto text-sm border border-border rounded-lg p-2 hover:bg-muted disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        {messages.map(message => {
          const fresh =
            message.role === 'assistant' && !!seen && !seen.has(message.id);
          return (
            <div
              key={message.id}
              className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'} ${fresh ? 'reply-new' : ''}`}
            >
              {message.role === 'assistant' && (
                <Bot
                  aria-label="Sequoia AI"
                  className="shrink-0 mt-2"
                  size={20}
                />
              )}
              <div
                className={`min-w-0 max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap break-words ${message.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-md' : 'bg-muted text-foreground rounded-bl-md'}`}
              >
                <span className="sr-only">
                  {message.role === 'user' ? 'You: ' : 'Sequoia AI: '}
                </span>
                {fresh ? (
                  <ReplyText
                    text={message.content}
                    onDone={() =>
                      setSeen(before => new Set(before).add(message.id))
                    }
                  />
                ) : (
                  message.content
                )}
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex gap-2 justify-start reply-new">
            <Bot aria-hidden="true" className="shrink-0 mt-2" size={20} />
            <p
              role="status"
              className="chat-typing bg-muted rounded-2xl rounded-bl-md"
            >
              <span className="sr-only">Sequoia AI is thinking…</span>
              <i />
              <i />
              <i />
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm reply-new">
            {error}
          </p>
        )}
        {!loading && messages[messages.length - 1]?.role === 'user' && (
          <button
            type="button"
            onClick={() => {
              follow.current = true;
              void send('', true);
            }}
            className="underline min-h-[44px]"
          >
            Retry response
          </button>
        )}
      </div>
      <form
        onSubmit={e => {
          e.preventDefault();
          submit();
        }}
        className="border-t border-border p-3 space-y-2"
      >
        <p className="text-xs text-muted-foreground">
          {persistent
            ? 'Chat stays in this tab until you close it or start a new chat.'
            : 'Storage unavailable. Chat lasts until you leave.'}
        </p>
        {loading && (
          <button
            type="button"
            className="underline min-h-[44px]"
            onClick={stop}
          >
            Stop response
          </button>
        )}
        <div className="flex items-end gap-2">
          <textarea
            ref={textarea}
            aria-label="Message Sequoia AI"
            rows={2}
            maxLength={MAX_CONTENT}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Ask about Jeevan…"
            className="flex-1 min-w-0 max-h-40 resize-y bg-muted border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={!ready || loading || !input.trim()}
            className="bg-primary text-primary-foreground p-3 rounded-full disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </section>
  );
}
