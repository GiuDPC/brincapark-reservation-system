import {
  PrismaClient,
  Prisma,
  Moneda,
  HoraReservacion,
  Parque,
  EstadoReservacion,
} from '@prisma/client';

const prisma = new PrismaClient();

const DEFAULT_TICKETS = { min15: 6, min30: 9, min60: 10, fullday: 11, combo: 13 };
const DEFAULT_PAQUETES = {
  mini: { lunes: 150, viernes: 180 },
  mediano: { lunes: 200, viernes: 230 },
  full: { lunes: 250, viernes: 280 },
};

// 32 reservas repartidas entre julio y diciembre 2026.
// Diciembre concentra actividad para que el calendario del mes actual se vea rico.
const reservasBase: Array<Omit<Prisma.ReservationCreateManyInput, 'createdAt'>> = [
  // ���� Julio 2026 ������������������������������������������������������������������������������������������
  {
    nombreCompleto: 'María Fernanda Rojas',
    correo: 'maria.rojas@gmail.com',
    telefono: '04141234567',
    paquete: 'mediano',
    fechaServicio: '2026-07-04',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'José Antonio Herrera',
    correo: 'jose.herrera@hotmail.com',
    telefono: '04249876543',
    paquete: 'mini',
    fechaServicio: '2026-07-11',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Reunión Familiar',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Valentina Gómez Pérez',
    correo: 'valentina.gomez@gmail.com',
    telefono: '04125551122',
    paquete: 'full',
    fechaServicio: '2026-07-19',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Graduación',
    estadoReserva: EstadoReservacion.pendiente,
  },
  {
    nombreCompleto: 'Carlos Eduardo Mendoza',
    correo: 'carlos.mendoza@gmail.com',
    telefono: '04243334455',
    paquete: 'mediano',
    fechaServicio: '2026-07-25',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Aniversario',
    estadoReserva: EstadoReservacion.aprobado,
  },

  // ���� Agosto 2026 ����������������������������������������������������������������������������������������
  {
    nombreCompleto: 'Daniela Castillo Rivas',
    correo: 'daniela.castillo@empresa.com',
    telefono: '04146667788',
    paquete: 'mediano',
    fechaServicio: '2026-08-02',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Evento Corporativo',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Alejandro José Pérez',
    correo: 'alejandro.perez@gmail.com',
    telefono: '04249991122',
    paquete: 'mini',
    fechaServicio: '2026-08-09',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Gabriela Hernández Luna',
    correo: 'gabriela.hernandez@outlook.com',
    telefono: '04142223344',
    paquete: 'full',
    fechaServicio: '2026-08-16',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Graduación',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Roberto Silva Contreras',
    correo: 'roberto.silva@yahoo.com',
    telefono: '04245556677',
    paquete: 'mediano',
    fechaServicio: '2026-08-23',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Reunión Familiar',
    estadoReserva: EstadoReservacion.pendiente,
  },
  {
    nombreCompleto: 'Camila Andreína Morales',
    correo: 'camila.morales@gmail.com',
    telefono: '04128889900',
    paquete: 'mini',
    fechaServicio: '2026-08-30',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },

  // ���� Septiembre 2026 ��������������������������������������������������������������������������������
  {
    nombreCompleto: 'Luis Fernando Acosta',
    correo: 'luis.acosta@empresa.com',
    telefono: '04143332211',
    paquete: 'mediano',
    fechaServicio: '2026-09-05',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Evento Corporativo',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Sofía Martínez Bravo',
    correo: 'sofia.martinez@gmail.com',
    telefono: '04241112233',
    paquete: 'full',
    fechaServicio: '2026-09-12',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Aniversario',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Diego Ramón Urdaneta',
    correo: 'diego.urdaneta@hotmail.com',
    telefono: '04124445566',
    paquete: 'mini',
    fechaServicio: '2026-09-18',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Reunión Familiar',
    estadoReserva: EstadoReservacion.pendiente,
  },
  {
    nombreCompleto: 'Paola Andrea Suárez',
    correo: 'paola.suarez@gmail.com',
    telefono: '04247778899',
    paquete: 'mediano',
    fechaServicio: '2026-09-21',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Andrés Felipe Colina',
    correo: 'andres.colina@outlook.com',
    telefono: '04126660011',
    paquete: 'mediano',
    fechaServicio: '2026-09-27',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Graduación',
    estadoReserva: EstadoReservacion.cancelado,
  },

  // ���� Octubre 2026 ������������������������������������������������������������������������������������
  {
    nombreCompleto: 'Isabella Rodríguez Paz',
    correo: 'isabella.rodriguez@gmail.com',
    telefono: '04242223344',
    paquete: 'full',
    fechaServicio: '2026-10-03',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Evento Corporativo',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Miguel Ángel Quintero',
    correo: 'miguel.quintero@empresa.com',
    telefono: '04145556677',
    paquete: 'mediano',
    fechaServicio: '2026-10-10',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Natalia Carolina Fuenmayor',
    correo: 'natalia.fuenmayor@gmail.com',
    telefono: '04248889900',
    paquete: 'mini',
    fechaServicio: '2026-10-17',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Reunión Familiar',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Jesús Alberto Nava',
    correo: 'jesus.nava@hotmail.com',
    telefono: '04121112233',
    paquete: 'mediano',
    fechaServicio: '2026-10-24',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Aniversario',
    estadoReserva: EstadoReservacion.pendiente,
  },
  {
    nombreCompleto: 'Verónica Lozada Méndez',
    correo: 'veronica.lozada@gmail.com',
    telefono: '04243334455',
    paquete: 'full',
    fechaServicio: '2026-10-31',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Graduación',
    estadoReserva: EstadoReservacion.aprobado,
  },

  // ���� Noviembre 2026 ��������������������������������������������������������������������������������
  {
    nombreCompleto: 'Santiago Méndez Ortiz',
    correo: 'santiago.mendez@gmail.com',
    telefono: '04144445566',
    paquete: 'mediano',
    fechaServicio: '2026-11-07',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Valeria Nicole Bravo',
    correo: 'valeria.bravo@outlook.com',
    telefono: '04246667788',
    paquete: 'mini',
    fechaServicio: '2026-11-08',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Evento Corporativo',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Ricardo José Atencio',
    correo: 'ricardo.atencio@empresa.com',
    telefono: '04129990011',
    paquete: 'mediano',
    fechaServicio: '2026-11-14',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Reunión Familiar',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Mariana Isabel Rivas',
    correo: 'mariana.rivas@gmail.com',
    telefono: '04241113355',
    paquete: 'full',
    fechaServicio: '2026-11-15',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Graduación',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: '�scar Enrique Villalobos',
    correo: 'oscar.villalobos@hotmail.com',
    telefono: '04124446688',
    paquete: 'mediano',
    fechaServicio: '2026-11-21',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Aniversario',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Daniela Sofía Chirinos',
    correo: 'daniela.chirinos@gmail.com',
    telefono: '04247779911',
    paquete: 'mini',
    fechaServicio: '2026-11-28',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.cancelado,
  },

  // ���� Diciembre 2026 (mes actual, alta actividad) ����������������������
  {
    nombreCompleto: 'Emilio José Barrios',
    correo: 'emilio.barrios@gmail.com',
    telefono: '04142228899',
    paquete: 'mediano',
    fechaServicio: '2026-12-05',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Antonella Guerrero Ríos',
    correo: 'antonella.guerrero@gmail.com',
    telefono: '04243331122',
    paquete: 'full',
    fechaServicio: '2026-12-06',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Graduación',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Sebastián Ochoa Medina',
    correo: 'sebastian.ochoa@empresa.com',
    telefono: '04125554433',
    paquete: 'mediano',
    fechaServicio: '2026-12-12',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Evento Corporativo',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Lucía Fernanda Salas',
    correo: 'lucia.salas@outlook.com',
    telefono: '04246662211',
    paquete: 'mini',
    fechaServicio: '2026-12-13',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Reunión Familiar',
    estadoReserva: EstadoReservacion.pendiente,
  },
  {
    nombreCompleto: 'Mateo Alexander Peña',
    correo: 'mateo.pena@gmail.com',
    telefono: '04129998877',
    paquete: 'mediano',
    fechaServicio: '2026-12-19',
    horaReservacion: HoraReservacion.H_10AM_1PM,
    parque: Parque.Punto_Fijo,
    estadoUbicacion: 'Falcón',
    tipoEvento: 'Aniversario',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Regina Isabel Montiel',
    correo: 'regina.montiel@gmail.com',
    telefono: '04241119988',
    paquete: 'full',
    fechaServicio: '2026-12-20',
    horaReservacion: HoraReservacion.H_2PM_5PM,
    parque: Parque.Maracaibo,
    estadoUbicacion: 'Zulia',
    tipoEvento: 'Cumpleaños Infantil',
    estadoReserva: EstadoReservacion.aprobado,
  },
  {
    nombreCompleto: 'Tomás Ignacio Requena',
    correo: 'tomas.requena@empresa.com',
    telefono: '04144447766',
    paquete: 'mediano',
    fechaServicio: '2026-12-26',
    horaReservacion: HoraReservacion.H_6PM_9PM,
    parque: Parque.Caracas,
    estadoUbicacion: 'Distrito Capital',
    tipoEvento: 'Evento Corporativo',
    estadoReserva: EstadoReservacion.pendiente,
  },
];

