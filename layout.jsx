export const metadata = {
  title: 'Router Management Portal',
  description: 'Remote IP Control & Customer Portal',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-900 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
