import './globals.css';

export const viewport = {
  themeColor: '#121110',
};

export const metadata = {
  title: 'Зачем учить историю? — эссе о законах истории',
  description:
    'Настоящее есть результат прошлого. Всегда. Одностраничное эссе о том, почему историю нельзя переписать: 1917 год, развал СССР, спираль истории и её законы.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
