"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  User,
  LogOut,
  LogIn,
  UserPlus,
  LayoutDashboard,
  Menu,
  X,
  FileText,
  Search,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";

export default function MainHeader() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut({ redirect: false });
      toast({
        title: "Çıkış yapıldı",
        description: "Güvenli bir şekilde çıkış yaptınız.",
        variant: "default",
      });
      router.push("/");
      router.refresh();
    } catch (error) {
      toast({
        title: "Hata",
        description: "Çıkış yapılırken bir hata oluştu.",
        variant: "destructive",
      });
    }
  };

  const isLoading = status === "loading" || !mounted;

  return (
    <header className={`fixed top-0 z-50 w-full transition-all duration-300 ${
      isScrolled ? 'bg-black/95 backdrop-blur-sm' : 'bg-gradient-to-b from-black/80 to-transparent'
    }`}>
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex h-16 lg:h-20 items-center justify-between">
          {/* Netflix-style Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="text-red-600 font-bold text-2xl lg:text-3xl tracking-tight">
              CVFLIX
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-white hover:text-gray-300 transition-colors text-sm lg:text-base font-medium">
              Ana Sayfa
            </Link>
            <Link href="/cv" className="text-white hover:text-gray-300 transition-colors text-sm lg:text-base font-medium">
              CV Oluştur
            </Link>
            {session && (
              <Link href="/dashboard" className="text-white hover:text-gray-300 transition-colors text-sm lg:text-base font-medium">
                Dashboard
              </Link>
            )}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
              <Search className="w-5 h-5" />
            </Button>

            {/* Notifications */}
            {session && (
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                <Bell className="w-5 h-5" />
              </Button>
            )}

            {/* User Menu */}
            {isLoading ? (
              <div className="h-8 w-8 bg-gray-700 animate-pulse rounded-full" />
            ) : session ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full bg-gray-800 hover:bg-gray-700 p-0">
                    <User className="w-4 h-4 text-white" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 bg-black/95 border-gray-800">
                  <DropdownMenuLabel className="text-white">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {session.user.name || "Kullanıcı"}
                      </p>
                      <p className="text-xs leading-none text-gray-400">
                        {session.user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-gray-800" />
                  <DropdownMenuItem asChild className="text-white hover:bg-gray-800 focus:bg-gray-800">
                    <Link href="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="text-white hover:bg-gray-800 focus:bg-gray-800">
                    <Link href="/cv" className="cursor-pointer">
                      <FileText className="mr-2 h-4 w-4" />
                      CV Oluştur
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-gray-800" />
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="cursor-pointer text-red-400 hover:bg-gray-800 focus:bg-gray-800 hover:text-red-300"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Çıkış Yap
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" className="text-white hover:bg-white/10 text-sm">
                    Giriş Yap
                  </Button>
                </Link>
                <Link href="/register">
                  <Button className="bg-red-600 hover:bg-red-700 text-white text-sm px-4 py-2">
                    Kayıt Ol
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-white hover:bg-white/10"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black/95 border-t border-gray-800 py-4"
          >
            <div className="space-y-2 px-4">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block">
                <Button variant="ghost" className="w-full justify-start text-white hover:bg-gray-800">
                  Ana Sayfa
                </Button>
              </Link>
              <Link href="/cv" onClick={() => setMobileMenuOpen(false)} className="block">
                <Button variant="ghost" className="w-full justify-start text-white hover:bg-gray-800">
                  CV Oluştur
                </Button>
              </Link>

              {isLoading ? (
                <div className="h-10 w-full bg-gray-700 animate-pulse rounded-md" />
              ) : session ? (
                <>
                  <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="block">
                    <Button variant="ghost" className="w-full justify-start gap-2 text-white hover:bg-gray-800">
                      <LayoutDashboard className="w-4 h-4" />
                      Dashboard
                    </Button>
                  </Link>
                  <div className="px-3 py-2 text-sm text-white">
                    <p className="font-medium">{session.user.name || "Kullanıcı"}</p>
                    <p className="text-xs text-gray-400">{session.user.email}</p>
                  </div>
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 text-red-400 hover:bg-gray-800"
                    onClick={() => {
                      handleSignOut();
                      setMobileMenuOpen(false);
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                    Çıkış Yap
                  </Button>
                </>
              ) : (
                <div className="space-y-2">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block">
                    <Button variant="ghost" className="w-full justify-start gap-2 text-white hover:bg-gray-800">
                      <LogIn className="w-4 h-4" />
                      Giriş Yap
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="block">
                    <Button className="w-full gap-2 bg-red-600 hover:bg-red-700 text-white">
                      <UserPlus className="w-4 h-4" />
                      Kayıt Ol
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </header>
  );
}

