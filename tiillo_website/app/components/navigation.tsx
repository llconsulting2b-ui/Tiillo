
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleDownloadClick = () => {
    toast.success("Redirection vers l'App Store iOS", {
      description: "Téléchargement de Tiillo MarketJob"
    });
  };

  const menuItems = [
    { href: "/", label: "Accueil" },
    { href: "/fonctionnalites", label: "Fonctionnalités" },
    { href: "/candidats", label: "Candidats" },
    { href: "/employeurs", label: "Employeurs" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-lg shadow-lg"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 sm:h-24">
          {/* Logo */}
          <Link href="/" className="flex items-center mr-8">
            <div className="relative w-24 h-8 sm:w-36 sm:h-12">
              <Image 
                src={scrolled ? "/logo-tiillo.png" : "/logo-tiillo-white.png"}
                alt="Tiillo Logo"
                fill
                style={{ objectFit: 'contain' }}
                priority
              />
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-8">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-orange-400 ${
                  pathname === item.href
                    ? "text-orange-400"
                    : scrolled
                    ? "text-gray-700"
                    : "text-white drop-shadow-md font-medium"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Button 
              className="gradient-orange text-white hover:opacity-90 shadow-lg"
              size="sm"
              onClick={handleDownloadClick}
            >
              Télécharger l'app
            </Button>
            <Link href="/candidat/connexion">
              <Button 
                variant="outline"
                size="sm"
                className="border-blue-600 text-blue-600 hover:bg-blue-50"
              >
                Candidat
              </Button>
            </Link>
            <Link href="/etablissement/connexion">
              <Button 
                variant="outline"
                size="sm"
                className="border-green-600 text-green-600 hover:bg-green-50"
              >
                Établissement
              </Button>
            </Link>
            <Link href="/admin/login">
              <Button 
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-gray-900"
              >
                Admin
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className={`lg:hidden transition-colors ${
              scrolled 
                ? "text-gray-700 hover:text-gray-900" 
                : "text-white hover:text-orange-400 drop-shadow-md"
            }`}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white/95 backdrop-blur-lg border-t"
          >
            <div className="px-4 py-4 space-y-3">
              {menuItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`block py-2 text-base font-medium transition-colors hover:text-orange-600 ${
                    pathname === item.href
                      ? "text-orange-600"
                      : "text-gray-700"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-4 space-y-3">
                <Button 
                  className="gradient-orange text-white hover:opacity-90 w-full shadow-lg"
                  onClick={() => {
                    setIsOpen(false);
                    handleDownloadClick();
                  }}
                >
                  Télécharger l'app
                </Button>
                <Link href="/candidat/connexion" onClick={() => setIsOpen(false)}>
                  <Button 
                    variant="outline"
                    className="border-blue-600 text-blue-600 hover:bg-blue-50 w-full"
                  >
                    Connexion Candidat
                  </Button>
                </Link>
                <Link href="/etablissement/connexion" onClick={() => setIsOpen(false)}>
                  <Button 
                    variant="outline"
                    className="border-green-600 text-green-600 hover:bg-green-50 w-full"
                  >
                    Connexion Établissement
                  </Button>
                </Link>
                <Link href="/admin/login" onClick={() => setIsOpen(false)}>
                  <Button 
                    variant="ghost"
                    className="text-gray-600 hover:text-gray-900 w-full"
                  >
                    Admin
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
