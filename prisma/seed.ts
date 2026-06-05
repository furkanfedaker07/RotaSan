import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Hash password
  const hashedPassword = await bcrypt.hash('123456', 10);

  // Create Brands
  const brands = await Promise.all([
    prisma.brand.upsert({
      where: { name: 'Toyota' },
      update: {},
      create: { name: 'Toyota' },
    }),
    prisma.brand.upsert({
      where: { name: 'Ford' },
      update: {},
      create: { name: 'Ford' },
    }),
    prisma.brand.upsert({
      where: { name: 'Volkswagen' },
      update: {},
      create: { name: 'Volkswagen' },
    }),
    prisma.brand.upsert({
      where: { name: 'BMW' },
      update: {},
      create: { name: 'BMW' },
    }),
    prisma.brand.upsert({
      where: { name: 'Mercedes-Benz' },
      update: {},
      create: { name: 'Mercedes-Benz' },
    }),
  ]);

  console.log('✅ Brands created');

  // Create ServiceTypes
  const serviceTypeNames = [
    'Bakım',
    'Periyodik Bakım',
    'Yağ ve Filtre Değişimi',
    'Fren Sistemi',
    'Motor Tamiri',
    'Elektrik / Elektronik',
    'Klima',
    'Lastik / Rot Balans',
    'Kaporta',
    'Boya',
    'Ekspertiz / Kontrol',
    'Diğer',
  ];

  const serviceTypes = await Promise.all(
    serviceTypeNames.map((name) =>
      prisma.serviceType.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    )
  );

  console.log('✅ Service types created');

  // Create Mechanics
  const mechanicUser1 = await prisma.user.upsert({
    where: { email: 'usta1@example.com' },
    update: {},
    create: {
      email: 'usta1@example.com',
      passwordHash: hashedPassword,
      role: 'MECHANIC',
      mechanic: {
        create: {
          firstName: 'Ahmet',
          lastName: 'Yılmaz',
          specialty: 'Motor Tamiri',
        },
      },
    },
    include: { mechanic: true },
  });

  const mechanicUser2 = await prisma.user.upsert({
    where: { email: 'usta2@example.com' },
    update: {},
    create: {
      email: 'usta2@example.com',
      passwordHash: hashedPassword,
      role: 'MECHANIC',
      mechanic: {
        create: {
          firstName: 'Mehmet',
          lastName: 'Demir',
          specialty: 'Boya',
        },
      },
    },
    include: { mechanic: true },
  });

  console.log('✅ Mechanics created');

  // Create Customers
  const customerUser1 = await prisma.user.upsert({
    where: { email: 'musteri1@example.com' },
    update: {},
    create: {
      email: 'musteri1@example.com',
      passwordHash: hashedPassword,
      role: 'CUSTOMER',
      customer: {
        create: {
          firstName: 'Ali',
          lastName: 'Kaya',
          phone: '05551234567',
        },
      },
    },
    include: { customer: true },
  });

  const customerUser2 = await prisma.user.upsert({
    where: { email: 'musteri2@example.com' },
    update: {},
    create: {
      email: 'musteri2@example.com',
      passwordHash: hashedPassword,
      role: 'CUSTOMER',
      customer: {
        create: {
          firstName: 'Ayşe',
          lastName: 'Çelik',
          phone: '05559876543',
        },
      },
    },
    include: { customer: true },
  });

  console.log('✅ Customers created');

  // Create Vehicles
  const vehicle1 = await prisma.vehicle.create({
    data: {
      customerId: customerUser1.customer!.id,
      plateNo: '34ABC123',
      brandId: brands[0].id, // Toyota
      model: 'Corolla',
      year: 2020,
    },
  });

  const vehicle2 = await prisma.vehicle.create({
    data: {
      customerId: customerUser1.customer!.id,
      plateNo: '34XYZ456',
      brandId: brands[1].id, // Ford
      model: 'Focus',
      year: 2019,
    },
  });

  const vehicle3 = await prisma.vehicle.create({
    data: {
      customerId: customerUser2.customer!.id,
      plateNo: '06DEF789',
      brandId: brands[2].id, // Volkswagen
      model: 'Golf',
      year: 2021,
    },
  });

  console.log('✅ Vehicles created');

  // Create Parts
  const parts = await Promise.all([
    prisma.part.create({
      data: {
        name: 'Motor Yağı',
        defaultUnitPrice: 250.0,
        stock: 50,
      },
    }),
    prisma.part.create({
      data: {
        name: 'Filtre',
        defaultUnitPrice: 150.0,
        stock: 30,
      },
    }),
    prisma.part.create({
      data: {
        name: 'Fren Balata',
        defaultUnitPrice: 800.0,
        stock: 20,
      },
    }),
    prisma.part.create({
      data: {
        name: 'Boya (1L)',
        defaultUnitPrice: 500.0,
        stock: 15,
      },
    }),
  ]);

  console.log('✅ Parts created');

  // Create Service Records
  const startDate1 = new Date('2024-01-15T09:00:00Z');
  const endDate1 = new Date('2024-01-15T12:30:00Z');
  const duration1 = Math.floor((endDate1.getTime() - startDate1.getTime()) / (1000 * 60));

  const serviceRecord1 = await prisma.serviceRecord.create({
    data: {
      vehicleId: vehicle1.id,
      mechanicId: mechanicUser1.mechanic!.id,
      serviceTypeId: serviceTypes[0].id, // Tamir
      description: 'Motor arızası giderildi, yağ değişimi yapıldı',
      startAt: startDate1,
      endAt: endDate1,
      durationMinutes: duration1,
      status: 'COMPLETED',
      parts: {
        create: [
          {
            partId: parts[0].id,
            quantity: 2,
            unitPriceAtTime: parts[0].defaultUnitPrice,
            lineTotal: parts[0].defaultUnitPrice * 2,
          },
          {
            partId: parts[1].id,
            quantity: 1,
            unitPriceAtTime: parts[1].defaultUnitPrice,
            lineTotal: parts[1].defaultUnitPrice,
          },
        ],
      },
      payments: {
        create: {
          amount: 650.0,
          method: 'CASH',
          note: 'Ödeme tamamlandı',
        },
      },
    },
  });

  const startDate2 = new Date('2024-01-20T10:00:00Z');
  const endDate2 = new Date('2024-01-20T16:00:00Z');
  const duration2 = Math.floor((endDate2.getTime() - startDate2.getTime()) / (1000 * 60));

  const serviceRecord2 = await prisma.serviceRecord.create({
    data: {
      vehicleId: vehicle3.id,
      mechanicId: mechanicUser2.mechanic!.id,
      serviceTypeId: serviceTypes[1].id, // Boya
      description: 'Kaput boyası yapıldı',
      startAt: startDate2,
      endAt: endDate2,
      durationMinutes: duration2,
      status: 'COMPLETED',
      parts: {
        create: [
          {
            partId: parts[3].id,
            quantity: 2,
            unitPriceAtTime: parts[3].defaultUnitPrice,
            lineTotal: parts[3].defaultUnitPrice * 2,
          },
        ],
      },
      payments: {
        create: {
          amount: 1000.0,
          method: 'CREDIT_CARD',
          note: 'Kredi kartı ile ödendi',
        },
      },
    },
  });

  console.log('✅ Service records created');

  console.log('🎉 Seeding completed!');
  console.log('\n📝 Test Credentials:');
  console.log('Mechanic: usta1@example.com / 123456');
  console.log('Mechanic: usta2@example.com / 123456');
  console.log('Customer: musteri1@example.com / 123456');
  console.log('Customer: musteri2@example.com / 123456');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });






