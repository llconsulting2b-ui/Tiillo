
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Send, User, Mail, MessageSquare, Building } from "lucide-react";

export default function ContactForm() {
  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    subject: "",
    message: "",
    userType: "candidat",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-xl">
        <div className="text-center text-gray-500">Chargement du formulaire...</div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response?.ok) {
        toast.success("Message envoyé avec succès !");
        setFormData({
          name: "",
          email: "",
          company: "",
          subject: "",
          message: "",
          userType: "candidat",
        });
      } else {
        throw new Error("Erreur lors de l'envoi");
      }
    } catch (error) {
      toast.error("Erreur lors de l'envoi du message");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-2xl p-8 shadow-xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Nom complet *
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              required
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="pl-10"
              placeholder="Votre nom complet"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Email professionnel *
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className="pl-10"
              placeholder="votre@email.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Entreprise
          </label>
          <div className="relative">
            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              value={formData.company}
              onChange={(e) => handleChange("company", e.target.value)}
              className="pl-10"
              placeholder="Nom de votre entreprise"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Vous êtes *
          </label>
          <Select
            value={formData.userType}
            onValueChange={(value) => handleChange("userType", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionnez votre profil" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="candidat">Candidat</SelectItem>
              <SelectItem value="recruteur">Recruteur / RH</SelectItem>
              <SelectItem value="direction">Direction d'établissement</SelectItem>
              <SelectItem value="autre">Autre</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Sujet *
          </label>
          <Input
            required
            value={formData.subject}
            onChange={(e) => handleChange("subject", e.target.value)}
            placeholder="Objet de votre demande"
          />
        </div>

        <div className="md:col-span-2 space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Message *
          </label>
          <div className="relative">
            <MessageSquare className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <Textarea
              required
              value={formData.message}
              onChange={(e) => handleChange("message", e.target.value)}
              className="pl-10 min-h-32"
              placeholder="Décrivez votre demande en détail..."
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-between items-center">
        <p className="text-sm text-gray-600">
          * Champs obligatoires. Nous vous répondrons sous 24h.
        </p>
        
        <Button
          type="submit"
          disabled={isSubmitting}
          className="gradient-orange text-white hover:opacity-90 px-8 py-2 shadow-lg min-w-40"
        >
          {isSubmitting ? (
            "Envoi en cours..."
          ) : (
            <>
              Envoyer
              <Send className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