async function main() {
  console.log("[seed] Iniciando seed de BRINCAPARK...");

  // Conservamos la tasa BCV vigente antes de limpiar la configuración.
  const configActual = await prisma.config.findFirst({ orderBy: { updatedAt: 'desc' } });
  const tasaBCV = configActual?.tasaBCV ?? 948.46;

  // 1. Limpieza total
  const eliminadas = await prisma.reservation.deleteMany();
  await prisma.config.deleteMany();
  console.log(`[clean] ${eliminadas.count} reservas y la configuración anterior eliminadas.`);

  // 2. Configuración inicial
  await prisma.config.create({
    data: {
      isSingleton: true,
      moneda: Moneda.USD,
      tasaBCV,
      tickets: DEFAULT_TICKETS,
      paquetes: DEFAULT_PAQUETES,
    },
  });
  console.log(`[config] Configuración creada (tasa BCV: ${tasaBCV}).`);

  // 3. Reservas (createdAt unos días antes de la fecha de servicio)
  const reservas: Prisma.ReservationCreateManyInput[] = reservasBase.map((reserva, index) => {
    const fechaServicio = new Date(`${reserva.fechaServicio}T12:00:00.000Z`);
    const diasAntes = (index % 10) + 3;
    return {
      ...reserva,
      createdAt: new Date(fechaServicio.getTime() - diasAntes * 24 * 60 * 60 * 1000),
    };
  });

  const creadas = await prisma.reservation.createMany({ data: reservas });
  console.log(`[reservas] ${creadas.count} reservas insertadas (julio - diciembre 2026).`);
}

main()
  .catch((error) => {
    console.error('[error] Error ejecutando el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

