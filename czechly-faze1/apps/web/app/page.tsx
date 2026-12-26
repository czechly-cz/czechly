'use client';
import { FormEvent, useEffect, useState } from 'react';

const T = {
  uk: { login: 'Увійти', register: 'Створити акаунт', email: 'Ел. пошта', password: 'Пароль (щонайменше 8 символів)',
    age: 'Мені вже виповнилося 15 років', toReg: 'Ще не маю акаунта', toLogin: 'Уже маю акаунт',
    hello: 'Ahoj! Ви увійшли', logout: 'Вийти', badLogin: 'Неправильна пошта або пароль.',
    badReg: 'Не вдалося створити акаунт. Перевірте дані або спробуйте увійти.',
    many: 'Забагато спроб. Зачекайте хвилину.', down: 'Сервер недоступний. Спробуйте пізніше.' },
  ru: { login: 'Войти', register: 'Создать аккаунт', email: 'Эл. почта', password: 'Пароль (не меньше 8 символов)',
    age: 'Мне уже исполнилось 15 лет', toReg: 'У меня ещё нет аккаунта', toLogin: 'У меня уже есть аккаунт',
    hello: 'Ahoj! Вы вошли', logout: 'Выйти', badLogin: 'Неверная почта или пароль.',
    badReg: 'Не получилось создать аккаунт. Проверьте данные или попробуйте войти.',
    many: 'Слишком много попыток. Подождите минуту.', down: 'Сервер недоступен. Попробуйте позже.' },
};
type Lang = keyof typeof T;

export default function Home() {
  const [lang, setLang] = useState<Lang>('uk');
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState<'' | 'badLogin' | 'badReg' | 'many' | 'down'>('');
  const [busy, setBusy] = useState(false);
  const t = T[lang];

  async function loadMe() {
    const r = await fetch('/api/me').catch(() => null);
    if (r?.ok) setEmail((await r.json()).email);
  }
  function choose(l: Lang) {
    setLang(l); document.documentElement.lang = l;
    try { localStorage.setItem('lang', l); } catch {}
  }
  useEffect(() => {
    try { if (localStorage.getItem('lang') === 'ru') choose('ru'); } catch {}
    loadMe();
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('');
    const f = new FormData(e.currentTarget);
    const body = { email: f.get('email'), password: f.get('password'),
      ...(register && { age15: f.get('age15') === 'on', uiLang: lang }) };
    const r = await fetch(`/api/auth/${register ? 'register' : 'login'}`, { method: 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    if (r?.ok) await loadMe();
    else setError(!r || r.status >= 500 ? 'down' : r.status === 429 ? 'many' : register ? 'badReg' : 'badLogin');
    setBusy(false);
  }
  async function logout() {
    const r = await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
    if (r?.ok) setEmail(null); else setError('down');
  }

  return (
    <main>
      <img className="logo" src="/logo.png" alt="Czechly" width={640} height={640} />
      <section className="panel">
        <div className="langs">
          <button aria-pressed={lang === 'uk'} onClick={() => choose('uk')}>Українська</button>
          <button aria-pressed={lang === 'ru'} onClick={() => choose('ru')}>Русский</button>
        </div>
        {email ? (<>
          <h1>{t.hello}</h1>
          <p style={{ marginBottom: 20, overflowWrap: 'anywhere' }}>{email}</p>
          {error && <p className="error" role="alert">{t[error]}</p>}
          <button className="main" onClick={logout}>{t.logout}</button>
        </>) : (<>
          <h1>{register ? t.register : t.login}</h1>
          <form onSubmit={submit}>
            <label>{t.email}<input name="email" type="email" autoComplete="email" required /></label>
            <label>{t.password}<input name="password" type="password" minLength={8} required
              autoComplete={register ? 'new-password' : 'current-password'} /></label>
            {register && <label className="check"><input name="age15" type="checkbox" required />{t.age}</label>}
            {error && <p className="error" role="alert">{t[error]}</p>}
            <button className="main" disabled={busy}>{register ? t.register : t.login}</button>
          </form>
          <button className="link" onClick={() => { setRegister(!register); setError(''); }}>
            {register ? t.toLogin : t.toReg}
          </button>
        </>)}
      </section>
    </main>
  );
}
