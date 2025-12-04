import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { X, LogOut, Globe } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { locales } from "../locales";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t, locale, setLocale } = useLanguage();

  const navLinks = [
    { name: t.nav.products, href: "#products" },
    { name: t.nav.testSessions, href: "#sessions" },
    { name: t.nav.testimonials, href: "#testimonials" },
    { name: t.nav.about, href: "#about" },
  ];

  useEffect(() => {
    // Throttle scroll handler for better performance
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 20);
          ticking = false;
        });
        ticking = true;
      }
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    
    // Check authentication
    const savedUser = localStorage.getItem('user');
    setIsAuthenticated(!!savedUser);
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    
    // If we're not on the home page, navigate there first
    if (location.pathname !== '/') {
      navigate('/');
      // Wait for navigation, then scroll
      setTimeout(() => {
        const element = document.querySelector(href);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } else {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
    
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setIsAuthenticated(false);
    navigate('/');
    window.location.reload();
  };

  const handleLogoClick = () => {
    if (location.pathname === '/') {
      // If already on home page, just scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Navigate to home page
      navigate('/');
      // Wait for navigation, then scroll to top
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-white/50 backdrop-blur-md shadow-sm" : "bg-white/50 backdrop-blur-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16 lg:h-18">
          {/* Logo */}
          <motion.button 
            onClick={handleLogoClick}
            whileHover={{ scale: 1.05 }} 
            className="z-50 flex items-center"
          >
            <img 
              src="/pretest-logo.svg" 
              alt="Pretest" 
              className="h-12 sm:h-14 lg:h-16 w-auto"
            />
          </motion.button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <motion.a
                key={link.name}
                href={link.href}
                onClick={(e) => handleSmoothScroll(e, link.href)}
                whileHover={{ y: -2 }}
                className="text-[#182966] hover:text-[#182966]/70 transition-colors"
              >
                {link.name}
              </motion.a>
            ))}
            <div className="flex gap-4">
              {isAuthenticated ? (
                <>
                  <Button
                    onClick={() => navigate('/dashboard')}
                    variant="ghost"
                    className="text-[#182966] hover:text-[#182966]/70"
                  >
                    {t.nav.dashboard}
                  </Button>
                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    className="text-[#182966] hover:text-[#182966]/70"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    {t.nav.logout}
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    onClick={() => navigate('/login')}
                    variant="ghost"
                    className="text-[#182966] hover:text-[#182966]/70"
                  >
                    {t.nav.login}
                  </Button>
                  <Button
                    onClick={() => navigate('/register')}
                    className="bg-[#182966] text-white hover:bg-[#182966]/90"
                  >
                    {t.nav.register}
                  </Button>
                </>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-[#182966] hover:text-[#182966]/70 gap-2"
                >
                  <Globe className="h-4 w-4" />
                  <span className="hidden xl:inline">
                    {locales.find((loc) => loc.code === locale)?.flag}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white border-gray-200">
                {locales.map((loc) => (
                  <DropdownMenuItem
                    key={loc.code}
                    onClick={() => setLocale(loc.code)}
                    className={`cursor-pointer gap-2 ${
                      locale === loc.code ? "bg-[#182966]/10" : ""
                    }`}
                  >
                    <span>{loc.flag}</span>
                    <span>{loc.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden z-50 relative text-[#182966] transition-colors p-2"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X size={24} />
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-[#182966]"
              >
                <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-gray-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-4 space-y-2">
              {/* Navigation Links */}
              {navLinks.map((link, index) => (
                <motion.a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleSmoothScroll(e, link.href)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="block py-3 px-4 text-[#182966] hover:bg-[#182966]/5 rounded-lg transition-colors"
                >
                  {link.name}
                </motion.a>
              ))}
              
              {/* Auth Buttons */}
              <div className="pt-2 space-y-2">
                {isAuthenticated ? (
                  <>
                    <Button
                      onClick={() => {
                        navigate('/dashboard');
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full bg-[#182966] text-white hover:bg-[#182966]/90"
                    >
                      {t.nav.dashboard}
                    </Button>
                    <Button
                      onClick={() => {
                        handleLogout();
                        setIsMobileMenuOpen(false);
                      }}
                      variant="outline"
                      className="w-full border-[#182966] text-[#182966]"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      {t.nav.logout}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={() => {
                        navigate('/login');
                        setIsMobileMenuOpen(false);
                      }}
                      variant="outline"
                      className="w-full border-[#182966] text-[#182966]"
                    >
                      {t.nav.login}
                    </Button>
                    <Button
                      onClick={() => {
                        navigate('/register');
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full bg-[#182966] text-white hover:bg-[#182966]/90"
                    >
                      {t.nav.register}
                    </Button>
                  </>
                )}
                
                {/* Language Switcher */}
                <div className="pt-2 border-t border-gray-200">
                  <p className="text-sm text-gray-600 px-4 mb-2 flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Til / Language / Язык
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {locales.map((loc) => (
                      <Button
                        key={loc.code}
                        onClick={() => {
                          setLocale(loc.code);
                          setIsMobileMenuOpen(false);
                        }}
                        variant={locale === loc.code ? "default" : "outline"}
                        size="sm"
                        className={`${
                          locale === loc.code
                            ? "bg-[#182966] text-white"
                            : "border-[#182966] text-[#182966]"
                        }`}
                      >
                        <span className="mr-1">{loc.flag}</span>
                        {loc.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}