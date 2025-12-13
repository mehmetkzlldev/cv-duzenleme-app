// CV Delete API Route
//
// DELETE /api/cv/[id]
//
// Sadece kullanıcının kendi CV'sini silebilmesini sağlar
// Session kontrolü yapılır ve CV'nin kullanıcıya ait olduğu doğrulanır

import { NextRequest, NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function DELETE(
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

    // CV'nin varlığını ve kullanıcıya ait olup olmadığını kontrol et
    const cv = await prisma.cv.findUnique({
      where: {
        id: cvId,
      },
      select: {
        id: true,
        userId: true,
        title: true,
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
          message: "Bu CV'yi silme yetkiniz yok.",
        },
        { status: 403 }
      );
    }

    // CV'yi sil
    await prisma.cv.delete({
      where: {
        id: cvId,
      },
    });

    return NextResponse.json(
      {
        message: "CV başarıyla silindi",
        deletedId: cvId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("CV deletion error:", error);
    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: error instanceof Error ? error.message : "CV silinirken bir hata oluştu",
      },
      { status: 500 }
    );
  }
}

