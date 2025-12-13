// CV Favorite API Route
//
// PATCH /api/cv/[id]/favorite
//
// CV'nin favori durumunu toggle eder
// Sadece kullanıcının kendi CV'sini güncelleyebilmesini sağlar

import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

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

    // Request body'yi parse et (opsiyonel - eğer gönderilirse kullan)
    let body: { isFavorite?: boolean } = {};
    try {
      const text = await request.text();
      if (text) {
        body = JSON.parse(text);
      }
    } catch (parseError) {
      // Body boş olabilir, sorun değil
    }

    // CV'nin varlığını ve kullanıcıya ait olup olmadığını kontrol et
    const cv = await prisma.cv.findUnique({
      where: {
        id: cvId,
      },
      select: {
        id: true,
        userId: true,
        isFavorite: true,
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

    // Toggle favorite durumu (eğer body'de isFavorite varsa onu kullan, yoksa toggle et)
    const newFavoriteStatus = body.isFavorite !== undefined ? body.isFavorite : !cv.isFavorite;

    // CV'yi güncelle
    const updatedCv = await prisma.cv.update({
      where: {
        id: cvId,
        userId: session.user.id, // Güvenlik için tekrar kontrol
      },
      data: {
        isFavorite: newFavoriteStatus,
      },
      select: {
        id: true,
        isFavorite: true,
      },
    });

    return NextResponse.json(
      {
        message: updatedCv.isFavorite ? "CV favorilere eklendi" : "CV favorilerden çıkarıldı",
        isFavorite: updatedCv.isFavorite,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("CV favorite update error:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: error instanceof Error ? error.message : "Favori durumu güncellenirken bir hata oluştu",
      },
      { status: 500 }
    );
  }
}

