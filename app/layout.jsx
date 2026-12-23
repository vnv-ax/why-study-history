import './globals.css';

export const viewport = {
  themeColor: '#121110',
};

export const metadata = {
  title: 'Зачем учить историю? — эссе о законах истории',
  description:
    'Настоящее есть результат прошлого. Всегда. Одностраничное эссе о том, почему историю нельзя переписать: 1917 год, развал СССР, спираль истории и её законы.',
};

const boot = `(function(){var c=document.documentElement.classList;c.add('js');try{if(sessionStorage.getItem('why-history.intro'))c.add('intro-seen')}catch(e){}})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        {/* до первой отрисовки: есть JS и видел ли гость заставку */}
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
      </body>
    </html>
  );
}
