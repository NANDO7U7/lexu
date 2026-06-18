import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';

export const metadata = {
  title: 'LUXE | Premium E-Commerce',
  description: 'Elevating daily life through meticulously curated collections of premium artisan goods and modern design essentials.',
  keywords: 'luxury, e-commerce, premium, artisan, design, fashion',
  openGraph: {
    title: 'LUXE | Premium E-Commerce',
    description: 'Elevating daily life through meticulously curated collections of premium artisan goods and modern design essentials.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" />
      </head>
      <body>
        <AuthProvider>
          <NotificationProvider>
            <CartProvider>
              <Header />
              <main>{children}</main>
              <Footer />
            </CartProvider>
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
