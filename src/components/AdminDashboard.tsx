import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore, Status, Service, Client } from '../store';
import { Check, X, Play, UserMinus, Edit2, Trash2, Plus, Clock, Star, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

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
  return <span className="font-mono text-[#D4AF37]">{m}:{s.toString().padStart(2, '0')}</span>;
}

export function AdminDashboard() {
  const { t } = useTranslation();
  const { 
    barbers, reservations, clients, services, messageTemplates, galleryLabels, galleryImages, isBookingEnabled,
    updateStatus, reassignBarber, reorderQueue, updateClient, addClient, deleteClient, 
    addService, updateService, deleteService, addBarber, deleteBarber, 
    addTemplate, updateTemplate, deleteTemplate,
    addGalleryLabel, updateGalleryLabel, deleteGalleryLabel, addGalleryImage, deleteGalleryImage, toggleBooking
  } = useStore();
  const [activeTab, setActiveTab] = useState<'queue' | 'clients' | 'services' | 'barbers' | 'templates' | 'gallery'>('queue');

  const activeReservations = reservations.filter(r => r.status === 'Waiting' || r.status === 'In Progress');

  // Client Edit State
  const [editingClient, setEditingClient] = useState<string | null>(null);
  const [clientForm, setClientForm] = useState<{ phone: string, name: string, reputation: number, tags: string[] }>({ phone: '', name: '', reputation: 5, tags: [] });
  const [isAddingClient, setIsAddingClient] = useState(false);

  const handleSaveClient = () => {
    if (isAddingClient) {
      addClient(clientForm);
      setIsAddingClient(false);
    } else if (editingClient) {
      const client = clients.find(c => c.id === editingClient);
      if (client) {
        updateClient(client.phone, clientForm.phone, clientForm.name, clientForm.reputation, clientForm.tags);
      }
    }
    setEditingClient(null);
  };

  // Service Edit State
  const [editingService, setEditingService] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState<Service | null>(null);
  const [isAddingService, setIsAddingService] = useState(false);

  // Barber Edit State
  const [isAddingBarber, setIsAddingBarber] = useState(false);
  const [newBarberName, setNewBarberName] = useState('');

  // Template Edit State
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
  const [templateForm, setTemplateForm] = useState<{ id: string, text: string }>({ id: '', text: '' });
  const [isAddingTemplate, setIsAddingTemplate] = useState(false);

  // Gallery Edit State
  const [editingGalleryLabel, setEditingGalleryLabel] = useState<string | null>(null);
  const [galleryLabelForm, setGalleryLabelForm] = useState<{ id: string, name: { en: string, ar: string, fr: string } }>({ id: '', name: { en: '', ar: '', fr: '' } });
  const [isAddingGalleryLabel, setIsAddingGalleryLabel] = useState(false);
  
  const [isAddingGalleryImage, setIsAddingGalleryImage] = useState<string | null>(null); // labelId
  const [newImageUrl, setNewImageUrl] = useState('');

  // WhatsApp Message State for Queue
  const [selectedTemplate, setSelectedTemplate] = useState<Record<string, string>>({});

  const handleSaveTemplate = () => {
    if (isAddingTemplate) {
      addTemplate(templateForm.text);
      setIsAddingTemplate(false);
    } else if (editingTemplate) {
      updateTemplate(templateForm);
    }
    setEditingTemplate(null);
  };

  const handleSaveGalleryLabel = () => {
    if (isAddingGalleryLabel) {
      addGalleryLabel({ ...galleryLabelForm, id: uuidv4() });
      setIsAddingGalleryLabel(false);
    } else if (editingGalleryLabel) {
      updateGalleryLabel(galleryLabelForm);
    }
    setEditingGalleryLabel(null);
  };

  const handleAddGalleryImage = (labelId: string) => {
    if (newImageUrl) {
      addGalleryImage({ id: uuidv4(), labelId, url: newImageUrl });
      setNewImageUrl('');
      setIsAddingGalleryImage(null);
    }
  };

  const handleSaveService = () => {
    if (serviceForm) {
      if (isAddingService) {
        addService({ ...serviceForm, id: uuidv4() });
        setIsAddingService(false);
      } else {
        updateService(serviceForm);
      }
      setEditingService(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-semibold text-white">{t('Admin Dashboard')}</h2>
          <button
            onClick={() => toggleBooking(!isBookingEnabled)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
              isBookingEnabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${isBookingEnabled ? 'bg-green-400' : 'bg-red-400'}`} />
            {isBookingEnabled ? t('Booking Enabled') : t('Booking Disabled')}
          </button>
        </div>
        <div className="flex bg-[#181818] rounded-lg p-1 border border-white/5">
          <button 
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'queue' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'}`}
          >
            {t('Queue')}
          </button>
          <button 
            onClick={() => setActiveTab('clients')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'clients' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'}`}
          >
            {t('Clients')}
          </button>
          <button 
            onClick={() => setActiveTab('services')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'services' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'}`}
          >
            {t('Services')}
          </button>
          <button 
            onClick={() => setActiveTab('barbers')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'barbers' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'}`}
          >
            {t('Barbers')}
          </button>
          <button 
            onClick={() => setActiveTab('templates')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'templates' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'}`}
          >
            {t('Templates')}
          </button>
          <button 
            onClick={() => setActiveTab('gallery')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'gallery' ? 'bg-[#D4AF37] text-black' : 'text-[#BFBFBF] hover:text-white'}`}
          >
            {t('Gallery')}
          </button>
        </div>
      </div>
      
      {activeTab === 'queue' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {barbers.map(barber => {
            const queue = activeReservations
              .filter(r => r.barberId === barber.id)
              .sort((a, b) => a.createdAt - b.createdAt);

            return (
              <div key={barber.id} className="bg-[#181818] rounded-2xl p-6 border border-white/5">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-[#D4AF37]">{barber.name}</h3>
                  <span className="bg-[#0F0F0F] text-white px-3 py-1 rounded-full text-sm">
                    {queue.length} in queue
                  </span>
                </div>

                <div className="space-y-4">
                  {queue.map((res, index) => (
                    <div key={res.id} className={`p-4 rounded-xl border ${res.status === 'In Progress' ? 'bg-[#D4AF37]/10 border-[#D4AF37]/50' : 'bg-[#0F0F0F] border-white/10'}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-white font-medium">{res.clientName}</p>
                          <p className="text-sm text-[#BFBFBF]">{res.clientPhone}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-md ${res.status === 'In Progress' ? 'bg-[#D4AF37] text-black' : 'bg-white/10 text-white'}`}>
                          {res.status}
                        </span>
                      </div>
                      
                      <div className="text-xs text-[#BFBFBF] mb-4 space-y-1">
                        <p>Services: {res.services.map(s => s.name.en).join(', ')}</p>
                        <p>Duration: {res.totalDuration} mins</p>
                        {res.status === 'Waiting' && (
                          <p className="flex items-center gap-1 text-sm mt-2">
                            <Clock className="w-4 h-4 text-[#D4AF37]" />
                            {t('Est. Start')}: <Countdown endTime={res.estimatedStartTime} />
                          </p>
                        )}
                        {res.status === 'In Progress' && (
                          <p className="flex items-center gap-1 text-sm mt-2">
                            <Clock className="w-4 h-4 text-[#D4AF37]" />
                            {t('Time Remaining')}: <Countdown endTime={res.estimatedEndTime} />
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-2 w-full mb-2">
                          <select
                            className="bg-[#181818] border border-white/20 text-white text-sm rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#D4AF37] flex-1 min-w-0"
                            value={selectedTemplate[res.id] || ''}
                            onChange={(e) => setSelectedTemplate({ ...selectedTemplate, [res.id]: e.target.value })}
                          >
                            <option value="" disabled>{t('Select Message...')}</option>
                            {messageTemplates.map(t => (
                              <option key={t.id} value={t.text} className="truncate">{t.text}</option>
                            ))}
                          </select>
                          <a 
                            href={`https://wa.me/${res.clientPhone.replace(/\D/g, '')}?text=${encodeURIComponent(selectedTemplate[res.id] || '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 flex items-center justify-center bg-green-500/20 text-green-400 hover:bg-green-500/30 p-2 rounded-lg transition-colors"
                            title="Send WhatsApp Message"
                          >
                            <MessageCircle className="w-5 h-5" />
                          </a>
                        </div>
                        {res.status === 'Waiting' && (
                          <>
                            <button 
                              onClick={() => updateStatus(res.id, 'In Progress')}
                              className="flex items-center gap-1 bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 px-3 py-1.5 rounded-lg text-sm transition-colors"
                            >
                              <Play className="w-4 h-4" /> Start
                            </button>
                            {index > 0 && queue[index - 1].status === 'Waiting' && (
                              <button 
                                onClick={() => {
                                  const newOrder = [...queue.map(q => q.id)];
                                  [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
                                  reorderQueue(barber.id, newOrder);
                                }}
                                className="flex items-center gap-1 bg-white/5 text-white hover:bg-white/10 px-2 py-1.5 rounded-lg text-sm transition-colors"
                              >
                                ↑
                              </button>
                            )}
                            {index < queue.length - 1 && queue[index + 1].status === 'Waiting' && (
                              <button 
                                onClick={() => {
                                  const newOrder = [...queue.map(q => q.id)];
                                  [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                                  reorderQueue(barber.id, newOrder);
                                }}
                                className="flex items-center gap-1 bg-white/5 text-white hover:bg-white/10 px-2 py-1.5 rounded-lg text-sm transition-colors"
                              >
                                ↓
                              </button>
                            )}
                          </>
                        )}
                        {res.status === 'In Progress' && (
                          <button 
                            onClick={() => updateStatus(res.id, 'Done')}
                            className="flex items-center gap-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 px-3 py-1.5 rounded-lg text-sm transition-colors"
                          >
                            <Check className="w-4 h-4" /> Done
                          </button>
                        )}
                        <button 
                          onClick={() => updateStatus(res.id, 'Cancelled')}
                          className="flex items-center gap-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1.5 rounded-lg text-sm transition-colors"
                        >
                          <X className="w-4 h-4" /> Cancel
                        </button>
                        <button 
                          onClick={() => updateStatus(res.id, 'No Show')}
                          className="flex items-center gap-1 bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 px-3 py-1.5 rounded-lg text-sm transition-colors"
                        >
                          <UserMinus className="w-4 h-4" /> No Show
                        </button>
                        
                        <select 
                          className="bg-[#181818] border border-white/20 text-white text-sm rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#D4AF37]"
                          value=""
                          onChange={(e) => {
                            if (e.target.value) reassignBarber(res.id, e.target.value);
                          }}
                        >
                          <option value="" disabled>Reassign...</option>
                          {barbers.filter(b => b.id !== barber.id).map(b => (
                            <option key={b.id} value={b.id}>{b.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                  {queue.length === 0 && (
                    <p className="text-center text-[#BFBFBF] py-4">Empty queue</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'clients' && (
        <div className="bg-[#181818] rounded-2xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white">{t('Clients')}</h3>
            <button 
              onClick={() => { 
                setIsAddingClient(true); 
                setEditingClient('new'); 
                setClientForm({ phone: '', name: '', reputation: 5, tags: [] }); 
              }} 
              className="flex items-center gap-2 bg-[#D4AF37] text-black px-4 py-2 rounded-lg font-medium hover:bg-[#E6C65C] transition-colors"
            >
              <Plus className="w-4 h-4" /> {t('Add Client')}
            </button>
          </div>
          <div className="space-y-4">
            {isAddingClient && editingClient === 'new' && (
              <div className="bg-[#0F0F0F] p-4 rounded-xl border border-[#D4AF37]/50">
                <div className="flex flex-wrap gap-4 items-center mb-4">
                  <input 
                    value={clientForm.name} 
                    onChange={e => setClientForm({...clientForm, name: e.target.value})} 
                    className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                    placeholder="Name"
                  />
                  <input 
                    value={clientForm.phone} 
                    onChange={e => setClientForm({...clientForm, phone: e.target.value})} 
                    className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                    placeholder="Phone"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#BFBFBF]">Reputation:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setClientForm({...clientForm, reputation: star})}
                          className="focus:outline-none"
                        >
                          <Star className={`w-5 h-5 ${star <= clientForm.reputation ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-white/20 hover:text-white/40'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-[#BFBFBF] cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={clientForm.tags.includes('frequent cancel')}
                      onChange={(e) => {
                        const newTags = e.target.checked 
                          ? [...clientForm.tags, 'frequent cancel'] 
                          : clientForm.tags.filter(t => t !== 'frequent cancel');
                        setClientForm({...clientForm, tags: newTags});
                      }}
                      className="accent-[#D4AF37] w-4 h-4"
                    />
                    Repetitive No-Show
                  </label>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleSaveClient} 
                    className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Save')}
                  </button>
                  <button 
                    onClick={() => { setIsAddingClient(false); setEditingClient(null); }} 
                    className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Cancel')}
                  </button>
                </div>
              </div>
            )}

            {clients.map(client => (
              <div key={client.id} className="bg-[#0F0F0F] p-4 rounded-xl border border-white/5">
                {editingClient === client.id && !isAddingClient ? (
                  <div className="flex flex-wrap gap-4 items-center">
                    <input 
                      value={clientForm.name} 
                      onChange={e => setClientForm({...clientForm, name: e.target.value})} 
                      className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                      placeholder="Name"
                    />
                    <input 
                      value={clientForm.phone} 
                      onChange={e => setClientForm({...clientForm, phone: e.target.value})} 
                      className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                      placeholder="Phone"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[#BFBFBF]">Reputation:</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setClientForm({...clientForm, reputation: star})}
                            className="focus:outline-none"
                          >
                            <Star className={`w-5 h-5 ${star <= clientForm.reputation ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-white/20 hover:text-white/40'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-sm text-[#BFBFBF] cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={clientForm.tags.includes('frequent cancel')}
                        onChange={(e) => {
                          const newTags = e.target.checked 
                            ? [...clientForm.tags, 'frequent cancel'] 
                            : clientForm.tags.filter(t => t !== 'frequent cancel');
                          setClientForm({...clientForm, tags: newTags});
                        }}
                        className="accent-[#D4AF37] w-4 h-4"
                      />
                      Repetitive No-Show
                    </label>
                    <button 
                      onClick={handleSaveClient} 
                      className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                      {t('Save')}
                    </button>
                    <button 
                      onClick={() => setEditingClient(null)} 
                      className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
                    >
                      {t('Cancel')}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <p className="text-white font-medium text-lg">{client.name}</p>
                      <p className="text-sm text-[#BFBFBF]">{client.phone}</p>
                      <div className="flex gap-2 mt-2">
                        <span className="text-xs bg-white/5 px-2 py-1 rounded text-[#BFBFBF]">Visits: {client.visits}</span>
                        {client.tags.map(tag => (
                          <span key={tag} className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <a 
                        href={`https://wa.me/${client.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-green-400 hover:text-green-300 bg-green-500/10 hover:bg-green-500/20 rounded-lg transition-colors"
                        title="WhatsApp Client"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <div className="flex items-center text-[#D4AF37]">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < client.reputation ? 'fill-current' : 'text-white/20'}`} />
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => { 
                            setEditingClient(client.id); 
                            setIsAddingClient(false);
                            setClientForm({ phone: client.phone, name: client.name, reputation: client.reputation || 5, tags: client.tags || [] }); 
                          }} 
                          className="p-2 text-[#BFBFBF] hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteClient(client.phone)} 
                          className="p-2 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {clients.length === 0 && (
              <p className="text-center text-[#BFBFBF] py-4">No clients yet</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="bg-[#181818] rounded-2xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white">{t('Services')}</h3>
            <button 
              onClick={() => { 
                setIsAddingService(true); 
                setEditingService('new'); 
                setServiceForm({ id: '', name: { en: '', ar: '', fr: '' }, durationMinutes: 30, price: 0 }); 
              }} 
              className="flex items-center gap-2 bg-[#D4AF37] text-black px-4 py-2 rounded-lg font-medium hover:bg-[#E6C65C] transition-colors"
            >
              <Plus className="w-4 h-4" /> {t('Add Service')}
            </button>
          </div>

          <div className="space-y-4">
            {isAddingService && editingService === 'new' && serviceForm && (
              <div className="bg-[#0F0F0F] p-4 rounded-xl border border-[#D4AF37]/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                  <input value={serviceForm.name.en} onChange={e => setServiceForm({...serviceForm, name: {...serviceForm.name, en: e.target.value}})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" placeholder={t('Name (EN)')} />
                  <input value={serviceForm.name.ar} onChange={e => setServiceForm({...serviceForm, name: {...serviceForm.name, ar: e.target.value}})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" placeholder={t('Name (AR)')} />
                  <input value={serviceForm.name.fr} onChange={e => setServiceForm({...serviceForm, name: {...serviceForm.name, fr: e.target.value}})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" placeholder={t('Name (FR)')} />
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#BFBFBF]">{t('Duration (mins)')}:</span>
                    <input type="number" value={serviceForm.durationMinutes} onChange={e => setServiceForm({...serviceForm, durationMinutes: Number(e.target.value)})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none w-full" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#BFBFBF]">{t('Price')}:</span>
                    <input type="number" value={serviceForm.price} onChange={e => setServiceForm({...serviceForm, price: Number(e.target.value)})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none w-full" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSaveService} className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors">{t('Save')}</button>
                  <button onClick={() => { setIsAddingService(false); setEditingService(null); }} className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors">{t('Cancel')}</button>
                </div>
              </div>
            )}

            {services.map(service => (
              <div key={service.id} className="bg-[#0F0F0F] p-4 rounded-xl border border-white/5">
                {editingService === service.id && serviceForm ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <input value={serviceForm.name.en} onChange={e => setServiceForm({...serviceForm, name: {...serviceForm.name, en: e.target.value}})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" placeholder={t('Name (EN)')} />
                      <input value={serviceForm.name.ar} onChange={e => setServiceForm({...serviceForm, name: {...serviceForm.name, ar: e.target.value}})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" placeholder={t('Name (AR)')} />
                      <input value={serviceForm.name.fr} onChange={e => setServiceForm({...serviceForm, name: {...serviceForm.name, fr: e.target.value}})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" placeholder={t('Name (FR)')} />
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-[#BFBFBF]">{t('Duration (mins)')}:</span>
                        <input type="number" value={serviceForm.durationMinutes} onChange={e => setServiceForm({...serviceForm, durationMinutes: Number(e.target.value)})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none w-full" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-[#BFBFBF]">{t('Price')}:</span>
                        <input type="number" value={serviceForm.price} onChange={e => setServiceForm({...serviceForm, price: Number(e.target.value)})} className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none w-full" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleSaveService} className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors">{t('Save')}</button>
                      <button onClick={() => setEditingService(null)} className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors">{t('Cancel')}</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <p className="text-white font-medium text-lg">{service.name.en}</p>
                      <div className="flex gap-4 mt-1 text-sm text-[#BFBFBF]">
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {service.durationMinutes} {t('mins')}</span>
                        <span>{service.price} DH</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => { 
                          setEditingService(service.id); 
                          setServiceForm(service); 
                        }} 
                        className="p-2 text-[#BFBFBF] hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteService(service.id)} 
                        className="p-2 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'barbers' && (
        <div className="bg-[#181818] rounded-2xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white">{t('Barbers')}</h3>
            <button 
              onClick={() => { 
                setIsAddingBarber(true); 
                setNewBarberName(''); 
              }} 
              className="flex items-center gap-2 bg-[#D4AF37] text-black px-4 py-2 rounded-lg font-medium hover:bg-[#E6C65C] transition-colors"
            >
              <Plus className="w-4 h-4" /> {t('Add Barber')}
            </button>
          </div>

          <div className="space-y-4">
            {isAddingBarber && (
              <div className="bg-[#0F0F0F] p-4 rounded-xl border border-[#D4AF37]/50">
                <div className="flex flex-wrap gap-4 items-center mb-4">
                  <input 
                    value={newBarberName} 
                    onChange={e => setNewBarberName(e.target.value)} 
                    className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                    placeholder={t('Barber Name')} 
                  />
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      if (newBarberName.trim()) {
                        addBarber(newBarberName.trim());
                        setIsAddingBarber(false);
                        setNewBarberName('');
                      }
                    }} 
                    className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Save')}
                  </button>
                  <button 
                    onClick={() => { setIsAddingBarber(false); setNewBarberName(''); }} 
                    className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Cancel')}
                  </button>
                </div>
              </div>
            )}

            {barbers.map(barber => (
              <div key={barber.id} className="bg-[#0F0F0F] p-4 rounded-xl border border-white/5 flex justify-between items-center">
                <p className="text-white font-medium text-lg">{barber.name}</p>
                <button 
                  onClick={() => deleteBarber(barber.id)} 
                  className="p-2 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {barbers.length === 0 && (
              <p className="text-center text-[#BFBFBF] py-4">No barbers yet</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="bg-[#181818] rounded-2xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white">{t('Message Templates')}</h3>
            <button 
              onClick={() => { 
                setIsAddingTemplate(true); 
                setEditingTemplate('new'); 
                setTemplateForm({ id: '', text: '' }); 
              }} 
              className="flex items-center gap-2 bg-[#D4AF37] text-black px-4 py-2 rounded-lg font-medium hover:bg-[#E6C65C] transition-colors"
            >
              <Plus className="w-4 h-4" /> {t('Add Template')}
            </button>
          </div>

          <div className="space-y-4">
            {isAddingTemplate && editingTemplate === 'new' && (
              <div className="bg-[#0F0F0F] p-4 rounded-xl border border-[#D4AF37]/50">
                <div className="flex flex-wrap gap-4 items-center mb-4">
                  <input 
                    value={templateForm.text} 
                    onChange={e => setTemplateForm({...templateForm, text: e.target.value})} 
                    className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none w-full" 
                    placeholder={t('Message Text')} 
                  />
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleSaveTemplate} 
                    className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Save')}
                  </button>
                  <button 
                    onClick={() => { setIsAddingTemplate(false); setEditingTemplate(null); }} 
                    className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Cancel')}
                  </button>
                </div>
              </div>
            )}

            {messageTemplates.map(template => (
              <div key={template.id} className="bg-[#0F0F0F] p-4 rounded-xl border border-white/5">
                {editingTemplate === template.id && !isAddingTemplate ? (
                  <div className="flex flex-col gap-4">
                    <input 
                      value={templateForm.text} 
                      onChange={e => setTemplateForm({...templateForm, text: e.target.value})} 
                      className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none w-full" 
                      placeholder={t('Message Text')} 
                    />
                    <div className="flex gap-2">
                      <button 
                        onClick={handleSaveTemplate} 
                        className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors"
                      >
                        {t('Save')}
                      </button>
                      <button 
                        onClick={() => setEditingTemplate(null)} 
                        className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
                      >
                        {t('Cancel')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center gap-4">
                    <p className="text-white text-sm flex-1">{template.text}</p>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => { 
                          setEditingTemplate(template.id); 
                          setIsAddingTemplate(false);
                          setTemplateForm(template); 
                        }} 
                        className="p-2 text-[#BFBFBF] hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteTemplate(template.id)} 
                        className="p-2 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {messageTemplates.length === 0 && (
              <p className="text-center text-[#BFBFBF] py-4">No templates yet</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'gallery' && (
        <div className="bg-[#181818] rounded-2xl p-6 border border-white/5">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-white">{t('Gallery Management')}</h3>
            <button 
              onClick={() => { 
                setIsAddingGalleryLabel(true); 
                setEditingGalleryLabel('new'); 
                setGalleryLabelForm({ id: '', name: { en: '', ar: '', fr: '' } }); 
              }} 
              className="bg-[#D4AF37] text-black hover:bg-[#E6C65C] px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {t('Add Label')}
            </button>
          </div>

          <div className="space-y-8">
            {isAddingGalleryLabel && editingGalleryLabel === 'new' && (
              <div className="bg-[#0F0F0F] p-4 rounded-xl border border-[#D4AF37]/50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <input 
                    value={galleryLabelForm.name.en} 
                    onChange={e => setGalleryLabelForm({...galleryLabelForm, name: {...galleryLabelForm.name, en: e.target.value}})} 
                    className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                    placeholder="Name (EN)" 
                  />
                  <input 
                    value={galleryLabelForm.name.ar} 
                    onChange={e => setGalleryLabelForm({...galleryLabelForm, name: {...galleryLabelForm.name, ar: e.target.value}})} 
                    className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                    placeholder="Name (AR)" 
                  />
                  <input 
                    value={galleryLabelForm.name.fr} 
                    onChange={e => setGalleryLabelForm({...galleryLabelForm, name: {...galleryLabelForm.name, fr: e.target.value}})} 
                    className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                    placeholder="Name (FR)" 
                  />
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleSaveGalleryLabel} 
                    className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Save')}
                  </button>
                  <button 
                    onClick={() => { setIsAddingGalleryLabel(false); setEditingGalleryLabel(null); }} 
                    className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    {t('Cancel')}
                  </button>
                </div>
              </div>
            )}

            {galleryLabels.map(label => (
              <div key={label.id} className="bg-[#0F0F0F] p-6 rounded-xl border border-white/5 space-y-6">
                {editingGalleryLabel === label.id && !isAddingGalleryLabel ? (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <input 
                        value={galleryLabelForm.name.en} 
                        onChange={e => setGalleryLabelForm({...galleryLabelForm, name: {...galleryLabelForm.name, en: e.target.value}})} 
                        className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                        placeholder="Name (EN)" 
                      />
                      <input 
                        value={galleryLabelForm.name.ar} 
                        onChange={e => setGalleryLabelForm({...galleryLabelForm, name: {...galleryLabelForm.name, ar: e.target.value}})} 
                        className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                        placeholder="Name (AR)" 
                      />
                      <input 
                        value={galleryLabelForm.name.fr} 
                        onChange={e => setGalleryLabelForm({...galleryLabelForm, name: {...galleryLabelForm.name, fr: e.target.value}})} 
                        className="bg-[#181818] text-white px-3 py-2 rounded-lg border border-white/10 focus:border-[#D4AF37] outline-none" 
                        placeholder="Name (FR)" 
                      />
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={handleSaveGalleryLabel} 
                        className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-4 py-2 rounded-lg text-sm transition-colors"
                      >
                        {t('Save')}
                      </button>
                      <button 
                        onClick={() => setEditingGalleryLabel(null)} 
                        className="bg-white/5 text-white hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
                      >
                        {t('Cancel')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center gap-4 border-b border-white/5 pb-4">
                    <h4 className="text-lg font-semibold text-[#D4AF37]">{label.name.en}</h4>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => { 
                          setEditingGalleryLabel(label.id); 
                          setIsAddingGalleryLabel(false);
                          setGalleryLabelForm(label); 
                        }} 
                        className="p-2 text-[#BFBFBF] hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteGalleryLabel(label.id)} 
                        className="p-2 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h5 className="text-sm font-medium text-[#BFBFBF]">{t('Images')}</h5>
                    <button 
                      onClick={() => setIsAddingGalleryImage(label.id)}
                      className="text-xs bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-md transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      {t('Add Image')}
                    </button>
                  </div>

                  {isAddingGalleryImage === label.id && (
                    <div className="flex gap-2 items-center bg-[#181818] p-3 rounded-lg border border-white/5">
                      <input 
                        value={newImageUrl}
                        onChange={e => setNewImageUrl(e.target.value)}
                        placeholder="Image URL (e.g., https://example.com/image.jpg)"
                        className="flex-1 bg-[#0F0F0F] text-white px-3 py-2 rounded-md border border-white/10 focus:border-[#D4AF37] outline-none text-sm"
                      />
                      <button 
                        onClick={() => handleAddGalleryImage(label.id)}
                        disabled={!newImageUrl}
                        className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-3 py-2 rounded-md text-sm transition-colors disabled:opacity-50"
                      >
                        {t('Save')}
                      </button>
                      <button 
                        onClick={() => { setIsAddingGalleryImage(null); setNewImageUrl(''); }}
                        className="bg-white/5 text-white hover:bg-white/10 px-3 py-2 rounded-md text-sm transition-colors"
                      >
                        {t('Cancel')}
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {galleryImages.filter(img => img.labelId === label.id).map(img => (
                      <div key={img.id} className="relative group aspect-square rounded-lg overflow-hidden bg-[#181818] border border-white/5">
                        <img src={img.url} alt="Gallery" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            onClick={() => deleteGalleryImage(img.id)}
                            className="bg-red-500/80 hover:bg-red-500 text-white p-2 rounded-full transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {galleryImages.filter(img => img.labelId === label.id).length === 0 && (
                      <div className="col-span-full text-center text-sm text-[#BFBFBF] py-4">
                        {t('No images for this label')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {galleryLabels.length === 0 && (
              <p className="text-center text-[#BFBFBF] py-4">{t('No labels yet')}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
