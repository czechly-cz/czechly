import { Montserrat } from 'next/font/google';
import './globals.css';

const font = Montserrat({ subsets: ['latin', 'latin-ext', 'cyrillic'] });
export const metadata = { title: 'Czechly', description: 'Чешский язык каждый день. Чеська мова щодня.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="uk"><body className={font.className}>{children}</body></html>;
}
