import type { FaqItem } from '@/faq/domain/faqItem';

export const BARBERSHOP_FAQ: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿Cómo agendo una cita?',
    answer:
      'En Inicio toca "Agendar cita", elige el servicio, el día y una hora libre. Al confirmar, la cita queda reservada de inmediato.',
  },
  {
    id: 'faq-2',
    question: '¿Puedo cancelar mi cita?',
    answer:
      'Sí, mientras esté pendiente. Abre la cita desde Inicio y toca "Cancelar cita". La hora queda libre para otra persona.',
  },
  {
    id: 'faq-3',
    question: '¿Cómo cambio la fecha de mi cita?',
    answer: 'Cancela la cita y agenda una nueva, o llámanos y la movemos por ti.',
  },
  {
    id: 'faq-4',
    question: '¿Qué pasa si llego tarde?',
    answer:
      'Te esperamos 10 minutos. Después de ese tiempo puede que solo alcancemos a hacer una parte del servicio.',
  },
  {
    id: 'faq-5',
    question: '¿Cuál es el horario de atención?',
    answer: 'De lunes a sábado, de 8:00 a. m. a 6:00 p. m. Los domingos no abrimos.',
  },
  {
    id: 'faq-6',
    question: '¿Cómo pago?',
    answer: 'Pagas en el local al terminar: efectivo, tarjeta o transferencia.',
  },
  {
    id: 'faq-7',
    question: 'Si el precio sube, ¿cambia el de mi cita?',
    answer: 'No. Pagas el precio que viste al reservar.',
  },
  {
    id: 'faq-8',
    question: '¿Puedo llevar a un niño?',
    answer: 'Claro. Elige "Corte infantil", que incluye silla especial para menores de 10 años.',
  },
];

export const SPA_FAQ: FaqItem[] = [
  {
    id: 'spa-faq-1',
    question: '¿Cómo agendo una cita?',
    answer:
      'En Inicio toca "Agendar cita", elige el servicio, el día y una hora libre. Al confirmar, la cita queda reservada de inmediato.',
  },
  {
    id: 'spa-faq-2',
    question: '¿Puedo cancelar mi cita?',
    answer:
      'Sí, mientras esté pendiente. Abre la cita desde Inicio y toca "Cancelar cita". La hora queda libre para otra persona.',
  },
  {
    id: 'spa-faq-3',
    question: '¿Cuál es el horario de atención?',
    answer: 'De martes a sábado, de 9:00 a. m. a 7:00 p. m. Domingos y lunes no abrimos.',
  },
  {
    id: 'spa-faq-4',
    question: '¿Qué debo llevar?',
    answer: 'Nada. Te damos bata, toallas y un casillero con llave.',
  },
];
