import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from './store';
import { BookingForm } from './components/BookingForm';
import { LiveQueue } from './components/LiveQueue';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { Home as HomeComponent } from './components/Home';
import { Scissors, Globe, User, Shield, Home as HomeIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const { t, i18n } = useTranslation();
  const { initSocket, isConnected } = useStore();
  
  const [view, setView] = useState<'home' | 'book' | 'admin'>('home');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [userPhone, setUserPhone] = useState<string | undefined>();
  const [showBooking, setShowBooking] = useState(true);

  useEffect(() => {
    initSocket();
  }, [initSocket]);

  const toggleLanguage = () => {
    const langs = ['en', 'ar', 'fr'];
    const currentIndex = langs.indexOf(i18n.language);
    const nextLang = langs[(currentIndex + 1) % langs.length];
    i18n.changeLanguage(nextLang);
    document.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
  };

  const handleBooked = (phone: string) => {
    setUserPhone(phone);
    setShowBooking(false);
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center text-[#D4AF37]">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        >
          <Scissors className="w-12 h-12" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#0F0F0F] text-white font-sans ${i18n.language === 'ar' ? 'font-arabic' : ''}`}>
      {/* Header */}
      <header className="bg-[#1A1A1A] border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D4AF37] rounded-xl flex items-center justify-center shadow-lg shadow-[#D4AF37]/20">
              <Scissors className="w-6 h-6 text-black" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Gentleman <span className="text-[#D4AF37]">Barbershop</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleLanguage}
              className="p-2 text-[#BFBFBF] hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2"
            >
              <Globe className="w-5 h-5" />
              <span className="uppercase text-sm font-medium hidden sm:block">{i18n.language}</span>
            </button>
            
            <div className="h-6 w-px bg-white/10 hidden sm:block"></div>
            
            <div className="flex bg-[#181818] rounded-lg p-1 border border-white/5">
              <button 
                onClick={() => setView('home')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                  view === 'home' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'
                }`}
              >
                <HomeIcon className="w-4 h-4" />
                <span className="hidden sm:block">{t('Home')}</span>
              </button>
              <button 
                onClick={() => setView('book')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                  view === 'book' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:block">{t('Book')}</span>
              </button>
              <button 
                onClick={() => setView('admin')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                  view === 'admin' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span className="hidden sm:block">{t('Admin')}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {view === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <HomeComponent onBookNow={() => setView('book')} />
            </motion.div>
          ) : view === 'admin' ? (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {isAdminAuthenticated ? (
                <AdminDashboard />
              ) : (
                <AdminLogin onLogin={() => setIsAdminAuthenticated(true)} />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="book"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              <div className="lg:col-span-4">
                {showBooking ? (
                  <BookingForm onBooked={handleBooked} />
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-[#181818] rounded-2xl p-6 shadow-2xl border border-[#D4AF37]/30 text-center"
                  >
                    <div className="w-16 h-16 bg-[#D4AF37]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Scissors className="w-8 h-8 text-[#D4AF37]" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">{t('You are successfully added to the queue!')}</h3>
                    <p className="text-[#BFBFBF] mb-6">Please wait for your turn. You can track your position in the live queue.</p>
                    <button 
                      onClick={() => setShowBooking(true)}
                      className="text-[#D4AF37] hover:text-[#E6C65C] font-medium transition-colors"
                    >
                      {t('Make another booking')}
                    </button>
                  </motion.div>
                )}
              </div>
              
              <div className="lg:col-span-8">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-2xl font-semibold text-white">{t('Live Queue')}</h2>
                  <div className="flex items-center gap-2 text-sm text-[#BFBFBF]">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Live Updates
                  </div>
                </div>
                <LiveQueue userPhone={userPhone} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

