import { connection } from 'next/server';
import QRCode from 'qrcode';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireUser, authErrorResponse } from '@/lib/auth';
import {
  QR_FIELDS,
  QR_FIELD_KEYS,
  generateQrToken,
  resolveStoredQrToken,
  buildQrPublicUrl,
  normalizeQrFieldSettingsMap,
} from '@/lib/qr';

const settingsShape = Object.fromEntries(
  QR_FIELD_KEYS.map((key) => [key, z.boolean()])
);

const updateSettingsSchema = z.object({
  settings: z.object(settingsShape).strict('Terdapat kunci pengaturan privasi yang tidak dikenal.'),
});

const postQrSchema = z.object({
  action: z
    .enum(['generate', 'rotate', 'revoke'], {
      error: 'Aksi QR tidak valid. Gunakan generate, rotate, atau revoke.',
    })
    .default('generate'),
});

function resolveRequestOrigin(request) {
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (envUrl) {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // Lanjut ke fallback origin request
    }
  }
  try {
    const parsed = new URL(request.url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
    return 'http://localhost:3000';
  } catch {
    return 'http://localhost:3000';
  }
}

async function buildQrPayload(qrRecord, origin) {
  if (!qrRecord) {
    return null;
  }

  const rawToken = resolveStoredQrToken(qrRecord);
  if (!rawToken) {
    return null;
  }

  const publicUrl = buildQrPublicUrl(rawToken, origin);
  const qrDataUrl = await QRCode.toDataURL(publicUrl, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });

  return {
    id: qrRecord.id,
    isActive: qrRecord.isActive,
    createdAt: qrRecord.createdAt,
    publicUrl,
    qrDataUrl,
  };
}

export async function GET(request) {
  await connection();

  try {
    const session = await requireUser();
    const origin = resolveRequestOrigin(request);

    const [activeQr, fieldSettings, profile, primaryContact, logs] = await Promise.all([
      prisma.qrAccess.findFirst({
        where: {
          userId: session.userId,
          isActive: true,
          revokedAt: null,
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          token: true,
          isActive: true,
          createdAt: true,
        },
      }),
      prisma.qrFieldSetting.findMany({
        where: { userId: session.userId },
        select: {
          fieldKey: true,
          isEnabled: true,
          updatedAt: true,
        },
      }),
      prisma.profile.findUnique({
        where: { userId: session.userId },
        select: {
          fullName: true,
          bloodType: true,
        },
      }),
      prisma.emergencyContact.findFirst({
        where: { userId: session.userId },
        orderBy: { createdAt: 'asc' },
        select: {
          phone: true,
        },
      }),
      prisma.qrAccessLog.findMany({
        where: {
          qrAccess: {
            userId: session.userId,
          },
        },
        orderBy: { accessedAt: 'desc' },
        take: 5,
        select: {
          id: true,
          accessedAt: true,
          event: true,
        },
      }),
    ]);

    const qr = await buildQrPayload(activeQr, origin);
    const settings = normalizeQrFieldSettingsMap(fieldSettings);

    return Response.json(
      {
        qr,
        settings,
        fields: QR_FIELDS,
        profileSummary: {
          fullName: profile?.fullName ?? null,
          bloodType: profile?.bloodType ?? null,
          primaryContactPhone: primaryContact?.phone ?? null,
        },
        logs,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[QR_GET_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memuat data QR Code.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function PUT(request) {
  try {
    const session = await requireUser();

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: 'Format data permintaan tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Pengaturan privasi QR tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { settings } = parsed.data;

    await prisma.$transaction(
      QR_FIELD_KEYS.map((fieldKey) =>
        prisma.qrFieldSetting.upsert({
          where: {
            userId_fieldKey: {
              userId: session.userId,
              fieldKey,
            },
          },
          update: {
            isEnabled: settings[fieldKey] === true,
          },
          create: {
            userId: session.userId,
            fieldKey,
            isEnabled: settings[fieldKey] === true,
          },
        })
      )
    );

    const updatedRows = await prisma.qrFieldSetting.findMany({
      where: { userId: session.userId },
      select: { fieldKey: true, isEnabled: true },
    });

    return Response.json(
      {
        message: 'Pengaturan privasi QR berhasil disimpan.',
        settings: normalizeQrFieldSettingsMap(updatedRows),
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[QR_PUT_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal menyimpan pengaturan privasi QR.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(request) {
  try {
    const session = await requireUser();
    const origin = resolveRequestOrigin(request);

    let body = {};
    const contentLength = request.headers.get('content-length');
    if (contentLength && Number(contentLength) > 0) {
      try {
        body = await request.json();
      } catch {
        return Response.json(
          { error: 'Format data permintaan tidak valid.' },
          { status: 400, headers: { 'Cache-Control': 'no-store' } }
        );
      }
    }

    const parsed = postQrSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Aksi QR tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { action } = parsed.data;
    const now = new Date();

    if (action === 'revoke') {
      const revoked = await prisma.$transaction(async (tx) => {
        return tx.qrAccess.updateMany({
          where: {
            userId: session.userId,
            isActive: true,
          },
          data: {
            isActive: false,
            revokedAt: now,
          },
        });
      });

      if (revoked.count === 0) {
        return Response.json(
          { error: 'Tidak ada QR Code aktif untuk dinonaktifkan.' },
          { status: 404, headers: { 'Cache-Control': 'no-store' } }
        );
      }

      return Response.json(
        {
          message: 'QR Code berhasil dinonaktifkan. Kode QR sebelumnya sudah tidak berlaku.',
          qr: null,
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (action === 'rotate') {
      const rotatedRecord = await prisma.$transaction(async (tx) => {
        await tx.qrAccess.updateMany({
          where: {
            userId: session.userId,
            isActive: true,
          },
          data: {
            isActive: false,
            revokedAt: now,
          },
        });

        const newToken = generateQrToken();
        return tx.qrAccess.create({
          data: {
            userId: session.userId,
            token: newToken,
            isActive: true,
          },
          select: {
            id: true,
            token: true,
            isActive: true,
            createdAt: true,
          },
        });
      });

      const qr = await buildQrPayload(rotatedRecord, origin);

      return Response.json(
        {
          message: 'QR Code berhasil diperbarui. Kode QR lama sudah dicabut dan tidak berlaku lagi.',
          qr,
        },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // action === 'generate': aturan bisnis maksimal 1 QR aktif per akun
    const createdOrConflict = await prisma.$transaction(async (tx) => {
      const existingActive = await tx.qrAccess.findFirst({
        where: {
          userId: session.userId,
          isActive: true,
          revokedAt: null,
        },
        select: { id: true },
      });

      if (existingActive) {
        return { conflict: true };
      }

      const token = generateQrToken();
      const created = await tx.qrAccess.create({
        data: {
          userId: session.userId,
          token,
          isActive: true,
        },
        select: {
          id: true,
          token: true,
          isActive: true,
          createdAt: true,
        },
      });

      return { conflict: false, qrRecord: created };
    });

    if (createdOrConflict.conflict) {
      return Response.json(
        { error: 'Anda sudah memiliki QR Code aktif. Gunakan fitur Perbarui QR untuk mengganti kode.' },
        { status: 409, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const qr = await buildQrPayload(createdOrConflict.qrRecord, origin);

    return Response.json(
      {
        message: 'QR Code darurat berhasil dibuat.',
        qr,
      },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[QR_POST_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal membuat QR Code darurat.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
