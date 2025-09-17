
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import StatsSection from "@/components/stats-section";
import FeaturesGrid from "@/components/features-grid";
import Footer from "@/components/footer";
import { AppStoreButtons } from "@/components/cta-buttons";

export default function HomePage() {
  return (
    <main>
      <Navigation />
      
      <HeroSection
        title="Le recrutement HCR réinventé"
        subtitle="Application Mobile Disponible"
        description="Matching intelligent entre candidats et recruteurs spécialisé dans l'hôtellerie-restauration. Fini les recherches sur des plateformes généralistes qui ne comprennent pas votre secteur."
        backgroundImage="https://thumbs.dreamstime.com/b/busy-working-day-professional-team-restaurant-chef-his-two-young-assistants-cooking-modern-kitchen-busy-working-day-busy-142691324.jpg"
        showAppButtons={true}
      />

      <StatsSection />
      
      <FeaturesGrid />

      {/* CTA Section */}
      <section className="py-16 lg:py-24 gradient-orange">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Rejoignez la révolution du recrutement HCR
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Plus de 10 000 professionnels nous font déjà confiance
          </p>
          <AppStoreButtons />
        </div>
      </section>

      <Footer />
    </main>
  );
}
