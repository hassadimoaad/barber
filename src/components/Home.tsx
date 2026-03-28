import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { MapPin, Instagram, Facebook, Video, ArrowRight, Scissors } from 'lucide-react';
import { useStore } from '../store';

export function Home({ onBookNow }: { onBookNow?: () => void }) {
  const { t, i18n } = useTranslation();
  const { galleryLabels, galleryImages } = useStore();
  const [activeLabelId, setActiveLabelId] = useState<string | null>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start end", "end start"]
  });

  // Dynamic scroll animations
  const imageScale = useTransform(scrollYProgress, [0, 0.5], [1, 1.08]);
  const imageRotate = useTransform(scrollYProgress, [0, 0.5], [0, -2]);
  const imageY = useTransform(scrollYProgress, [0, 0.5], [0, -20]);

  useEffect(() => {
    if (galleryLabels.length > 0 && !activeLabelId) {
      setActiveLabelId(galleryLabels[0].id);
    }
  }, [galleryLabels, activeLabelId]);

  const activeImages = galleryImages.filter(img => img.labelId === activeLabelId);

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <section ref={heroRef} className="relative mt-8 flex flex-col lg:flex-row items-center gap-12 lg:gap-20 min-h-[80vh]">
        <div className="flex-1 space-y-8 text-center lg:text-left z-10 w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#181818] border border-[#D4AF37]/30 text-[#D4AF37] text-sm font-medium tracking-wider uppercase mb-4"
          >
            <Scissors className="w-4 h-4" />
            {t("Premium Grooming")}
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-white uppercase tracking-tight leading-[1.1]"
          >
            {t("IT'S NOT JUST A HAIRCUT,")} <br/>
            <span className="text-[#D4AF37]">{t("IT'S AN EXPERIENCE")}</span>
          </motion.h1>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto lg:mx-0 space-y-4 text-lg md:text-xl text-[#BFBFBF] leading-relaxed"
          >
            <p>{t("Our barbershop is the territory created purely for males who appreciate premium quality time and flawless look.")}</p>
          </motion.div>

          {onBookNow && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <button 
                onClick={onBookNow}
                className="bg-[#D4AF37] text-black hover:bg-[#E6C65C] px-8 py-4 rounded-xl font-bold text-lg transition-all flex items-center gap-2 group w-full sm:w-auto justify-center"
              >
                {t("Book Appointment")}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <a 
                href="#gallery"
                className="bg-[#181818] text-white hover:bg-[#222222] border border-white/10 px-8 py-4 rounded-xl font-bold text-lg transition-all w-full sm:w-auto text-center"
              >
                {t("View Gallery")}
              </a>
            </motion.div>
          )}
        </div>
        
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
          className="flex-1 relative w-full max-w-lg mx-auto lg:max-w-none flex justify-center lg:justify-end"
        >
          <motion.div 
            style={{ scale: imageScale, rotate: imageRotate, y: imageY }}
            className="relative w-full aspect-[4/5] max-w-[550px]"
          >
            {/* Gold Glow / Rim Light Behind */}
            <div className="absolute inset-0 bg-[#D4AF37] rounded-full blur-[120px] opacity-20 transform scale-90" />
            
            {/* Image Container with Bottom Fade */}
            <div 
              className="relative w-full h-full rounded-3xl overflow-hidden"
              style={{
                maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)'
              }}
            >
              <img 
                src="https://i.postimg.cc/NMgFhfXN/474647783_933357735587934_4893237441589251361_n.jpg" 
                alt="Barber" 
                className="w-full h-full object-cover object-center"
                style={{
                  // High-end visual effects: slight contrast and saturation boost
                  filter: 'contrast(1.1) saturate(1.1) brightness(1.05)'
                }}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null; // Prevent infinite loop
                  target.src = "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=1000"; // Fallback high-quality barber image
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Gallery Section */}
      {galleryLabels.length > 0 && (
        <section id="gallery" className="space-y-12 pt-12 border-t border-white/5">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-white uppercase tracking-wider">
              {t("Our Work")}
            </h2>
            <div className="w-24 h-1 bg-[#D4AF37] mx-auto rounded-full" />
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {galleryLabels.map(label => (
              <button
                key={label.id}
                onClick={() => setActiveLabelId(label.id)}
                className={`px-6 py-3 rounded-full text-sm font-semibold transition-all ${
                  activeLabelId === label.id
                    ? 'bg-[#D4AF37] text-black'
                    : 'bg-[#181818] text-[#BFBFBF] hover:text-white border border-white/10'
                }`}
              >
                {label.name[i18n.language as 'en' | 'ar' | 'fr'] || label.name.en}
              </button>
            ))}
          </div>

          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {activeImages.map(img => (
                <motion.div
                  key={img.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className="aspect-square rounded-2xl overflow-hidden bg-[#181818] border border-white/5"
                >
                  <img 
                    src={img.url} 
                    alt="Gallery" 
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              ))}
            </AnimatePresence>
            {activeImages.length === 0 && (
              <div className="col-span-full text-center py-12 text-[#BFBFBF]">
                {t("No images available for this category yet.")}
              </div>
            )}
          </motion.div>
        </section>
      )}

      {/* Social & Location Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-[#181818] rounded-2xl p-8 border border-white/5 space-y-6">
          <h3 className="text-2xl font-semibold text-white">{t("Visit Us")}</h3>
          <a 
            href="https://www.google.com/maps/place/Gentleman+barbershop/data=!4m2!3m1!1s0x0:0xc0f38cb98b84ad3a?sa=X&ved=1t:2428&ictx=111"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-4 text-[#BFBFBF] hover:text-[#D4AF37] transition-colors group"
          >
            <div className="w-12 h-12 bg-[#D4AF37]/10 rounded-full flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37]/20 transition-colors">
              <MapPin className="w-6 h-6 text-[#D4AF37]" />
            </div>
            <div>
              <p className="font-medium text-white mb-1">Gentleman Barbershop</p>
              <p className="text-sm">{t("Click to view on Google Maps")}</p>
            </div>
          </a>
        </div>

        <div className="bg-[#181818] rounded-2xl p-8 border border-white/5 space-y-6">
          <h3 className="text-2xl font-semibold text-white">{t("Follow Us")}</h3>
          <div className="flex flex-col gap-4">
            <a 
              href="https://www.instagram.com/gentleman_barbershops/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 text-[#BFBFBF] hover:text-white transition-colors"
            >
              <div className="w-12 h-12 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 rounded-full flex items-center justify-center shrink-0">
                <Instagram className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium">Instagram</span>
            </a>
            <a 
              href="https://www.facebook.com/barbergentlman.net/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 text-[#BFBFBF] hover:text-white transition-colors"
            >
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shrink-0">
                <Facebook className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium">Facebook</span>
            </a>
            <a 
              href="https://www.tiktok.com/@gentle_man_barbershop"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 text-[#BFBFBF] hover:text-white transition-colors"
            >
              <div className="w-12 h-12 bg-black border border-white/20 rounded-full flex items-center justify-center shrink-0">
                <Video className="w-6 h-6 text-white" />
              </div>
              <span className="font-medium">TikTok</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
