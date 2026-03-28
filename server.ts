import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

const PORT = Number(process.env.PORT || 3000);

app.use(express.json());

// --- Data Models ---
type Status = 'Waiting' | 'In Progress' | 'Done' | 'Cancelled' | 'No Show';

interface Service {
  id: string;
  name: { en: string; ar: string; fr: string };
  durationMinutes: number;
  price: number;
}

interface Barber {
  id: string;
  name: string;
  isAvailable: boolean;
}

interface Client {
  id: string;
  phone: string;
  name: string;
  visits: number;
  tags: string[]; // 'late', 'loyal', 'frequent cancel'
  reputation: number; // 1 to 5 stars
}

interface Reservation {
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

interface MessageTemplate {
  id: string;
  text: string;
}

interface GalleryLabel {
  id: string;
  name: { en: string; ar: string; fr: string };
}

interface GalleryImage {
  id: string;
  labelId: string;
  url: string;
}

// --- In-Memory Store ---
let messageTemplates: MessageTemplate[] = [
  { id: 't1', text: 'Your turn is approaching, please be here in 10 minutes.' },
  { id: 't2', text: 'We are ready for you! Please come inside.' },
];

const services: Service[] = [
  { id: 's1', name: { en: 'Haircut', ar: 'حلاقة شعر', fr: 'Coupe de cheveux' }, durationMinutes: 30, price: 50 },
  { id: 's2', name: { en: 'Beard Trim', ar: 'تشذيب اللحية', fr: 'Taille de barbe' }, durationMinutes: 15, price: 30 },
  { id: 's3', name: { en: 'Haircut & Beard', ar: 'حلاقة شعر ولحية', fr: 'Coupe & Barbe' }, durationMinutes: 45, price: 70 },
  { id: 's4', name: { en: 'Hot Towel Shave', ar: 'حلاقة بالمنشفة الساخنة', fr: 'Rasage serviette chaude' }, durationMinutes: 30, price: 50 },
];

let barbers: Barber[] = [
  { id: 'b1', name: 'Hassan', isAvailable: true },
  { id: 'b2', name: 'Toufiq', isAvailable: true },
];

const clients: Record<string, Client> = {}; // phone -> Client
let reservations: Reservation[] = [];

let galleryLabels: GalleryLabel[] = [
  { id: 'gl1', name: { en: 'HAIR DRAWING DESIGN', ar: 'تصميم رسم الشعر', fr: 'DESSIN DE CHEVEUX' } },
  { id: 'gl2', name: { en: 'LOW FADE HAIRCUT', ar: 'قصة شعر منخفضة التدرج', fr: 'COUPE DE CHEVEUX LOW FADE' } },
];

let galleryImages: GalleryImage[] = [];
let isBookingEnabled: boolean = true;

// --- Helper Functions ---
function calculateQueueEstimates() {
  const now = Date.now();
  const barberQueues: Record<string, Reservation[]> = {};
  
  barbers.forEach(b => barberQueues[b.id] = []);
  
  // Sort active reservations by creation time
  const activeReservations = reservations
    .filter(r => r.status === 'Waiting' || r.status === 'In Progress')
    .sort((a, b) => a.createdAt - b.createdAt);

  activeReservations.forEach(res => {
    if (barberQueues[res.barberId]) {
      barberQueues[res.barberId].push(res);
    }
  });

  // Calculate times per barber
  Object.keys(barberQueues).forEach(barberId => {
    let currentTime = now;
    barberQueues[barberId].forEach(res => {
      if (res.status === 'In Progress') {
        currentTime = Math.max(now, res.estimatedEndTime || now + res.totalDuration * 60000);
      } else {
        res.estimatedStartTime = currentTime;
        res.estimatedEndTime = currentTime + res.totalDuration * 60000;
        currentTime = res.estimatedEndTime;
      }
    });
  });
}

function getShortestQueueBarberId(): string {
  const barberLoads = barbers.map(b => {
    const load = reservations
      .filter(r => r.barberId === b.id && (r.status === 'Waiting' || r.status === 'In Progress'))
      .reduce((acc, r) => acc + r.totalDuration, 0);
    return { id: b.id, load };
  });
  
  barberLoads.sort((a, b) => a.load - b.load);
  return barberLoads[0]?.id || barbers[0].id;
}

// --- API Routes ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/initial-data', (req, res) => {
  calculateQueueEstimates();
  res.json({
    services,
    barbers,
    reservations,
    clients: Object.values(clients),
    galleryLabels,
    galleryImages,
    isBookingEnabled
  });
});

