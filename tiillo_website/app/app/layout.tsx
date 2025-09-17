
import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Tiillo - L'app de recrutement spécialisée hôtellerie-restauration",
  description: "Matching intelligent entre candidats et recruteurs dans l'hôtellerie-restauration. Trouvez le job ou le candidat parfait en quelques clics.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
