import { prisma } from './lib/prisma.js';

async function main() {
  const configs = [
    { key: 'WORKING_HOURS', value: JSON.stringify({ start: '09:00', end: '18:00', gracePeriodMinutes: 10 }) },
    { key: 'MAX_MAKEUP_PUNCHES', value: JSON.stringify({ count: 3 }) }
  ];

  for (const config of configs) {
    const existing = await prisma.systemConfig.findUnique({ where: { key: config.key } });
    if (!existing) {
      await prisma.systemConfig.create({ data: config });
      console.log(`Created default config: ${config.key}`);
    } else {
      if (config.key === 'WORKING_HOURS') {
        const parsed = JSON.parse(existing.value);
        if (parsed.gracePeriodMinutes === undefined) {
          parsed.gracePeriodMinutes = 10;
          await prisma.systemConfig.update({
            where: { key: config.key },
            data: { value: JSON.stringify(parsed) }
          });
          console.log(`Updated existing config ${config.key} with gracePeriodMinutes`);
        }
      }
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
