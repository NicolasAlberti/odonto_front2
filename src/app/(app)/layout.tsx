import './globals.css';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { SidebarProvider } from '../../components/SidebarContext';
import SidebarMarginWrapper from '../../components/SidebarMarginWrapper'; // importe o wrapper

export const metadata = {
  title: 'Odontologia',
  description: 'Visualize and update Google Sheets data',
};

export default function RootLayout({ children }: { children: React.ReactNode; }) {
  return (
    <html lang="en">
      <body>
        <SidebarProvider>
          <Header />
          <div className="flex min-h-screen">
            <Sidebar />
            <SidebarMarginWrapper>
              {children}
            </SidebarMarginWrapper>
          </div>
        </SidebarProvider>
      </body>
    </html>
  );
}
