import { Config, Reservation } from '@prisma/client';
import configRepository from '../repositories/config.repository';

class PricingService {
    async calculatePrice(reserva: Reservation) {
        const config = await configRepository.getConfig();
        return this.calculatePriceWithConfig(reserva, config);
    }

    calculatePriceWithConfig(reserva: Reservation, config: Config) {
        const esFinDeSemana = this.isWeekend(reserva.fechaServicio);
        const paquetes = config.paquetes as any; // Tipado para el campo Json de Prisma

        const preciosMap = {
            mini: esFinDeSemana ? paquetes.mini.viernes : paquetes.mini.lunes,
            mediano: esFinDeSemana ? paquetes.mediano.viernes : paquetes.mediano.lunes,
            full: esFinDeSemana ? paquetes.full.viernes : paquetes.full.lunes,
        };

        return preciosMap[reserva.paquete as keyof typeof preciosMap];
    }

    isWeekend(fechaString: string) {
        const [year, month, day] = fechaString.split("-").map(Number);
        const fecha = new Date(year, month - 1, day);
        const dia = fecha.getDay();
        return dia === 0 || dia === 5 || dia === 6;
    }
}

export default new PricingService();
