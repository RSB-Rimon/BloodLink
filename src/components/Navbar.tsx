import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Droplet, 
  User, 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  Search, 
  PlusCircle, 
  Activity, 
  ShieldAlert,
  Info,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      setIsOpen(false);
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  const navLinks = [
    { name: 'Emergency Feed', path: '/emergency-feed', icon: Activity },
    { name: 'Find Donors', path: '/search-donors', icon: Search },
    { name: 'Request Blood', path: '/request-blood', icon: PlusCircle },
    { name: 'About', path: '/about', icon: Info },
    { name: 'Contact', path: '/contact', icon: Mail },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav id="navbar_container" className="sticky top-0 z-50 w-full border-b border-gray-100/80 bg-white/70 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link id="nav_logo_link" to="/" className="flex items-center space-x-2 group">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 10 }}
              whileTap={{ scale: 0.95 }}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 shadow-md shadow-red-200"
            >
              <Droplet className="h-5 w-5 text-white fill-current" />
            </motion.div>
            <span className="font-sans text-lg font-black tracking-tighter text-gray-950 uppercase group-hover:text-red-600 transition-colors">
              Blood<span className="text-red-600">Link</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1 lg:space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  id={`nav_link_${link.name.toLowerCase().replace(/\s+/g, '_')}`}
                  to={link.path}
                  className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-150 ${
                    isActive(link.path)
                      ? 'bg-red-50 text-red-600'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-950'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Right Actions (Auth / User Menu) */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-2">
                {user.role === 'admin' && (
                  <Link
                    id="nav_admin_link"
                    to="/admin"
                    className={`flex items-center space-x-1 px-3.5 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-150 ${
                      isActive('/admin')
                        ? 'bg-red-600 text-white shadow-sm shadow-red-200'
                        : 'bg-red-50 text-red-600 hover:bg-red-100'
                    }`}
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>Admin Panel</span>
                  </Link>
                )}
                
                <Link
                  id="nav_dashboard_link"
                  to="/dashboard"
                  className={`flex items-center space-x-1 px-3.5 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-150 ${
                    isActive('/dashboard')
                      ? 'bg-gray-100 text-gray-950'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-950'
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                </Link>

                {/* User Info Capsule */}
                <div className="flex items-center space-x-2.5 pl-3 border-l border-gray-200">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100 text-red-600 font-black text-xs">
                    {user.bloodType}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] font-black uppercase tracking-wide text-gray-950 truncate max-w-[100px]">
                      {user.name.split(' ')[0]}
                    </span>
                    <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                      {user.role}
                    </span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  id="nav_login_btn"
                  to="/login"
                  className="px-3.5 py-2 text-[10px] font-black uppercase tracking-wider text-gray-500 hover:text-gray-950 hover:bg-gray-50 rounded-lg transition-all"
                >
                  Sign In
                </Link>
                <Link
                  id="nav_register_btn"
                  to="/register"
                  className="px-3.5 py-2 text-[10px] font-black uppercase tracking-wider text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm shadow-red-100 transition-all"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            {user && (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-red-600 font-bold text-xs">
                {user.bloodType}
              </div>
            )}
            <button
              id="mobile_menu_toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center rounded-xl p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus:outline-none transition-all cursor-pointer"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile_menu_panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-gray-100 bg-white overflow-hidden shadow-inner"
          >
            <div className="space-y-1 px-4 py-3">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-base font-medium transition-all ${
                      isActive(link.path)
                        ? 'bg-red-50 text-red-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}

              <hr className="my-2 border-gray-100" />

              {user ? (
                <div className="space-y-1 pt-1">
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-base font-medium transition-all ${
                        isActive('/admin')
                          ? 'bg-red-600 text-white'
                          : 'bg-red-50 text-red-600'
                      }`}
                    >
                      <ShieldAlert className="h-5 w-5" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                  
                  <Link
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-xl text-base font-medium transition-all ${
                      isActive('/dashboard')
                        ? 'bg-gray-100 text-gray-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <LayoutDashboard className="h-5 w-5" />
                    <span>Dashboard</span>
                  </Link>

                  <div className="flex items-center justify-between px-3 py-3 rounded-xl bg-gray-50 mt-2">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 font-bold text-sm">
                        {user.bloodType}
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-sm font-semibold text-gray-900 truncate max-w-[150px]">
                          {user.name}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">
                          {user.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center space-x-3 px-3 py-3 rounded-xl text-base font-medium text-red-600 hover:bg-red-50 transition-all mt-1 cursor-pointer"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 text-center transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-medium text-center hover:bg-red-700 shadow-sm shadow-red-100 transition-all"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
