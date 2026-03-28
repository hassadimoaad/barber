import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore, Service } from '../store';
import { Check, Clock, Scissors, User, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export function BookingForm({ onBooked }: { onBooked: (phone: string) => void }) {
  const { t, i18n } = useTranslation();
  const { services, barbers, createReservation, reservations, isBookingEnabled } = useStore();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [preferredBarber, setPreferredBarber] = useState<string>('');
  const [estimatedWait, setEstimatedWait] = useState<number | null>(null);

  if (!isBookingEnabled) {
    return (
      <div className="max-w-2xl mx-auto mt-8">
        <div className="bg-[#181818] rounded-2xl p-8 border border-white/5 text-center space-y-6">
          <div className="w-16 h-16 bg-[#D4AF37]/10 rounded-full flex items-center justify-center mx-auto">
            <MapPin className="w-8 h-8 text-[#D4AF37]" />
          </div>
          <h2 className="text-2xl font-bold text-white">{t('Booking is Disabled')}</h2>
          <p className="text-[#BFBFBF] text-lg leading-relaxed">
            {t('Booking is currently disabled for today. Please visit the barbershop in person to wait for your turn. Thank you for your understanding!')}
          </p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (!preferredBarber) {
      setEstimatedWait(null);
      return;
    }

    const barberQueue = reservations.filter(
      r => r.barberId === preferredBarber && (r.status === 'Waiting' || r.status === 'In Progress')
    );

    let waitTime = 0;
    const now = Date.now();

    barberQueue.forEach(r => {
      if (r.status === 'In Progress') {
        waitTime += Math.max(0, r.estimatedEndTime - now);
      } else {
        waitTime += r.totalDuration * 60000;
      }
    });

    setEstimatedWait(waitTime);
  }, [preferredBarber, reservations]);

  const toggleService = (id: string) => {
    setSelectedServices(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || selectedServices.length === 0) return;
    
    createReservation({
      name,
      phone,
      serviceIds: selectedServices,
      barberId: preferredBarber || undefined
    });
    
    onBooked(phone);
  };

  const totalDuration = selectedServices.reduce((acc, id) => {
    const s = services.find(s => s.id === id);
    return acc + (s?.durationMinutes || 0);
  }, 0);

  const totalPrice = selectedServices.reduce((acc, id) => {
    const s = services.find(s => s.id === id);
    return acc + (s?.price || 0);
  }, 0);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#181818] rounded-2xl p-6 shadow-2xl border border-white/5"
    >
      <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-2">
        <Scissors className="text-[#D4AF37]" />
        {t('Book Appointment')}
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#BFBFBF] mb-1">{t('Name')}</label>
            <input 
              type="text" 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
              placeholder="محمد أمين"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-[#BFBFBF] mb-1">{t('Phone Number')}</label>
            <input 
              type="tel" 
              required
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
              placeholder="+212 600 000000"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#BFBFBF] mb-3">{t('Select Services')}</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {services.map((service) => (
              <div 
                key={service.id}
                onClick={() => toggleService(service.id)}
                className={`cursor-pointer rounded-xl p-4 border transition-all ${
                  selectedServices.includes(service.id) 
                    ? 'bg-[#D4AF37]/10 border-[#D4AF37]' 
                    : 'bg-[#0F0F0F] border-white/5 hover:border-white/20'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-white">
                    {service.name[i18n.language as keyof typeof service.name] || service.name.en}
                  </span>
                  {selectedServices.includes(service.id) && <Check className="w-4 h-4 text-[#D4AF37]" />}
                </div>
                <div className="flex justify-between text-sm text-[#BFBFBF]">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {service.durationMinutes} {t('mins')}</span>
                  <span>{service.price} DH</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#BFBFBF] mb-1">{t('Preferred Barber (Optional)')}</label>
          <div className="relative">
            <User className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#BFBFBF]" />
            <select 
              value={preferredBarber}
              onChange={e => setPreferredBarber(e.target.value)}
              className="w-full bg-[#0F0F0F] border border-white/10 rounded-xl ps-12 pe-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] appearance-none"
            >
              <option value="">{t('Anyone')}</option>
              {barbers.map(barber => (
                <option key={barber.id} value={barber.id}>{barber.name}</option>
              ))}
            </select>
          </div>
        </div>

        {selectedServices.length > 0 && (
          <div className="bg-[#0F0F0F] rounded-xl p-4 flex flex-col gap-2 border border-white/5">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-[#BFBFBF]">{t('Total Duration')}</p>
                <p className="text-lg font-semibold text-white">{totalDuration} {t('mins')}</p>
              </div>
              <div className="text-end">
                <p className="text-sm text-[#BFBFBF]">{t('Price')}</p>
                <p className="text-lg font-semibold text-[#D4AF37]">{totalPrice} DH</p>
              </div>
            </div>
            {estimatedWait !== null && (
              <div className="flex justify-between items-center pt-2 border-t border-white/5">
                <div>
                  <p className="text-sm text-[#BFBFBF]">{t('Estimated Wait Time')}</p>
                  <p className="text-lg font-semibold text-[#D4AF37]">
                    {Math.ceil(estimatedWait / 60000)} {t('mins')}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        <button 
          type="submit"
          disabled={!name || !phone || selectedServices.length === 0}
          className="w-full bg-[#D4AF37] hover:bg-[#E6C65C] text-black font-semibold rounded-xl py-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t('Book Now')}
        </button>
      </form>
    </motion.div>
  );
}
