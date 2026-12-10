const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const DEMO_USER_EMAIL = 'demo.user@medipass.id';
const DEMO_ADMIN_EMAIL = 'demo.admin@medipass.id';
const DEMO_USER_PASSWORD = process.env.SEED_USER_PASSWORD || 'MediPassDemo2026!';
const DEMO_ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'AdminMediPass2026!';

const QR_DEMO_ENABLED_KEYS = new Set([
  'fullName',
  'bloodType',
  'allergies',
  'emergencyContacts',
]);

const ALL_QR_KEYS = [
  'fullName',
  'bloodType',
  'birthDate',
  'allergies',
  'conditions',
  'medications',
  'emergencyContacts',
];

async function seedDemoUser() {
  const passwordHash = await bcrypt.hash(DEMO_USER_PASSWORD, 12);

  const user = await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: {
      isActive: true,
      role: 'USER',
    },
    create: {
      email: DEMO_USER_EMAIL,
      passwordHash,
      role: 'USER',
      isActive: true,
    },
    select: { id: true, email: true, role: true },
  });

  await prisma.profile.upsert({
    where: { userId: user.id },
    update: {
      fullName: 'Raka Pratama (Demo)',
      birthDate: new Date('1996-08-17T00:00:00.000Z'),
      gender: 'Laki-laki',
      bloodType: 'O+',
      phone: '081200001111',
      address: 'Jl. Contoh Sehat No. 10, Jakarta (Data Demo Fiktif)',
    },
    create: {
      userId: user.id,
      fullName: 'Raka Pratama (Demo)',
      birthDate: new Date('1996-08-17T00:00:00.000Z'),
      gender: 'Laki-laki',
      bloodType: 'O+',
      phone: '081200001111',
      address: 'Jl. Contoh Sehat No. 10, Jakarta (Data Demo Fiktif)',
    },
  });

  const existingRecords = await prisma.medicalRecord.count({
    where: { userId: user.id },
  });

  if (existingRecords === 0) {
    await prisma.medicalRecord.createMany({
      data: [
        {
          userId: user.id,
          category: 'ALLERGY',
          title: 'Alergi Penisilin (Contoh)',
          status: 'Berat',
          description: 'Menimbulkan reaksi sesak napas dan ruam kulit.',
        },
        {
          userId: user.id,
          category: 'CONDITION',
          title: 'Asma Ringan (Contoh)',
          status: 'Terkontrol',
          description: 'Dapat kambuh saat terpapar debu berlebih.',
        },
        {
          userId: user.id,
          category: 'MEDICATION',
          title: 'Salbutamol Inhaler 100mcg (Contoh)',
          status: 'Saat Sesak',
          description: '1–2 hirupan saat gejala sesak muncul.',
        },
      ],
    });
  }

  const existingContacts = await prisma.emergencyContact.count({
    where: { userId: user.id },
  });

  if (existingContacts === 0) {
    await prisma.emergencyContact.create({
      data: {
        userId: user.id,
        name: 'Sinta Wijaya (Demo)',
        relationship: 'Keluarga',
        phone: '081300002222',
      },
    });
  }

  for (const fieldKey of ALL_QR_KEYS) {
    await prisma.qrFieldSetting.upsert({
      where: {
        userId_fieldKey: {
          userId: user.id,
          fieldKey,
        },
      },
      update: {},
      create: {
        userId: user.id,
        fieldKey,
        isEnabled: QR_DEMO_ENABLED_KEYS.has(fieldKey),
      },
    });
  }

  const existingQr = await prisma.qrAccess.findFirst({
    where: { userId: user.id, isActive: true, revokedAt: null },
    select: { id: true },
  });

  if (!existingQr) {
    await prisma.qrAccess.create({
      data: {
        userId: user.id,
        token: crypto.randomBytes(24).toString('base64url'),
        isActive: true,
      },
    });
  }

  return user;
}

async function seedDemoAdmin() {
  const passwordHash = await bcrypt.hash(DEMO_ADMIN_PASSWORD, 12);

  const admin = await prisma.user.upsert({
    where: { email: DEMO_ADMIN_EMAIL },
    update: {
      isActive: true,
      role: 'ADMIN',
    },
    create: {
      email: DEMO_ADMIN_EMAIL,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    },
    select: { id: true, email: true, role: true },
  });

  await prisma.profile.upsert({
    where: { userId: admin.id },
    update: {
      fullName: 'Administrator Demo MediPass',
    },
    create: {
      userId: admin.id,
      fullName: 'Administrator Demo MediPass',
    },
  });

  return admin;
}

async function main() {
  const user = await seedDemoUser();
  const admin = await seedDemoAdmin();

  console.info('Seed demo MediPass selesai:');
  console.info(`- USER  : ${user.email}`);
  console.info(`- ADMIN : ${admin.email}`);
}

main()
  .catch((error) => {
    console.error('[SEED_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
