
import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center mb-4">
              <div className="relative w-36 h-12">
                <Image 
                  src="/logo-tiillo-white.png"
                  alt="Tiillo Logo"
                  fill
                  style={{ objectFit: 'contain' }}
                />
              </div>
            </div>
            <p className="text-gray-400 mb-6 max-w-md">
              L'application de mise en relation spécialisée dans l'hôtellerie-restauration. 
              Matching intelligent entre candidats et recruteurs.
            </p>
            <div className="space-y-2">
              <div className="flex items-center text-gray-400">
                <Mail className="w-4 h-4 mr-2" />
                <span>contact@tiillo.com</span>
              </div>
              <div className="flex items-center text-gray-400">
                <MapPin className="w-4 h-4 mr-2" />
                <span>Paris, France</span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Navigation</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Accueil
                </Link>
              </li>
              <li>
                <Link 
                  href="/fonctionnalites" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Fonctionnalités
                </Link>
              </li>
              <li>
                <Link 
                  href="/candidats" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Pour les candidats
                </Link>
              </li>
              <li>
                <Link 
                  href="/employeurs" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Pour les employeurs
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  href="/contact" 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">
            © 2024 Tiillo. Tous droits réservés.
          </p>
          <p className="text-gray-400 text-sm">
            Spécialisé dans l'hôtellerie-restauration
          </p>
        </div>
      </div>
    </footer>
  );
}
