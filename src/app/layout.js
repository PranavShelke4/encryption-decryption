import './globals.css';
import { Toaster } from 'react-hot-toast';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gray-100">
          <Toaster position="top-right" />
          <main className="ml-32 p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}