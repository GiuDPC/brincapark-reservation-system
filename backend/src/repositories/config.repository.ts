import { Config, Prisma } from "@prisma/client";
import { prisma } from "../config/db";

const DEFAULT_TICKETS = { min15: 6, min30: 9, min60: 10, fullday: 11, combo: 13 };
const DEFAULT_PAQUETES = {
  mini: { lunes: 150, viernes: 180 },
  mediano: { lunes: 200, viernes: 230 },
  full: { lunes: 250, viernes: 280 },
};


class ConfigRepository {
    async getConfig(): Promise<Config> {
        return await prisma.config.upsert({
            where: { isSingleton: true },
            update: {},
            create: {
                isSingleton: true,
                tickets: DEFAULT_TICKETS,
                paquetes: DEFAULT_PAQUETES
            }
        });
    }

      async updateConfig(updates: Prisma.ConfigUpdateInput): Promise<Config> {
    await this.getConfig(); // Garantiza que exista antes de actualizar
    return await prisma.config.update({
      where: { isSingleton: true },
      data: updates,
    });
  }
}

export default new ConfigRepository();
