import { Link } from 'react-router-dom';
import logo from '@/assets/logo.png';

const Logo = () => {
  return (
    <div className="absolute top-5 left-5 z-10">
      <Link to="/">
        <img 
          src={logo} 
          alt="cityland Logo" 
          className="h-16 w-auto hover:scale-105 transition-transform duration-300"
        />
      </Link>
    </div>
  );
};

export default Logo;
