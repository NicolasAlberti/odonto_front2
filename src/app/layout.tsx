import './globals.css';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';

export const metadata = {
  title: 'Odontologia',
  description: 'Visualize and update Google Sheets data',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        <Sidebar />
        <div className="flex flex-col min-h-screen ml-64">
          <main className="flex-grow mt-16 p-6 bg-gray-100">
            {children}
          </main>
          <footer className="bg-white text-center py-4 shadow-md">
            <p className="text-gray-600">
              UNIVERSIDADE SÃO FRANCISCO - 2024
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
