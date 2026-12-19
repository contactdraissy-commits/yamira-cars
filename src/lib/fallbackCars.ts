import type { Car } from './types.js'

// Utilisé seulement si la base de données n'est pas encore connectée
export const FALLBACK_CARS: Car[] = [
  { id: 'renault-clio-5', name: 'Renault Clio 5', brand: 'Renault', category: 'Citadine', gearbox: 'Automatique / Manuelle', fuel: 'Diesel', seats: 5, price_per_day: 300, image: '/cars/clio-5.jpg', description: 'La citadine nouvelle génération : économique, confortable et équipée.', active: true, sort: 1 },
  { id: 'hyundai-i20', name: 'Hyundai i20', brand: 'Hyundai', category: 'Citadine', gearbox: 'Manuelle', fuel: 'Essence', seats: 5, price_per_day: 300, image: '/cars/hyundai-i20.jpg', description: 'Compacte, agile et sportive, parfaite pour la ville.', active: true, sort: 2 },
  { id: 'peugeot-208', name: 'Peugeot 208', brand: 'Peugeot', category: 'Citadine premium', gearbox: 'Automatique', fuel: 'Essence', seats: 5, price_per_day: 350, image: '/cars/peugeot-208.jpg', description: 'Design félin, i-Cockpit et signature lumineuse inimitable.', active: true, sort: 3 },
  { id: 'dacia-sandero-stepway', name: 'Dacia Sandero Stepway', brand: 'Dacia', category: 'Crossover', gearbox: 'Manuelle', fuel: 'Diesel', seats: 5, price_per_day: 300, image: '/cars/sandero-stepway.jpg', description: 'Position de conduite haute et robustesse pour toutes les routes.', active: true, sort: 4 },
  { id: 'dacia-jogger', name: 'Dacia Jogger', brand: 'Dacia', category: 'Familiale 7 places', gearbox: 'Manuelle', fuel: 'Diesel', seats: 7, price_per_day: 400, image: '/cars/dacia-jogger.jpg', description: 'Sept vraies places pour voyager en famille sans compromis.', active: true, sort: 5 },
  { id: 'hyundai-tucson', name: 'Hyundai Tucson', brand: 'Hyundai', category: 'SUV', gearbox: 'Automatique', fuel: 'Diesel', seats: 5, price_per_day: 700, image: '/cars/hyundai-tucson.jpg', description: 'Le SUV premium : présence, confort et technologie.', active: true, sort: 6 },
]
