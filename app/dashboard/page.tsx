// Dashboard Page - Netflix-style CV Management
//
// Server Component - Session kontrolü ile korumalı sayfa
// Netflix-style layout with CV rows and cards

import { redirect } from "next/navigation";
import Link from "next/link";
import { getAuthSession } from "@/lib/auth-server";
import { prisma } from "@/lib/prisma";
import { Plus, Star, Clock, TrendingUp, Search, Filter, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import CvList from "@/components/dashboard/CvList";
import DashboardFilters from "@/components/dashboard/DashboardFilters";

interface SearchParams {
  q?: string;
  lang?: string;
  style?: string;
  favorite?: string;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const session = await getAuthSession();

  // Giriş yapmamış kullanıcıları login sayfasına yönlendir
  if (!session) {
    redirect("/login");
  }

  const userName = session.user.name || session.user.email?.split("@")[0] || "Kullanıcı";

  // Filtre parametrelerini al
  const searchQuery = searchParams.q?.trim() || "";
  const languageFilter = searchParams.lang || "all";
  const styleFilter = searchParams.style || "all";
  const favoriteOnly = searchParams.favorite === "1";

  // Prisma where koşulu oluştur
  const where: any = {
    userId: session.user.id,
  };

  // Arama filtresi (title, targetRole veya generatedText içinde)
  if (searchQuery) {
    where.OR = [
      { title: { contains: searchQuery } },
      { targetRole: { contains: searchQuery } },
      { generatedText: { contains: searchQuery } },
    ];
  }

  // Dil filtresi
  if (languageFilter !== "all") {
    where.language = languageFilter;
  }

  // Style filtresi
  if (styleFilter !== "all") {
    where.style = styleFilter;
  }

  // Favori filtresi
  if (favoriteOnly) {
    where.isFavorite = true;
  }

  // Kullanıcının CV'lerini çek
  const cvs = await prisma.cv.findMany({
    where,
    orderBy: [
      { isFavorite: "desc" }, // Önce favoriler
      { createdAt: "desc" }, // Sonra en yeni
    ],
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      language: true,
      style: true,
      targetRole: true,
      tags: true,
      isFavorite: true,
    },
  });

  // Parse tags from JSON string to array
  const parsedCvs = cvs.map(cv => ({
    ...cv,
    tags: cv.tags ? JSON.parse(cv.tags) : [],
  }));

  // Separate favorites and recent
  const favorites = parsedCvs.filter(cv => cv.isFavorite);
  const recent = parsedCvs.filter(cv => !cv.isFavorite).slice(0, 10);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Welcome back, <span className="text-red-600">{userName}</span>
            </h1>
            <p className="text-xl text-gray-400 mb-8">
              Your CV collection awaits. Create, manage, and perfect your professional documents.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/cv">
                <Button className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg font-semibold rounded-lg flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Create New CV
                </Button>
              </Link>
              <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800 px-8 py-4 text-lg">
                <Search className="w-5 h-5 mr-2" />
                Browse All
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CV Rows */}
      <div className="pb-20">
        {/* Favorites Row */}
        {favorites.length > 0 && (
          <section className="py-8">
            <div className="container mx-auto px-4">
              <div className="flex items-center gap-4 mb-6">
                <Star className="w-8 h-8 text-yellow-500" />
                <h2 className="text-2xl md:text-3xl font-bold">My Favorites</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {favorites.map((cv) => (
                  <CvCard key={cv.id} cv={cv} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Recent CVs Row */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-4 mb-6">
              <Clock className="w-8 h-8 text-blue-500" />
              <h2 className="text-2xl md:text-3xl font-bold">Recent CVs</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {recent.map((cv) => (
                <CvCard key={cv.id} cv={cv} />
              ))}
            </div>
          </div>
        </section>

        {/* All CVs Section */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <TrendingUp className="w-8 h-8 text-green-500" />
                <h2 className="text-2xl md:text-3xl font-bold">All CVs</h2>
                <span className="text-gray-400">({parsedCvs.length} total)</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="border-gray-600 text-white hover:bg-gray-800">
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </Button>
                <Button variant="outline" size="sm" className="border-gray-600 text-white hover:bg-gray-800">
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>

            {parsedCvs.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Plus className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold mb-4">No CVs yet</h3>
                <p className="text-gray-400 mb-8 max-w-md mx-auto">
                  Start building your professional portfolio by creating your first CV with our AI-powered generator.
                </p>
                <Link href="/cv">
                  <Button className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-lg font-semibold rounded-lg">
                    Create Your First CV
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {parsedCvs.map((cv) => (
                  <CvCard key={cv.id} cv={cv} detailed />
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

// Netflix-style CV Card Component
function CvCard({ cv, detailed = false }: { cv: any; detailed?: boolean }) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (detailed) {
    return (
      <Link href={`/cv/${cv.id}`}>
        <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors group cursor-pointer">
          <div className="aspect-video bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center">
            <div className="text-white text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                <FileText className="w-8 h-8" />
              </div>
              <div className="text-sm font-medium">{cv.language.toUpperCase()}</div>
            </div>
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-red-400 transition-colors">
              {cv.title}
            </h3>
            <p className="text-gray-400 text-sm mb-2">{cv.targetRole}</p>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{formatDate(cv.createdAt)}</span>
              {cv.isFavorite && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
            </div>
            {cv.tags && cv.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {cv.tags.slice(0, 2).map((tag: string) => (
                  <span key={tag} className="bg-gray-700 text-xs px-2 py-1 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/cv/${cv.id}`}>
      <div className="flex-shrink-0 w-48 bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-700 transition-colors group cursor-pointer">
        <div className="aspect-video bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center">
          <FileText className="w-8 h-8 text-white" />
        </div>
        <div className="p-3">
          <h3 className="font-medium text-sm mb-1 line-clamp-2 group-hover:text-red-400 transition-colors">
            {cv.title}
          </h3>
          <p className="text-gray-400 text-xs">{cv.targetRole}</p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-500">{formatDate(cv.createdAt)}</span>
            {cv.isFavorite && <Star className="w-3 h-3 text-yellow-500 fill-current" />}
          </div>
        </div>
      </div>
    </Link>
  );
}
