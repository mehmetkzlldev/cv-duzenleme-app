// CV Public Link API Route
//
// PATCH /api/cv/[id]/public
//
// CV'nin public link durumunu yönetir
// Sadece kullanıcının kendi CV'sini güncelleyebilmesini sağlar

import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { nanoid } from "nanoid";

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getAuthSession();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          error: "Unauthorized",
          message: "Bu işlem için giriş yapmalısınız.",
        },
        { status: 401 }
      );
    }

    const cvId = params.id;

    if (!cvId) {
      return NextResponse.json(
        {
          error: "Bad Request",
          message: "CV ID gereklidir.",
        },
        { status: 400 }
      );
    }

    // Request body'yi parse et
    let body: { isPublic?: boolean };
    try {
      const text = await request.text();
      body = text ? JSON.parse(text) : {};
    } catch (parseError) {
      return NextResponse.json(
        {
          error: "Bad Request",
          message: "Geçersiz JSON formatı",
        },
        { status: 400 }
      );
    }

    // CV'nin varlığını ve kullanıcıya ait olup olmadığını kontrol et
    const cv = await prisma.cv.findUnique({
      where: {
        id: cvId,
      },
      select: {
        id: true,
        userId: true,
        isPublic: true,
        publicId: true,
      },
    });

    if (!cv) {
      return NextResponse.json(
        {
          error: "Not Found",
          message: "CV bulunamadı.",
        },
        { status: 404 }
      );
    }

    // CV'nin kullanıcıya ait olup olmadığını kontrol et
    if (cv.userId !== session.user.id) {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: "Bu CV'yi güncelleme yetkiniz yok.",
        },
        { status: 403 }
      );
    }

    // isPublic durumunu belirle
    const newIsPublic = body.isPublic !== undefined ? body.isPublic : !cv.isPublic;

    // PublicId oluştur veya temizle
    let newPublicId: string | null = cv.publicId;

    if (newIsPublic) {
      // Public yapılıyorsa, publicId yoksa oluştur
      if (!newPublicId) {
        // Benzersiz bir publicId oluştur (10 karakter)
        newPublicId = nanoid(10);
        
        // Çakışma kontrolü (çok nadir olsa da)
        let existingCv = await prisma.cv.findUnique({
          where: { publicId: newPublicId },
        });
        
        let attempts = 0;
        while (existingCv && attempts < 5) {
          newPublicId = nanoid(10);
          existingCv = await prisma.cv.findUnique({
            where: { publicId: newPublicId },
          });
          attempts++;
        }
      }
    } else {
      // Public kapatılıyorsa, publicId'yi null yap (güvenlik)
      newPublicId = null;
    }

    // CV'yi güncelle
    const updatedCv = await prisma.cv.update({
      where: {
        id: cvId,
        userId: session.user.id, // Güvenlik için tekrar kontrol
      },
      data: {
        isPublic: newIsPublic,
        publicId: newPublicId,
      },
      select: {
        id: true,
        isPublic: true,
        publicId: true,
      },
    });

    return NextResponse.json(
      {
        message: newIsPublic
          ? "Paylaşılabilir link oluşturuldu"
          : "Paylaşım kapatıldı",
        isPublic: updatedCv.isPublic,
        publicId: updatedCv.publicId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("CV public link update error:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message:
          error instanceof Error
            ? error.message
            : "Public link durumu güncellenirken bir hata oluştu",
      },
      { status: 500 }
    );
  }
}

