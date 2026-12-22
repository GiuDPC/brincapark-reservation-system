import { Reservation } from '@prisma/client';
import reservationRepository, { ReservationResponse } from '../repositories/reservation.repository';
import AppError from '../utils/AppError';

class ReservationService {
    async createReservation(data: Partial<Reservation>): Promise<ReservationResponse> {
        // validamos datos
        this.validateReservation(data);

        // verificar datos duplicados
        const exists = await reservationRepository.findByDateAndPark(
            data.fechaServicio!,
            data.horaReservacion!,
            data.parque!
        );

        if (exists) {
            throw new AppError('Ya existe una reserva para esta fecha y hora', 400);
        }

        // creamos la reserva
        return await reservationRepository.create(data);
    }

    async getAllReservations(): Promise<ReservationResponse[]> {
        return await reservationRepository.findAll();
    }

    async getReservationById(id: string): Promise<ReservationResponse> {
        const reservation = await reservationRepository.findById(id);
        if (!reservation) {
            throw new AppError('Reserva no encontrada', 404);
        }
        return reservation;
    }

    async updateReservation(id: string, data: Partial<Reservation>): Promise<ReservationResponse> {
        // aqui verifico si existe esa reserva
        await this.getReservationById(id);

        // verificamos datos duplicados excluyendo el dato actual
        const exists = await reservationRepository.findByDateAndPark(
            data.fechaServicio!,
            data.horaReservacion!,
            data.parque!
        );

        if (exists && exists.id !== id) {
            throw new AppError('El horario ya esta ocupado', 409);
        }

        return await reservationRepository.update(id, data) as ReservationResponse;
    }

    async deleteReservation(id: string): Promise<ReservationResponse> {
        await this.getReservationById(id);
        return await reservationRepository.delete(id) as ReservationResponse;
    }

    validateReservation(data: Partial<Reservation>): void {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{11}$/;

        if (!data.nombreCompleto || data.nombreCompleto.length < 3) {
            throw new AppError('Nombre invalido', 400);
        }

        if (!emailRegex.test(data.correo!)) {
            throw new AppError('Formato del correo invalid', 400);
        }

        if (!phoneRegex.test(data.telefono!)) {
            throw new AppError('Formato del telefono debe tener 11 digitos', 400);
        }
    }
}

export default new ReservationService();
