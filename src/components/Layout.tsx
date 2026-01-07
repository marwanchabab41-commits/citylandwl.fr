import { ReactNode } from 'react';
import Navbar from './Navbar';
import Logo from './Logo';

interface LayoutProps {
  children: ReactNode;
  showVideo?: boolean;
}

const Layout = ({ children, showVideo = true }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {showVideo && (
        <>
          <video
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover z-0"
          >
            <source src="/video.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/70 z-[1]" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent z-[1]" />
        </>
      )}
      
      <Logo />
      <Navbar />
      
      <main className="relative flex-grow flex justify-center items-center w-full h-full z-[2]">
        {children}
      </main>
    </div>
  );
};

export default Layout;
