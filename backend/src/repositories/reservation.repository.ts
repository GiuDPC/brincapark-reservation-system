import { Reservation, HoraReservacion, Parque, Prisma } from '@prisma/client';
import { prisma } from '../config/db';

// Traductores de texto del frontend a Enums de Prisma
const mapHora: Record<string, HoraReservacion> = {
  '10am-1pm': HoraReservacion.H_10AM_1PM,
  '2pm-5pm': HoraReservacion.H_2PM_5PM,
  '6pm-9pm': HoraReservacion.H_6PM_9PM,
};

const mapParque: Record<string, Parque> = {
  Maracaibo: Parque.Maracaibo,
  Caracas: Parque.Caracas,
  'Punto Fijo': Parque.Punto_Fijo,
};

class ReservationRepository {
  async create(data: any): Promise<Reservation> {
    return await prisma.reservation.create({
      data: {
        ...data,
        horaReservacion: mapHora[data.horaReservacion] ?? data.horaReservacion,
        parque: mapParque[data.parque] ?? data.parque,
      },
    });
  }

  async findAll(): Promise<Reservation[]> {
    return await prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Reservation | null> {
    return await prisma.reservation.findUnique({
      where: { id },
    });
  }

  async findByDateAndPark(fecha: string, hora: string, parque: string): Promise<Reservation | null> {
    return await prisma.reservation.findFirst({
      where: {
        fechaServicio: fecha,
        horaReservacion: mapHora[hora],
        parque: mapParque[parque],
      },
    });
  }

  async findApproved(): Promise<Reservation[]> {
    return await prisma.reservation.findMany({
      where: { estadoReserva: 'aprobado' },
    });
  }

  async update(id: string, data: any): Promise<Reservation | null> {
    return await prisma.reservation.update({
      where: { id },
      data: {
        ...data,
        ...(data.horaReservacion && { horaReservacion: mapHora[data.horaReservacion] }),
        ...(data.parque && { parque: mapParque[data.parque] }),
      },
    });
  }

  async delete(id: string): Promise<Reservation | null> {
    return await prisma.reservation.delete({
      where: { id },
    });
  }
}

export default new ReservationRepository();
