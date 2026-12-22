import { Reservation, HoraReservacion, Parque } from '@prisma/client';
import { prisma } from '../config/db';

/**
 * Reserva tal como se expone al frontend: los enums de Prisma se traducen a
 * sus etiquetas legibles ("Punto Fijo", "10am-1pm", ...).
 */
export type ReservationResponse = Omit<Reservation, 'parque' | 'horaReservacion'> & {
  parque: string;
  horaReservacion: string;
};

// Traductores de texto del frontend a Enums de Prisma
const mapHora: Record<string, HoraReservacion> = {
  '10am-1pm': HoraReservacion.H_10AM_1PM,
  '2pm-5pm': HoraReservacion.H_2PM_5PM,
  '6pm-9pm': HoraReservacion.H_6PM_9PM,
  '10AM-1PM': HoraReservacion.H_10AM_1PM,
  '2PM-5PM': HoraReservacion.H_2PM_5PM,
  '6PM-9PM': HoraReservacion.H_6PM_9PM,
};

const mapParque: Record<string, Parque> = {
  Maracaibo: Parque.Maracaibo,
  Caracas: Parque.Caracas,
  'Punto Fijo': Parque.Punto_Fijo,
  Punto_Fijo: Parque.Punto_Fijo,
};

// Traductores inversos (Enum de Prisma -> etiqueta legible)
const horaLabel: Record<HoraReservacion, string> = {
  [HoraReservacion.H_10AM_1PM]: '10am-1pm',
  [HoraReservacion.H_2PM_5PM]: '2pm-5pm',
  [HoraReservacion.H_6PM_9PM]: '6pm-9pm',
};

const parqueLabel: Record<Parque, string> = {
  [Parque.Maracaibo]: 'Maracaibo',
  [Parque.Caracas]: 'Caracas',
  [Parque.Punto_Fijo]: 'Punto Fijo',
};

/** Convierte una reserva de Prisma al formato que consume el frontend. */
export function serializeReservation(reserva: Reservation): ReservationResponse {
  return {
    ...reserva,
    parque: parqueLabel[reserva.parque] ?? reserva.parque,
    horaReservacion: horaLabel[reserva.horaReservacion] ?? reserva.horaReservacion,
  };
}

const toHoraEnum = (hora: string): HoraReservacion =>
  mapHora[hora] ?? (hora as HoraReservacion);

const toParqueEnum = (parque: string): Parque =>
  mapParque[parque] ?? (parque as Parque);

class ReservationRepository {
  async create(data: any): Promise<ReservationResponse> {
    const reserva = await prisma.reservation.create({
      data: {
        ...data,
        horaReservacion: toHoraEnum(data.horaReservacion),
        parque: toParqueEnum(data.parque),
      },
    });
    return serializeReservation(reserva);
  }

  async findAll(): Promise<ReservationResponse[]> {
    const reservas = await prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return reservas.map(serializeReservation);
  }

  async findById(id: string): Promise<ReservationResponse | null> {
    const reserva = await prisma.reservation.findUnique({
      where: { id },
    });
    return reserva ? serializeReservation(reserva) : null;
  }

  async findByDateAndPark(fecha: string, hora: string, parque: string): Promise<ReservationResponse | null> {
    const reserva = await prisma.reservation.findFirst({
      where: {
        fechaServicio: fecha,
        horaReservacion: toHoraEnum(hora),
        parque: toParqueEnum(parque),
      },
    });
    return reserva ? serializeReservation(reserva) : null;
  }

  async findApproved(): Promise<ReservationResponse[]> {
    const reservas = await prisma.reservation.findMany({
      where: { estadoReserva: 'aprobado' },
    });
    return reservas.map(serializeReservation);
  }

  async update(id: string, data: any): Promise<ReservationResponse | null> {
    const reserva = await prisma.reservation.update({
      where: { id },
      data: {
        ...data,
        ...(data.horaReservacion && { horaReservacion: toHoraEnum(data.horaReservacion) }),
        ...(data.parque && { parque: toParqueEnum(data.parque) }),
      },
    });
    return serializeReservation(reserva);
  }

  async delete(id: string): Promise<ReservationResponse | null> {
    const reserva = await prisma.reservation.delete({
      where: { id },
    });
    return serializeReservation(reserva);
  }
}

export default new ReservationRepository();
