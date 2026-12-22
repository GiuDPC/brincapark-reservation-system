import configRepository from '../repositories/config.repository';
import reservationRepository, { ReservationResponse } from '../repositories/reservation.repository';
import pricingService from './pricing.service';

const capitalizar = (texto: string) =>
    texto.charAt(0).toUpperCase() + texto.slice(1);

const parseFecha = (fecha?: string): Date | null => {
    if (!fecha) return null;
    const [year, month, day] = fecha.split('-').map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
};

const sumarPrecio = (reserva: ReservationResponse, config: any) =>
    Number(pricingService.calculatePriceWithConfig(reserva, config)) || 0;

class AnalyticsService {


    async getStats() {
        const reservas = await reservationRepository.findAll();
        const aprobadas = reservas.filter(r => r.estadoReserva === 'aprobado');
        const pendientes = reservas.filter(r => r.estadoReserva === 'pendiente');

        // Calcular ingresos totales (cargando config una sola vez)
        const config = await configRepository.getConfig();
        let ingresoTotal = 0;
        for (const reserva of aprobadas) {
            ingresoTotal += sumarPrecio(reserva, config);
        }

        // Ingreso promedio
        const ingresoPromedio = aprobadas.length > 0 ? ingresoTotal / aprobadas.length : 0;

        // Tasa de conversion (aprobadas sobre el total de reservas)
        const tasaConversion = reservas.length > 0
            ? Number(((aprobadas.length / reservas.length) * 100).toFixed(2))
            : 0;

        // Por tipo de evento
        const porTipoEvento: Record<string, number> = {};
        reservas.forEach(r => {
            const tipo = (r.tipoEvento || '').trim() || 'Otros';
            porTipoEvento[tipo] = (porTipoEvento[tipo] || 0) + 1;
        });

        // Por parque (el repositorio ya devuelve las etiquetas legibles)
        const porParque: Record<string, number> = {};
        reservas.forEach(r => {
            porParque[r.parque] = (porParque[r.parque] || 0) + 1;
        });

        // Dia mas popular (por fecha de servicio)
        const diasSemana: Record<string, number> = {};
        reservas.forEach(r => {
            const fecha = parseFecha(r.fechaServicio);
            if (!fecha) return;
            const diaSemana = fecha.toLocaleDateString('es', { weekday: 'long' });
            diasSemana[diaSemana] = (diasSemana[diaSemana] || 0) + 1;
        });
        const diaMasPopular = Object.keys(diasSemana).length > 0
            ? capitalizar(Object.entries(diasSemana).sort((a, b) => b[1] - a[1])[0][0])
            : 'Sin datos';

        // Paquete mas vendido
        const paquetes: Record<string, number> = {};
        reservas.forEach(r => {
            const paquete = (r.paquete || '').trim() || 'Otros';
            paquetes[paquete] = (paquetes[paquete] || 0) + 1;
        });
        const paqueteMasVendido = Object.keys(paquetes).length > 0
            ? Object.entries(paquetes).sort((a, b) => b[1] - a[1])[0][0]
            : 'Sin datos';

        return {
            totalReservas: reservas.length,
            reservasAprobadas: aprobadas.length,
            reservasPendientes: pendientes.length,
            reservasCanceladas: reservas.filter(r => r.estadoReserva === 'cancelado').length,
            ingresoTotal: Number(ingresoTotal.toFixed(2)),
            ingresoPromedio: Number(ingresoPromedio.toFixed(2)),
            tasaConversion,
            moneda: 'USD',
            porTipoEvento,
            porParque,
            diaMasPopular,
            paqueteMasVendido
        };
    }

    async getMonthlyData() {
        const reservas = await reservationRepository.findAll();
        const ahora = new Date();
        const meses: Array<{ key: string; mes: string; reservas: number; ingresos: number }> = [];

        for (let i = 5; i >= 0; i--) {
            const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
            const mes = fecha.toLocaleString('es', { month: 'short' });
            const anio = fecha.getFullYear();
            meses.push({
                key: `${anio}-${fecha.getMonth()}`,
                mes: `${mes} ${anio}`,
                reservas: 0,
                ingresos: 0
            });
        }

        const config = await configRepository.getConfig();
        for (const reserva of reservas) {
            // Preferimos la fecha de servicio (YYYY-MM-DD) y caemos a createdAt.
            const fechaReserva = parseFecha(reserva.fechaServicio) || new Date(reserva.createdAt);
            if (isNaN(fechaReserva.getTime())) continue;

            const key = `${fechaReserva.getFullYear()}-${fechaReserva.getMonth()}`;
            const mesIndex = meses.findIndex(m => m.key === key);

            if (mesIndex !== -1) {
                meses[mesIndex].reservas++;
                if (reserva.estadoReserva === 'aprobado') {
                    meses[mesIndex].ingresos += sumarPrecio(reserva, config);
                }
            }
        }

        return {
            meses: meses.map(m => m.mes),
            reservas: meses.map(m => m.reservas),
            ingresos: meses.map(m => Number(m.ingresos.toFixed(2))),
            moneda: 'USD'
        };
    }

    async getTopClients() {
        const reservas = await reservationRepository.findAll();
        const clientesMap: Record<string, any> = {};

        reservas.forEach(r => {
            if (!clientesMap[r.correo]) {
                clientesMap[r.correo] = {
                    nombre: r.nombreCompleto,
                    correo: r.correo,
                    totalReservas: 0,
                    totalGastado: 0,
                    aprobadas: 0,
                    canceladas: 0
                };
            }
            clientesMap[r.correo].totalReservas++;

            // Contar por estado
            if (r.estadoReserva === 'aprobado') {
                clientesMap[r.correo].aprobadas++;
            } else if (r.estadoReserva === 'cancelado') {
                clientesMap[r.correo].canceladas++;
            }
        });

        const config = await configRepository.getConfig();
        for (const correo in clientesMap) {
            const reservasCliente = reservas.filter(r => r.correo === correo && r.estadoReserva === 'aprobado');
            for (const reserva of reservasCliente) {
                clientesMap[correo].totalGastado += sumarPrecio(reserva, config);
            }
        }

        const topClientes = Object.values(clientesMap)
            .sort((a: any, b: any) => b.totalReservas - a.totalReservas)
            .slice(0, 10);

        return topClientes;
    }

    async getCancellationAnalysis() {
        const reservas = await reservationRepository.findAll();
        const canceladas = reservas.filter(r => r.estadoReserva === 'cancelado');

        // Por parque
        const porParque: Record<string, number> = {
            Maracaibo: 0,
            Caracas: 0,
            'Punto Fijo': 0
        };

        // Por paquete
        const porPaquete: Record<string, number> = {
            mini: 0,
            mediano: 0,
            full: 0
        };

        canceladas.forEach(r => {
            // Contar por parque
            if (porParque[r.parque] !== undefined) {
                porParque[r.parque]++;
            }
            // Contar por paquete (normalizando nombres como "Paquete Mini (30 personas)")
            const paquete = String(r.paquete || '').toLowerCase();
            const clave = paquete.includes('mini') ? 'mini'
                : paquete.includes('mediano') ? 'mediano'
                    : paquete.includes('full') ? 'full'
                        : null;
            if (clave) porPaquete[clave]++;
        });

        return {
            total: canceladas.length,
            tasaCancelacion: reservas.length > 0 ? Number((canceladas.length / reservas.length * 100).toFixed(2)) : 0,
            porParque: porParque,
            porPaquete: porPaquete
        };
    }
}

export default new AnalyticsService();
