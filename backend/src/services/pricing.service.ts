import { Config, Reservation } from '@prisma/client';
import configRepository from '../repositories/config.repository';

type ReservaPrecio = Pick<Reservation, 'fechaServicio' | 'paquete'>;

class PricingService {
    async calculatePrice(reserva: ReservaPrecio) {
        const config = await configRepository.getConfig();
        return this.calculatePriceWithConfig(reserva, config);
    }

    calculatePriceWithConfig(reserva: ReservaPrecio, config: Config): number {
        const esFinDeSemana = this.isWeekend(reserva.fechaServicio);
        const paquetes = (config.paquetes ?? {}) as any;
        const tickets = (config.tickets ?? {}) as any;

        // El paquete puede llegar como "mini" o como "Paquete Mini (30 personas)".
        const paquete = String(reserva.paquete || '').toLowerCase();

        if (paquete.includes('mini')) {
            return Number(esFinDeSemana ? paquetes?.mini?.viernes : paquetes?.mini?.lunes) || 0;
        }
        if (paquete.includes('mediano')) {
            return Number(esFinDeSemana ? paquetes?.mediano?.viernes : paquetes?.mediano?.lunes) || 0;
        }
        if (paquete.includes('full') && !paquete.includes('ticket')) {
            return Number(esFinDeSemana ? paquetes?.full?.viernes : paquetes?.full?.lunes) || 0;
        }

        // Tickets individuales
        if (paquete.includes('combo')) return Number(tickets.combo) || 0;
        if (paquete.includes('fullday') || paquete.includes('full day')) return Number(tickets.fullday) || 0;
        if (paquete.includes('60')) return Number(tickets.min60) || 0;
        if (paquete.includes('30')) return Number(tickets.min30) || 0;
        if (paquete.includes('15')) return Number(tickets.min15) || 0;

        return 0;
    }

    isWeekend(fechaString: string) {
        const [year, month, day] = String(fechaString || '').split("-").map(Number);
        if (!year || !month || !day) return false;
        const fecha = new Date(year, month - 1, day);
        const dia = fecha.getDay();
        return dia === 0 || dia === 5 || dia === 6;
    }
}

export default new PricingService();
