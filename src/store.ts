import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

export type Status = 'Waiting' | 'In Progress' | 'Done' | 'Cancelled' | 'No Show';

export interface Service {
  id: string;
  name: { en: string; ar: string; fr: string };
  durationMinutes: number;
  price: number;
}

export interface Barber {
  id: string;
  name: string;
  isAvailable: boolean;
}

export interface Client {
  id: string;
  phone: string;
  name: string;
  visits: number;
  tags: string[];
  reputation: number;
}

export interface MessageTemplate {
  id: string;
  text: string;
}

export interface GalleryLabel {
  id: string;
  name: { en: string; ar: string; fr: string };
}

export interface GalleryImage {
  id: string;
  labelId: string;
  url: string;
}

export interface Reservation {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  barberId: string;
  services: Service[];
  totalDuration: number;
  status: Status;
  createdAt: number;
  estimatedStartTime: number;
  estimatedEndTime: number;
}

interface AppState {
  socket: Socket | null;
  services: Service[];
  barbers: Barber[];
  reservations: Reservation[];
  clients: Client[];
  messageTemplates: MessageTemplate[];
  galleryLabels: GalleryLabel[];
  galleryImages: GalleryImage[];
  isBookingEnabled: boolean;
  isConnected: boolean;
  initSocket: () => void;
  createReservation: (data: { name: string, phone: string, serviceIds: string[], barberId?: string }) => void;
  updateStatus: (id: string, status: Status) => void;
  reassignBarber: (id: string, barberId: string) => void;
  reorderQueue: (barberId: string, orderedIds: string[]) => void;
  updateClient: (oldPhone: string, newPhone: string, name: string, reputation: number, tags: string[]) => void;
  addClient: (data: { phone: string, name: string, reputation: number, tags: string[] }) => void;
  deleteClient: (phone: string) => void;
  addService: (service: Service) => void;
  updateService: (service: Service) => void;
  deleteService: (id: string) => void;
  addBarber: (name: string) => void;
  deleteBarber: (id: string) => void;
  addTemplate: (text: string) => void;
  updateTemplate: (template: MessageTemplate) => void;
  deleteTemplate: (id: string) => void;
  addGalleryLabel: (label: GalleryLabel) => void;
  updateGalleryLabel: (label: GalleryLabel) => void;
  deleteGalleryLabel: (id: string) => void;
  addGalleryImage: (image: GalleryImage) => void;
  deleteGalleryImage: (id: string) => void;
  toggleBooking: (enabled: boolean) => void;
}

export const useStore = create<AppState>((set, get) => ({
  socket: null,
  services: [],
  barbers: [],
  reservations: [],
  clients: [],
  messageTemplates: [],
  galleryLabels: [],
  galleryImages: [],
  isBookingEnabled: true,
  isConnected: false,

  initSocket: () => {
    if (get().socket) return;

    const socket = io();

    socket.on('connect', () => {
      set({ isConnected: true });
    });

    socket.on('disconnect', () => {
      set({ isConnected: false });
    });

    socket.on('initial-data', (data: { services: Service[], barbers: Barber[], reservations: Reservation[], clients: Client[], messageTemplates: MessageTemplate[], galleryLabels: GalleryLabel[], galleryImages: GalleryImage[], isBookingEnabled?: boolean }) => {
      set({
        services: data.services,
        barbers: data.barbers,
        reservations: data.reservations,
        clients: data.clients || [],
        messageTemplates: data.messageTemplates || [],
        galleryLabels: data.galleryLabels || [],
        galleryImages: data.galleryImages || [],
        isBookingEnabled: data.isBookingEnabled ?? true,
      });
    });

    socket.on('queue-updated', (reservations: Reservation[]) => {
      set({ reservations });
    });

    socket.on('clients-updated', (clients: Client[]) => {
      set({ clients });
    });

    socket.on('services-updated', (services: Service[]) => {
      set({ services });
    });

    socket.on('templates-updated', (messageTemplates: MessageTemplate[]) => {
      set({ messageTemplates });
    });

    socket.on('gallery-labels-updated', (galleryLabels: GalleryLabel[]) => {
      set({ galleryLabels });
    });

    socket.on('gallery-images-updated', (galleryImages: GalleryImage[]) => {
      set({ galleryImages });
    });

    socket.on('booking-status-updated', (isBookingEnabled: boolean) => {
      set({ isBookingEnabled });
    });

    set({ socket });
  },

  createReservation: (data) => {
    get().socket?.emit('create-reservation', data);
  },

  updateStatus: (id, status) => {
    get().socket?.emit('update-status', { id, status });
  },

  reassignBarber: (id, barberId) => {
    get().socket?.emit('reassign-barber', { id, barberId });
  },
  
  reorderQueue: (barberId, orderedIds) => {
    get().socket?.emit('reorder-queue', { barberId, orderedIds });
  },

  updateClient: (oldPhone, newPhone, name, reputation, tags) => {
    get().socket?.emit('update-client', { oldPhone, newPhone, name, reputation, tags });
  },

  addClient: (data) => {
    get().socket?.emit('add-client', data);
  },

  deleteClient: (phone) => {
    get().socket?.emit('delete-client', phone);
  },

  addService: (service) => {
    get().socket?.emit('add-service', service);
  },

  updateService: (service) => {
    get().socket?.emit('update-service', service);
  },

  deleteService: (id) => {
    get().socket?.emit('delete-service', id);
  },

  addBarber: (name) => {
    get().socket?.emit('add-barber', name);
  },

  deleteBarber: (id) => {
    get().socket?.emit('delete-barber', id);
  },

  addTemplate: (text) => {
    get().socket?.emit('add-template', text);
  },

  updateTemplate: (template) => {
    get().socket?.emit('update-template', template);
  },

  deleteTemplate: (id) => {
    get().socket?.emit('delete-template', id);
  },

  addGalleryLabel: (label) => {
    get().socket?.emit('add-gallery-label', label);
  },

  updateGalleryLabel: (label) => {
    get().socket?.emit('update-gallery-label', label);
  },

  deleteGalleryLabel: (id) => {
    get().socket?.emit('delete-gallery-label', id);
  },

  addGalleryImage: (image) => {
    get().socket?.emit('add-gallery-image', image);
  },

  deleteGalleryImage: (id) => {
    get().socket?.emit('delete-gallery-image', id);
  },

  toggleBooking: (enabled) => {
    get().socket?.emit('toggle-booking', enabled);
  }
}));
