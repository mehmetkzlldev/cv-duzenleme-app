// CV Tags API Route
//
// PATCH /api/cv/[id]/tags
//
// CV'nin tag listesini günceller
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

    // Request body'yi parse et
    let body: { tags: string[] };
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        {
          error: "Bad Request",
          message: "Geçersiz JSON formatı",
        },
        { status: 400 }
      );
    }

    // Tags validation
    if (!Array.isArray(body.tags)) {
      return NextResponse.json(
        {
          error: "Bad Request",
          message: "tags bir array olmalıdır",
        },
        { status: 400 }
      );
    }

    // Tag'leri temizle (boş, çok kısa veya sadece boşluk olanları filtrele)
    const cleanedTags = body.tags
      .map((tag) => tag.trim())
      .filter((tag) => tag.length >= 1 && tag.length <= 30)
      .slice(0, 10); // Max 10 tag

    // CV'nin varlığını ve kullanıcıya ait olup olmadığını kontrol et
    const cv = await prisma.cv.findUnique({
      where: {
        id: cvId,
      },
      select: {
        id: true,
        userId: true,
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

    // CV'yi güncelle
    const updatedCv = await prisma.cv.update({
      where: {
        id: cvId,
        userId: session.user.id, // Güvenlik için tekrar kontrol
      },
      data: {
        tags: JSON.stringify(cleanedTags),
      },
      select: {
        id: true,
        tags: true,
      },
    });

    return NextResponse.json(
      {
        message: "Tag'ler başarıyla güncellendi",
        tags: JSON.parse(updatedCv.tags),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("CV tags update error:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: error instanceof Error ? error.message : "Tag'ler güncellenirken bir hata oluştu",
      },
      { status: 500 }
    );
  }
}

