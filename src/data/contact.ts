import type { ContactMessage } from './types';

export const contactMessages: ContactMessage[] = [
  { id: 'k1', subject: 'Publicidad', name: 'Marcos Céspedes', company: 'Tostadora Altiplano', email: 'mcespedes@altiplano.bo', phone: '+591 61234567', message: 'Quisiéramos contratar un espacio de cabecera para el primer trimestre. ¿Tienen disponibilidad en enero?', date: '2026-12-04T10:12:00', status: 'Nuevo' },
  { id: 'k2', subject: 'Empleos', name: 'Paula Terán', company: 'Casa del Grano', email: 'paula@casadelgrano.bo', phone: '+591 70112233', message: 'Publicamos una vacante de gerente de cafetería y no recibimos postulaciones. ¿Cómo funciona el destacado?', date: '2026-12-03T15:44:00', status: 'En revisión' },
  { id: 'k3', subject: 'Colaboraciones', name: 'Diego Colque', company: 'Productor independiente', email: 'dcolque@correo.bo', phone: '+591 69887766', message: 'Soy productor de Sud Yungas y me gustaría contar la experiencia de mi finca en la sección de origen.', date: '2026-12-02T09:30:00', status: 'Nuevo' },
  { id: 'k4', subject: 'Editorial', name: 'Natalia Guzmán', company: 'Independiente', email: 'nguzman@correo.bo', phone: '', message: 'Quisiera saber cómo enviar una nota para la sección de noticias y eventos.', date: '2026-11-30T18:05:00', status: 'Respondido' },
  { id: 'k5', subject: 'Publicidad', name: 'Iván Terceros', company: 'Café Esquina', email: 'ivan@cafeesquina.bo', phone: '+591 66554433', message: 'Nos interesa el patrocinio de la sección de rutas de ciudad.', date: '2026-11-29T11:20:00', status: 'Respondido' },
  { id: 'k6', subject: 'General', name: 'Sofía Ávila', company: 'Estudiante', email: 'savila@correo.bo', phone: '', message: '¿Ofrecen pasantías para estudiantes de periodismo?', date: '2026-11-28T08:15:00', status: 'Nuevo' },
];
