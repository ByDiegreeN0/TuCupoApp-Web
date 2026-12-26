import beardTrim from '@/assets/services/beard-trim.svg';
import classicCut from '@/assets/services/classic-cut.svg';
import color from '@/assets/services/color.svg';
import eyebrows from '@/assets/services/eyebrows.svg';
import kidsCut from '@/assets/services/kids-cut.svg';
import shave from '@/assets/services/shave.svg';
import type { Service } from '@/services/domain/service';

export const createBarbershopServices = (): Service[] => [
  {
    id: 'service-1',
    name: 'Corte clásico',
    description:
      'Corte a tijera o máquina, lavado y peinado. Incluye asesoría según tu tipo de rostro.',
    image: classicCut,
    duration: 45,
    price: 35000,
    active: true,
  },
  {
    id: 'servicio-2',
    name: 'Corte y barba',
    description: 'Corte completo más perfilado de barba con toalla caliente y aceite hidratante.',
    image: beardTrim,
    duration: 60,
    price: 52000,
    active: true,
  },
  {
    id: 'servicio-3',
    name: 'Afeitado con navaja',
    description: 'Afeitado tradicional a navaja, con espuma tibia y bálsamo para después.',
    image: shave,
    duration: 30,
    price: 28000,
    active: true,
  },
  {
    id: 'servicio-4',
    name: 'Perfilado de cejas',
    description: 'Limpieza y perfilado con navaja o hilo, respetando la forma natural.',
    image: eyebrows,
    duration: 30,
    price: 15000,
    active: true,
  },
  {
    id: 'servicio-5',
    name: 'Color',
    description: 'Tinte completo o cobertura de canas. Incluye prueba de sensibilidad y lavado.',
    image: color,
    duration: 90,
    price: 95000,
    active: true,
  },
  {
    id: 'servicio-6',
    name: 'Corte infantil',
    description: 'Para menores de 10 años. Sin afán y con silla especial.',
    image: kidsCut,
    duration: 30,
    price: 25000,
    active: true,
  },
];

/** Without images, to see how a service looks when it has none. */
export const createSpaServices = (): Service[] => [
  {
    id: 'spa-service-1',
    name: 'Masaje relajante',
    description: 'Cuerpo completo, con aceites tibios y presión suave.',
    image: null,
    duration: 60,
    price: 120000,
    active: true,
  },
  {
    id: 'spa-service-2',
    name: 'Limpieza facial',
    description: 'Limpieza profunda, exfoliación e hidratación según tu tipo de piel.',
    image: null,
    duration: 60,
    price: 90000,
    active: true,
  },
  {
    id: 'spa-service-3',
    name: 'Manicure',
    description: 'Limado, cutícula y esmaltado tradicional.',
    image: null,
    duration: 45,
    price: 35000,
    active: true,
  },
  {
    id: 'spa-service-4',
    name: 'Piedras calientes',
    description: 'Masaje de espalda y piernas con piedras volcánicas.',
    image: null,
    duration: 90,
    price: 160000,
    active: true,
  },
];
