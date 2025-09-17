
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import Footer from "@/components/footer";
import { Mail, Phone, MapPin, MessageSquare } from "lucide-react";

export default function ContactPage() {

  return (
    <main>
      <Navigation />
      
      <HeroSection
        title="Contactez-nous"
        subtitle="Une question ? Un projet ?"
        description="Notre équipe est là pour vous accompagner dans votre stratégie de recrutement HCR."
        backgroundImage="https://media.cntraveller.com/photos/611be7e1042ccafe9a9ad8ff/16:9/w_2560%2Cc_limit/brach_facade_europe-feb19-_yannaudic.jpg"
      />

      {/* Contact Methods */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Comment nous <span className="text-orange-600">contacter</span> ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Plusieurs canaux sont à votre disposition
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50 rounded-xl p-6 text-center hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">Email professionnel</h3>
              <p className="text-gray-600 mb-4">Écrivez-nous pour toute question</p>
              <div className="text-orange-600 font-semibold mb-2">contact@tiillo.com</div>
              <div className="text-sm text-gray-500">Réponse sous 24h</div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 text-center hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Phone className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">Support téléphonique</h3>
              <p className="text-gray-600 mb-4">Abonnés Professional & Enterprise</p>
              <div className="text-orange-600 font-semibold mb-2">+33 1 XX XX XX XX</div>
              <div className="text-sm text-gray-500">Lun-Ven 9h-18h</div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 text-center hover:bg-white hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-3">Siège social</h3>
              <p className="text-gray-600 mb-4">Nous rencontrer sur rendez-vous</p>
              <div className="text-orange-600 font-semibold mb-2">Paris, France</div>
              <div className="text-sm text-gray-500">Sur rendez-vous uniquement</div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Envoyez-nous un <span className="text-orange-600">message</span>
            </h2>
            <p className="text-xl text-gray-600">
              Contactez-nous directement par email
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-xl text-center">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Contact direct
            </h3>
            <p className="text-gray-600 mb-6">
              Pour nous contacter : <strong>contact@tiillo.com</strong>
            </p>
            <a 
              href="mailto:contact@tiillo.com?subject=Demande d'information - Tiillo MarketJob"
              className="inline-block bg-orange-600 text-white hover:bg-orange-700 px-8 py-3 rounded-lg font-semibold shadow-lg transition-colors duration-300"
            >
              Envoyer un email
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
