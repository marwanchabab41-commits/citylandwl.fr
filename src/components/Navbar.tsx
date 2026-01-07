import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, LogIn, Settings } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const { isAuthenticated, isAdmin, logout } = useAuth();

  const navLinks = [
    { path: '/', label: 'ACCUEIL' },
    { path: '/reglement', label: 'RÈGLEMENT' },
    { path: '/streamers', label: 'STREAMERS' },
    { path: '/mdt', label: 'MDT' },
    { path: '/boutique', label: 'BOUTIQUE' },
  ];

  return (
    <nav className="absolute top-5 right-10 z-10 bg-black/40 px-5 py-2.5 rounded-md">
      <ul className="flex items-center list-none gap-5">
        {navLinks.map((link) => (
          <li key={link.path}>
            <Link
              to={link.path}
              className={`text-foreground no-underline text-sm font-bold transition-colors hover:text-muted-foreground ${
                location.pathname === link.path ? 'text-accent' : ''
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
        
        <li className="flex items-center text-sm text-foreground">
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full mr-2" />
          Serveur Hors-Ligne
        </li>

        <li className="flex items-center gap-2.5">
          <a
            href="https://www.tiktok.com/@citylandfaa"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:text-muted-foreground transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
            </svg>
          </a>
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:text-muted-foreground transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>
          <a
            href="https://www.youtube.com/@citylandk"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:text-muted-foreground transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </a>
          <a
            href="https://discord.gg/56SWvhqXuE"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:text-muted-foreground transition-colors"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"/>
            </svg>
          </a>
        </li>

        {isAdmin && (
          <li>
            <Link
              to="/admin"
              className={`flex items-center gap-1 text-foreground hover:text-accent transition-colors text-sm ${
                location.pathname === '/admin' ? 'text-accent' : ''
              }`}
              title="Administration"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </li>
        )}

        {isAuthenticated ? (
          <li>
            <button
              onClick={() => logout()}
              className="flex items-center gap-1 text-foreground hover:text-destructive transition-colors text-sm"
              title="Déconnexion"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </li>
        ) : (
          <li>
            <Link
              to="/login"
              className="flex items-center gap-1 text-foreground hover:text-accent transition-colors text-sm"
              title="Connexion MDT"
            >
              <LogIn className="w-4 h-4" />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
