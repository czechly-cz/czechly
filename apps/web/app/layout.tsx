import { Analytics } from '@vercel/analytics/next';

export const metadata = { title: 'Czechly', description: 'Česky každý den. Чешский каждый день. Чеська мова щодня.' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="uk"><body>{children}<Analytics /></body></html>;
}
