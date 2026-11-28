import '../styles/globals.css';
import '../styles/portfolio.css';
import type { AppProps } from 'next/app';
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router';
import ReactGA from 'react-ga4';
import { useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';
import MetaTags from '../components/meta/MetaTags';

const AIChatWidget = dynamic(() => import('../components/AIChatWidget'), {
  ssr: false,
});

export default function MyApp({ Component, pageProps }: AppProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const id = process.env.NEXT_PUBLIC_TRACKING_ID;
    if (!id) return;
    if (!ReactGA.isInitialized) ReactGA.initialize(id);
    const onClick = (event: MouseEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-portfolio-event]')
          : null;
      const action = target?.dataset.portfolioEvent;
      if (action) ReactGA.event({ category: 'Portfolio', action });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pendingUrl: string | undefined;
    const end = (url?: string) => {
      if (url && url !== pendingUrl) return;
      if (timer !== undefined) clearTimeout(timer);
      pendingUrl = undefined;
      setLoading(false);
    };
    const start = (url: string, { shallow }: { shallow: boolean }) => {
      if (shallow) return;
      end();
      pendingUrl = url;
      timer = setTimeout(() => setLoading(true), 150);
    };
    const error = (_error: unknown, url: string) => end(url);
    Router.events.on('routeChangeStart', start);
    Router.events.on('routeChangeComplete', end);
    Router.events.on('routeChangeError', error);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      Router.events.off('routeChangeStart', start);
      Router.events.off('routeChangeComplete', end);
      Router.events.off('routeChangeError', error);
    };
  }, []);

  return (
    <>
      <MetaTags />
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        disableTransitionOnChange
      >
        <a className="portfolio-skip" href="#main-content">
          Skip to content
        </a>
        <Header loading={loading} />
        <main
          id="main-content"
          tabIndex={-1}
          className="portfolio-container portfolio-main"
        >
          <Component {...pageProps} />
        </main>
        {router.pathname !== '/sequoia' && (
          <>
            <Footer />
            <AIChatWidget />
          </>
        )}
        <Toaster />
      </ThemeProvider>
    </>
  );
}