// --- Socket.io ---
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.emit('initial-data', {
    services,
    barbers,
    reservations,
    clients: Object.values(clients),
    messageTemplates,
    galleryLabels,
    galleryImages,
    isBookingEnabled
  });

  socket.on('create-reservation', (data: { name: string, phone: string, serviceIds: string[], barberId?: string }) => {
    const { name, phone, serviceIds, barberId } = data;
    
    // Client management: Sync name if phone exists
    let finalName = name;
    if (!clients[phone]) {
      clients[phone] = { id: uuidv4(), phone, name, visits: 0, tags: [], reputation: 5 };
    } else {
      finalName = clients[phone].name; // Override client input with registered name
    }
    clients[phone].visits += 1;
    io.emit('clients-updated', Object.values(clients));

    const selectedServices = serviceIds.map(id => services.find(s => s.id === id)).filter(Boolean) as Service[];
    const totalDuration = selectedServices.reduce((acc, s) => acc + s.durationMinutes, 0);
    
    const assignedBarberId = barberId || getShortestQueueBarberId();

    const newReservation: Reservation = {
      id: uuidv4(),
      clientId: clients[phone].id,
      clientName: finalName,
      clientPhone: phone,
      barberId: assignedBarberId,
      services: selectedServices,
      totalDuration,
      status: 'Waiting',
      createdAt: Date.now(),
      estimatedStartTime: 0,
      estimatedEndTime: 0,
    };

    reservations.push(newReservation);
    calculateQueueEstimates();
    
    io.emit('queue-updated', reservations);
  });

  socket.on('update-status', (data: { id: string, status: Status }) => {
    const res = reservations.find(r => r.id === data.id);
    if (res) {
      res.status = data.status;
      if (data.status === 'In Progress') {
        res.estimatedEndTime = Date.now() + res.totalDuration * 60000;
      }
      
      // Update client tags if needed
      if (data.status === 'No Show') {
        const client = Object.values(clients).find(c => c.id === res.clientId);
        if (client && !client.tags.includes('frequent cancel')) {
           // Simple logic: if they no-show, add tag
           client.tags.push('frequent cancel');
           client.reputation = Math.max(1, client.reputation - 1);
           io.emit('clients-updated', Object.values(clients));
        }
      }
      
      calculateQueueEstimates();
      io.emit('queue-updated', reservations);
    }
  });

  socket.on('reassign-barber', (data: { id: string, barberId: string }) => {
    const res = reservations.find(r => r.id === data.id);
    if (res) {
      res.barberId = data.barberId;
      calculateQueueEstimates();
      io.emit('queue-updated', reservations);
    }
  });

  socket.on('reorder-queue', (data: { barberId: string, orderedIds: string[] }) => {
     // This is a bit complex, we need to adjust createdAt times to force the order
     const barberRes = reservations.filter(r => r.barberId === data.barberId && r.status === 'Waiting');
     
     // Create a map of id to reservation
     const resMap = new Map(barberRes.map(r => [r.id, r]));
     
     // Assign new createdAt times based on the orderedIds
     let baseTime = Date.now() - 1000000; // Start in the past to ensure they stay in order
     
     data.orderedIds.forEach(id => {
       const res = resMap.get(id);
       if (res) {
         res.createdAt = baseTime;
         baseTime += 1000; // Increment by 1 second
       }
     });
     
     calculateQueueEstimates();
     io.emit('queue-updated', reservations);
  });

  socket.on('update-client', (data: { oldPhone: string, newPhone: string, name: string, reputation: number, tags: string[] }) => {
    const client = clients[data.oldPhone];
    if (client) {
      client.name = data.name;
      client.reputation = data.reputation;
      client.tags = data.tags;
      if (data.oldPhone !== data.newPhone) {
        client.phone = data.newPhone;
        clients[data.newPhone] = client;
        delete clients[data.oldPhone];
        reservations.forEach(r => {
          if (r.clientPhone === data.oldPhone) {
            r.clientPhone = data.newPhone;
            r.clientName = data.name;
          }
        });
        io.emit('queue-updated', reservations);
      } else {
        reservations.forEach(r => {
          if (r.clientPhone === data.oldPhone) {
            r.clientName = data.name;
          }
        });
        io.emit('queue-updated', reservations);
      }
      io.emit('clients-updated', Object.values(clients));
    }
  });

  socket.on('add-client', (data: { phone: string, name: string, reputation: number, tags: string[] }) => {
    if (!clients[data.phone]) {
      clients[data.phone] = {
        id: uuidv4(),
        phone: data.phone,
        name: data.name,
        visits: 0,
        tags: data.tags,
        reputation: data.reputation
      };
      io.emit('clients-updated', Object.values(clients));
    }
  });

  socket.on('delete-client', (phone: string) => {
    if (clients[phone]) {
      delete clients[phone];
      io.emit('clients-updated', Object.values(clients));
    }
  });

  socket.on('add-service', (service: Service) => {
    services.push(service);
    io.emit('services-updated', services);
  });

  socket.on('update-service', (service: Service) => {
    const index = services.findIndex(s => s.id === service.id);
    if (index !== -1) {
      services[index] = service;
      io.emit('services-updated', services);
    }
  });

  socket.on('delete-service', (id: string) => {
    const index = services.findIndex(s => s.id === id);
    if (index !== -1) {
      services.splice(index, 1);
      io.emit('services-updated', services);
    }
  });

  socket.on('add-barber', (name: string) => {
    const newBarber: Barber = { id: uuidv4(), name, isAvailable: true };
    barbers.push(newBarber);
    io.emit('initial-data', { services, barbers, reservations, clients: Object.values(clients), messageTemplates, galleryLabels, galleryImages });
  });

  socket.on('delete-barber', (id: string) => {
    barbers = barbers.filter(b => b.id !== id);
    // Cancel waiting/in-progress reservations for this barber
    reservations.forEach(r => {
      if (r.barberId === id && (r.status === 'Waiting' || r.status === 'In Progress')) {
        r.status = 'Cancelled';
      }
    });
    calculateQueueEstimates();
    io.emit('initial-data', { services, barbers, reservations, clients: Object.values(clients), messageTemplates, galleryLabels, galleryImages });
  });

  socket.on('add-template', (text: string) => {
    messageTemplates.push({ id: uuidv4(), text });
    io.emit('templates-updated', messageTemplates);
  });

  socket.on('update-template', (template: MessageTemplate) => {
    const index = messageTemplates.findIndex(t => t.id === template.id);
    if (index !== -1) {
      messageTemplates[index] = template;
      io.emit('templates-updated', messageTemplates);
    }
  });

  socket.on('delete-template', (id: string) => {
    messageTemplates = messageTemplates.filter(t => t.id !== id);
    io.emit('templates-updated', messageTemplates);
  });

  socket.on('add-gallery-label', (label: GalleryLabel) => {
    galleryLabels.push(label);
    io.emit('gallery-labels-updated', galleryLabels);
  });

  socket.on('update-gallery-label', (label: GalleryLabel) => {
    const index = galleryLabels.findIndex(l => l.id === label.id);
    if (index !== -1) {
      galleryLabels[index] = label;
      io.emit('gallery-labels-updated', galleryLabels);
    }
  });

  socket.on('delete-gallery-label', (id: string) => {
    galleryLabels = galleryLabels.filter(l => l.id !== id);
    galleryImages = galleryImages.filter(img => img.labelId !== id);
    io.emit('gallery-labels-updated', galleryLabels);
    io.emit('gallery-images-updated', galleryImages);
  });

  socket.on('add-gallery-image', (image: GalleryImage) => {
    galleryImages.push(image);
    io.emit('gallery-images-updated', galleryImages);
  });

  socket.on('delete-gallery-image', (id: string) => {
    galleryImages = galleryImages.filter(img => img.id !== id);
    io.emit('gallery-images-updated', galleryImages);
  });

  socket.on('toggle-booking', (enabled: boolean) => {
    isBookingEnabled = enabled;
    io.emit('booking-status-updated', isBookingEnabled);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// --- Vite Middleware ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
