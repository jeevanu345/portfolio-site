import { linuxUrl } from './Header';
import AppearancePicker from './AppearancePicker';

export default function Footer() {
  return (
    <footer className="portfolio-footer">
      <div className="portfolio-container portfolio-footer-inner">
        <span>Jeevan U</span>
        <nav aria-label="Elsewhere">
          <a href="https://github.com/jeevanu345">GitHub</a>
          <a href="https://www.linkedin.com/in/jeevanu345/">LinkedIn</a>
          <a href={linuxUrl} data-portfolio-event="Linux entry">
            Linux desktop
          </a>
          <a
            href={`${linuxUrl}?app=vscode&repo=regular`}
            data-portfolio-event="Browse source"
          >
            Source in VS Code
          </a>
        </nav>
        <AppearancePicker />
      </div>
    </footer>
  );
}
