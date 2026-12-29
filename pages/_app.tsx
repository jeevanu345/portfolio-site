import '../styles/globals.css';
import '../styles/portfolio.css';
import '../styles/studio.css';
import '../styles/motion.css';
import type { AppProps } from 'next/app';
import { retireSavedChats } from '../lib/chat';
import Cursor from '../components/Cursor';
import Motion from '../components/Motion';
import Header from '../components/Header';
import Context from '../context';
import { useEffect, useState } from 'react';
import Router, { useRouter } from 'next/router';
import Footer from '../components/Footer';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Toaster } from '@/components/ui/sonner';
import AIChatWidget from '../components/AIChatWidget';
import MetaTags from '../components/meta/MetaTags';

function MyApp({ Component, pageProps }: AppProps) {
  const [loading, setLoading] = useState(false);
  const [currentLink, setCurrentLink] = useState('');
  const clientRouter = useRouter();
  useEffect(() => {
    retireSavedChats();
    const start = () => {
      setLoading(true);
    };
    const end = () => {
      setLoading(false);
    };
    Router.events.on('routeChangeStart', start);
    Router.events.on('routeChangeComplete', end);
    Router.events.on('routeChangeError', end);

    return () => {
      Router.events.off('routeChangeStart', start);
      Router.events.off('routeChangeComplete', end);
      Router.events.off('routeChangeError', end);
    };
  }, []);

  useEffect(() => {
    setCurrentLink(clientRouter.pathname.split('/')[1]);
  }, [clientRouter.pathname]);

  return (
    <>
      <MetaTags />
      <ThemeProvider attribute="class" defaultTheme="light">
        <Context>
          <div id="top" />
          <a className="portfolio-skip" href="#main">
            Skip to content
          </a>
          <Header loading={loading} currentLink={currentLink} />
          <main id="main" tabIndex={-1} className="site-width portfolio-main">
            <Component {...pageProps} />
          </main>
          {currentLink !== 'sequoia' && <Footer />}
          <AIChatWidget />
          <Cursor />
          <Motion />
        </Context>
        <Toaster />
      </ThemeProvider>
    </>
  );
}

export default MyApp;
