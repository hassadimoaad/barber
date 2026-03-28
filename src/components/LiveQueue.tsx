import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store';
import { Clock, Users, Scissors } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

function Countdown({ endTime }: { endTime: number }) {
  const [left, setLeft] = useState(Math.max(0, endTime - Date.now()));
  
  useEffect(() => {
    const interval = setInterval(() => {
      setLeft(Math.max(0, endTime - Date.now()));
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime]);
  
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return <span className="font-mono">{m}:{s.toString().padStart(2, '0')}</span>;
}

export function LiveQueue({ userPhone }: { userPhone?: string }) {
  const { t } = useTranslation();
  const { barbers, reservations } = useStore();

  const activeReservations = reservations.filter(r => r.status === 'Waiting' || r.status === 'In Progress');

  return (
    <div className="space-y-8">
      {userPhone && (
        <UserStatusCard userPhone={userPhone} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {barbers.map(barber => {
          const barberQueue = activeReservations
            .filter(r => r.barberId === barber.id)
            .sort((a, b) => a.createdAt - b.createdAt);
            
          const currentClient = barberQueue.find(r => r.status === 'In Progress') || barberQueue[0];
          const waitingClients = barberQueue.filter(r => r.id !== currentClient?.id);

          return (
            <motion.div 
              key={barber.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#181818] rounded-2xl p-6 border border-white/5 flex flex-col h-full"
            >
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/10">
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Scissors className="w-5 h-5 text-[#D4AF37]" />
                  {barber.name}
                </h3>
                <div className="flex items-center gap-1 text-sm text-[#BFBFBF]">
                  <Users className="w-4 h-4" />
                  <span>{barberQueue.length}</span>
                </div>
              </div>

              {currentClient ? (
                <div className="mb-6">
                  <p className="text-xs text-[#D4AF37] uppercase tracking-wider font-semibold mb-2">{t('Now Serving')}</p>
                  <div className={`p-4 rounded-xl border ${currentClient.clientPhone === userPhone ? 'bg-[#D4AF37]/20 border-[#D4AF37]' : 'bg-[#0F0F0F] border-white/5'}`}>
                    <p className="text-white font-medium">{currentClient.clientName}</p>
                    <div className="flex items-center gap-2 mt-2 text-sm text-[#BFBFBF]">
                      <Clock className="w-4 h-4" />
                      <span>{t('Time Remaining')}: <span className="text-[#D4AF37]"><Countdown endTime={currentClient.estimatedEndTime} /></span></span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-[#BFBFBF] py-8">
                  {t('No clients in queue')}
                </div>
              )}

              {waitingClients.length > 0 && (
                <div className="mt-auto">
                  <p className="text-xs text-[#BFBFBF] uppercase tracking-wider font-semibold mb-3">{t('Waiting')}</p>
                  <div className="space-y-2">
                    <AnimatePresence>
                      {waitingClients.map((client, index) => (
                        <motion.div 
                          key={client.id}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className={`p-3 rounded-lg flex justify-between items-center ${
                            client.clientPhone === userPhone ? 'bg-[#D4AF37]/10 border border-[#D4AF37]/50' : 'bg-[#0F0F0F]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-[#BFBFBF] text-sm font-mono">{index + 1}</span>
                            <span className="text-white text-sm">{client.clientName}</span>
                          </div>
                          <span className="text-xs text-[#BFBFBF]">{client.totalDuration}m</span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function UserStatusCard({ userPhone }: { userPhone: string }) {
  const { t } = useTranslation();
  const { reservations, barbers } = useStore();
  
  const userReservation = reservations
    .filter(r => r.clientPhone === userPhone && (r.status === 'Waiting' || r.status === 'In Progress'))
    .sort((a, b) => b.createdAt - a.createdAt)[0];

  if (!userReservation) return null;

  const barber = barbers.find(b => b.id === userReservation.barberId);
  const barberQueue = reservations
    .filter(r => r.barberId === userReservation.barberId && (r.status === 'Waiting' || r.status === 'In Progress'))
    .sort((a, b) => a.createdAt - b.createdAt);
    
  const position = barberQueue.findIndex(r => r.id === userReservation.id);
  const peopleAhead = Math.max(0, position);

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-[#D4AF37]/20 to-[#181818] border border-[#D4AF37]/30 rounded-2xl p-6"
    >
      <h2 className="text-xl font-semibold text-white mb-4">{t('Your Reservation')}</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#0F0F0F]/50 rounded-xl p-4">
          <p className="text-sm text-[#BFBFBF] mb-1">{t('Status')}</p>
          <p className="text-lg font-semibold text-[#D4AF37]">{t(userReservation.status)}</p>
        </div>
        <div className="bg-[#0F0F0F]/50 rounded-xl p-4">
          <p className="text-sm text-[#BFBFBF] mb-1">{t('Barber')}</p>
          <p className="text-lg font-semibold text-white">{barber?.name}</p>
        </div>
        <div className="bg-[#0F0F0F]/50 rounded-xl p-4">
          <p className="text-sm text-[#BFBFBF] mb-1">{t('People Ahead')}</p>
          <p className="text-lg font-semibold text-white">{peopleAhead}</p>
        </div>
        <div className="bg-[#0F0F0F]/50 rounded-xl p-4">
          <p className="text-sm text-[#BFBFBF] mb-1">{t('Estimated Wait')}</p>
          <p className="text-lg font-semibold text-white">
            {userReservation.status === 'Waiting' ? (
              <span className="text-[#D4AF37]"><Countdown endTime={userReservation.estimatedStartTime} /></span>
            ) : (
              <span className="text-[#D4AF37]">{t('Now Serving')}</span>
            )}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
