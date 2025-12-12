"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useDebounce } from "@/lib/hooks/useDebounce";

export default function DashboardFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [language, setLanguage] = useState(searchParams.get("lang") || "all");
  const [style, setStyle] = useState(searchParams.get("style") || "all");
  const [favoriteOnly, setFavoriteOnly] = useState(searchParams.get("favorite") === "1");

  const debouncedSearch = useDebounce(searchQuery, 500);

  useEffect(() => {
    const params = new URLSearchParams();
    
    if (debouncedSearch.trim()) {
      params.set("q", debouncedSearch.trim());
    }
    if (language !== "all") {
      params.set("lang", language);
    }
    if (style !== "all") {
      params.set("style", style);
    }
    if (favoriteOnly) {
      params.set("favorite", "1");
    }

    const queryString = params.toString();
    router.push(queryString ? `/dashboard?${queryString}` : "/dashboard", { scroll: false });
  }, [debouncedSearch, language, style, favoriteOnly, router]);

  const clearFilters = () => {
    setSearchQuery("");
    setLanguage("all");
    setStyle("all");
    setFavoriteOnly(false);
    router.push("/dashboard", { scroll: false });
  };

  const hasActiveFilters = language !== "all" || style !== "all" || favoriteOnly || searchQuery.trim() !== "";

  return (
    <div className="space-y-4">
      {/* Arama */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="CV'lerde ara (başlık, hedef pozisyon, içerik)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filtreler */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Dil Filtresi */}
        <div className="space-y-2">
          <Label htmlFor="language-filter">Dil</Label>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger id="language-filter">
              <SelectValue placeholder="Tümü" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tümü</SelectItem>
              <SelectItem value="tr">Türkçe</SelectItem>
              <SelectItem value="en">İngilizce</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Style Filtresi */}
        <div className="space-y-2">
          <Label htmlFor="style-filter">Stil</Label>
          <Select value={style} onValueChange={setStyle}>
            <SelectTrigger id="style-filter">
              <SelectValue placeholder="Tümü" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tümü</SelectItem>
              <SelectItem value="corporate">Kurumsal</SelectItem>
              <SelectItem value="creative">Yaratıcı</SelectItem>
              <SelectItem value="minimal">Minimal</SelectItem>
              <SelectItem value="startup">Startup</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Favori Toggle */}
        <div className="space-y-2">
          <Label htmlFor="favorite-filter">Filtreler</Label>
          <div className="flex items-center gap-2 h-10 px-3 border rounded-md">
            <input
              type="checkbox"
              id="favorite-filter"
              checked={favoriteOnly}
              onChange={(e) => setFavoriteOnly(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300"
            />
            <Label htmlFor="favorite-filter" className="cursor-pointer flex-1">
              Sadece favoriler
            </Label>
          </div>
        </div>
      </div>

      {/* Aktif Filtreler ve Temizle */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted-foreground">Aktif filtreler:</span>
          {searchQuery && (
            <Badge variant="secondary" className="gap-1">
              Arama: {searchQuery}
              <button onClick={() => setSearchQuery("")} className="ml-1">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {language !== "all" && (
            <Badge variant="secondary" className="gap-1">
              Dil: {language === "tr" ? "Türkçe" : "İngilizce"}
              <button onClick={() => setLanguage("all")} className="ml-1">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {style !== "all" && (
            <Badge variant="secondary" className="gap-1">
              Stil: {style}
              <button onClick={() => setStyle("all")} className="ml-1">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {favoriteOnly && (
            <Badge variant="secondary" className="gap-1">
              Favoriler
              <button onClick={() => setFavoriteOnly(false)} className="ml-1">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-auto py-1">
            Tümünü Temizle
          </Button>
        </div>
      )}
    </div>
  );
}

