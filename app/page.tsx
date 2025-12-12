"use client";

import { motion } from "framer-motion";
import { Sparkles, FileText, Zap, ArrowRight, GraduationCap, CheckCircle2, Rocket } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
  hover: {
    scale: 1.05,
    y: -5,
    transition: {
      duration: 0.2,
    },
  },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 relative overflow-hidden">
      {/* Gradient Overlay for better text readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12 md:py-20">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-7xl mx-auto"
        >
          {/* Hero Section */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16 md:mb-24">
            {/* Left Column - Text Content */}
            <motion.div
              variants={itemVariants}
              className="text-center lg:text-left space-y-6"
            >
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                className="flex justify-center lg:justify-start"
              >
                <Badge variant="secondary" className="text-sm px-4 py-1.5 bg-white/20 backdrop-blur-sm text-white border-white/30">
                  <Sparkles className="w-3 h-3 mr-2" />
                  Groq AI Powered
                </Badge>
              </motion.div>

              {/* Main Title */}
              <motion.h1
                variants={itemVariants}
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight"
              >
                <span className="text-white">Ücretsiz</span>
                <br />
                <span className="bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">
                  AI CV Generator
                </span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                variants={itemVariants}
                className="text-lg md:text-xl lg:text-2xl text-white/90 leading-relaxed max-w-2xl"
              >
                Üniversite öğrencileri ve yeni mezunlar için
                <br />
                <span className="font-semibold text-white">tek tıkla profesyonel CV</span>
              </motion.p>

              {/* CTA Button */}
              <motion.div
                variants={itemVariants}
                className="pt-4 flex justify-center lg:justify-start"
              >
                <Link href="/cv">
                  <Button
                    size="lg"
                    className="text-lg px-8 py-7 bg-white text-blue-600 hover:bg-white/90 font-semibold rounded-full shadow-2xl hover:shadow-white/20 transition-all duration-300 group"
                  >
                    CV Oluşturmaya Başla
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </motion.div>

              {/* Trust Indicators */}
              <motion.div
                variants={itemVariants}
                className="flex flex-wrap items-center gap-4 justify-center lg:justify-start pt-4"
              >
                <div className="flex items-center gap-2 text-white/80">
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                  <span className="text-sm md:text-base">Tamamen Ücretsiz</span>
                </div>
                <div className="flex items-center gap-2 text-white/80">
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                  <span className="text-sm md:text-base">Kayıt Gerektirmez</span>
                </div>
                <div className="flex items-center gap-2 text-white/80">
                  <CheckCircle2 className="w-5 h-5 text-green-300" />
                  <span className="text-sm md:text-base">Anında Oluştur</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Column - Feature Cards */}
            <motion.div
              variants={containerVariants}
              className="space-y-6"
            >
              {/* Feature Card 1 */}
              <motion.div variants={cardVariants} whileHover="hover">
                <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                        <GraduationCap className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        Ücretsiz
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">Ücretsiz & Öğrenci Dostu</CardTitle>
                    <CardDescription className="text-base mt-2">
                      Hiçbir ücret ödemeden, sınırsız sayıda profesyonel CV oluşturun. 
                      Öğrenciler ve yeni mezunlar için özel olarak tasarlandı.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>

              {/* Feature Card 2 */}
              <motion.div variants={cardVariants} whileHover="hover">
                <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        ATS
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">ATS Uyumlu CV Metni</CardTitle>
                    <CardDescription className="text-base mt-2">
                      Applicant Tracking System'ler tarafından kolayca okunabilen, 
                      profesyonel ve standart formatta CV'ler oluşturun.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>

              {/* Feature Card 3 */}
              <motion.div variants={cardVariants} whileHover="hover">
                <Card className="bg-white/95 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg">
                        <Rocket className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                        Hızlı
                      </Badge>
                    </div>
                    <CardTitle className="text-xl">Groq ile Hızlı ve Akıllı</CardTitle>
                    <CardDescription className="text-base mt-2">
                      En gelişmiş AI teknolojisi ile saniyeler içinde kişiselleştirilmiş 
                      ve profesyonel CV'nizi hazırlayın.
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom Feature Grid (Mobile - Alternative Layout) */}
          <motion.div
            variants={containerVariants}
            className="grid md:grid-cols-3 gap-6 mt-12 lg:hidden"
          >
            <motion.div variants={cardVariants}>
              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 transition-all duration-300">
                <CardHeader className="text-center">
                  <GraduationCap className="w-10 h-10 mx-auto mb-4 text-yellow-300" />
                  <CardTitle className="text-white">Ücretsiz</CardTitle>
                  <CardDescription className="text-white/80">
                    Tamamen ücretsiz, sınırsız kullanım
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div variants={cardVariants}>
              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 transition-all duration-300">
                <CardHeader className="text-center">
                  <FileText className="w-10 h-10 mx-auto mb-4 text-pink-300" />
                  <CardTitle className="text-white">ATS Uyumlu</CardTitle>
                  <CardDescription className="text-white/80">
                    Tüm ATS sistemleri ile uyumlu
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div variants={cardVariants}>
              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 transition-all duration-300">
                <CardHeader className="text-center">
                  <Rocket className="w-10 h-10 mx-auto mb-4 text-purple-300" />
                  <CardTitle className="text-white">Hızlı</CardTitle>
                  <CardDescription className="text-white/80">
                    Saniyeler içinde CV hazır
                  </CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
