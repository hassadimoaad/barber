import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Lock, User } from 'lucide-react';
import { motion } from 'framer-motion';

export function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'Hassan' && password === 'Gentleman2026') {
      onLogin();
    } else {
      setError(t('Invalid credentials'));
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto mt-20"
    >
      <div className="bg-[#181818] rounded-2xl p-8 shadow-2xl border border-white/5">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#D4AF37]/20 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-[#D4AF37]" />
          </div>
          <h2 className="text-2xl font-semibold text-white">{t('Admin Login')}</h2>
          <p className="text-[#BFBFBF] mt-2 text-sm">{t('Enter your credentials to access the dashboard')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl text-sm text-center">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#BFBFBF] mb-1">{t('Username')}</label>
              <div className="relative">
                <User className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#BFBFBF]" />
                <input 
                  type="text" 
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl ps-12 pe-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                  placeholder={t('Username')}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-[#BFBFBF] mb-1">{t('Password')}</label>
              <div className="relative">
                <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#BFBFBF]" />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl ps-12 pe-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                  placeholder={t('Password')}
                />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            disabled={!username || !password}
            className="w-full bg-[#D4AF37] hover:bg-[#E6C65C] text-black font-semibold rounded-xl py-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('Login')}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
