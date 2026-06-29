import { Plane, MapPin, Shield, Cloud, Utensils, Sparkles, ArrowRight, Heart, Search, Compass, Sun, Star, Users, Palmtree, Mountain, Waves, Building, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#faf8f5] via-[#f5f0e8] to-[#faf8f5]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-[#e8e0d4]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-[#8b6f4e] font-bold text-xl tracking-tight">
            <div className="w-8 h-8 rounded-lg bg-[#c29b5e] flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" />
            </div>
            TravelBuddy
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/plan" className="text-sm font-medium text-[#6b5d4d] hover:text-[#8b6f4e] transition-colors">
              Planen
            </Link>
            <Link href="/profile" className="text-sm font-medium text-[#6b5d4d] hover:text-[#8b6f4e] transition-colors">
              Profil
            </Link>
            <Link href="/plan">
              <Button className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white px-6 shadow-sm">
                Reise planen
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f0e8d8] text-[#8b6f4e] text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            Dein persoenlicher KI-Reiseplaner
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-[#3d3630] tracking-tight leading-[1.1] mb-6">
            Deine Reise,{" "}
            <span className="text-gradient">perfekt geplant</span>
          </h1>
          <p className="text-xl text-[#8a7e6e] max-w-2xl mx-auto mb-10 leading-relaxed">
            TravelBuddy erstellt dir einen personalisierten Reiseplan — mit Wetter, Sicherheitstipps, passenden Restaurants und echten Erlebnissen.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/plan">
              <Button size="lg" className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white px-8 h-14 text-lg font-semibold group shadow-lg shadow-[#c29b5e]/20">
                Reise planen
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/profile">
              <Button size="lg" variant="outline" className="rounded-full border-[#d4c9b8] text-[#6b5d4d] hover:bg-[#f5f0e8] px-8 h-14 text-lg font-semibold">
                Profil erstellen
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-[#3d3630] mb-3">Wie es funktioniert</h2>
            <p className="text-lg text-[#8a7e6e]">In drei Schritten zu deinem perfekten Plan</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Search, title: "Ziel suchen", desc: "Waehle aus Hunderten von Reisezielen weltweit — mit Suchfunktion und Filter." },
              { icon: Heart, title: "Vorlieben teilen", desc: "Erzaehle uns von deinem Reisestil, Budget, Essen und Interessen." },
              { icon: Sparkles, title: "Plan erhalten", desc: "TravelBuddy erstellt einen personalisierten Tagesplan mit Wetter und Sicherheit." },
            ].map((f, i) => (
              <div key={f.title} className="relative p-7 rounded-2xl border border-[#e8e0d4] bg-white hover:border-[#c29b5e] hover:shadow-lg transition-all duration-300">
                <div className="absolute -top-4 left-7 w-8 h-8 rounded-full bg-[#c29b5e] text-white flex items-center justify-center text-sm font-bold">
                  {i + 1}
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#f5f0e8] flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-[#c29b5e]" />
                </div>
                <h3 className="text-lg font-semibold text-[#3d3630] mb-2">{f.title}</h3>
                <p className="text-sm text-[#8a7e6e] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6 bg-[#f5f0e8]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-[#3d3630] mb-3">Was du bekommst</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: MapPin, title: "Personalisierte Aktivitaeten", desc: "Basierend auf deinen Interessen, deinem Reisestil und deinem Budget." },
              { icon: Utensils, title: "Passende Restaurants", desc: "Vegan, Halal, Kosher, glutenfrei — mit Bildern und Bewertungen." },
              { icon: Cloud, title: "Wetter fuer deine Reisezeit", desc: "Tagesplan passt sich an Regen, Hitze, Schnee oder Sonne an." },
              { icon: Shield, title: "Sicherheitstipps", desc: "Respektvolle Hinweise zu sicheren und weniger sicheren Gebieten." },
              { icon: Star, title: "Morgens bis Abends", desc: "Jeder Tag hat Morning, Lunch, Afternoon, Dinner und Evening." },
              { icon: Sun, title: "Flexible Plaene", desc: "Passe den Plan an — fuer langsame oder aktive Tage." },
            ].map((f) => (
              <div key={f.title} className="p-6 rounded-xl bg-white border border-[#e8e0d4] hover:border-[#c29b5e] hover:shadow-md transition-all">
                <div className="w-10 h-10 rounded-lg bg-[#f5f0e8] flex items-center justify-center mb-3">
                  <f.icon className="w-5 h-5 text-[#c29b5e]" />
                </div>
                <h3 className="font-semibold text-[#3d3630] mb-1">{f.title}</h3>
                <p className="text-sm text-[#8a7e6e]">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Preview */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-[#3d3630] mb-3">Beliebte Reiseziele</h2>
            <p className="text-lg text-[#8a7e6e]">Entdecke Orte auf der ganzen Welt</p>
          </div>
          <div className="grid md:grid-cols-4 gap-5">
            {[
              { name: "Tokyo", country: "Japan", img: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80", tags: "Kultur, Food, Shopping" },
              { name: "Barcelona", country: "Spanien", img: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=800&q=80", tags: "Strand, Kunst, Architektur" },
              { name: "Bali", country: "Indonesien", img: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80", tags: "Natur, Wellness, Abenteuer" },
              { name: "Paris", country: "Frankreich", img: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80", tags: "Romantik, Kunst, Essen" },
              { name: "Dubai", country: "VAE", img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80", tags: "Luxus, Shopping, Strand" },
              { name: "Lisbon", country: "Portugal", img: "https://images.unsplash.com/photo-1585208798174-6ced043e8f8f?auto=format&fit=crop&w=800&q=80", tags: "Food, Kultur, Sonne" },
              { name: "New York", country: "USA", img: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80", tags: "Shopping, Kultur, Food" },
              { name: "Sydney", country: "Australien", img: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=800&q=80", tags: "Strand, Natur, Stadt" },
            ].map((d) => (
              <div key={d.name} className="group relative rounded-2xl overflow-hidden aspect-[4/5] cursor-pointer hover:shadow-xl transition-all">
                <img src={d.img} alt={d.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <h3 className="text-lg font-bold text-white">{d.name}</h3>
                  <p className="text-sm text-white/70">{d.country}</p>
                  <p className="text-xs text-white/50 mt-1">{d.tags}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/plan">
              <Button size="lg" className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white px-8 h-12 font-semibold">
                Alle Reiseziele erkunden
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#e8e0d4] py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#8b6f4e] font-bold text-lg">
            <div className="w-7 h-7 rounded-md bg-[#c29b5e] flex items-center justify-center">
              <Compass className="w-4 h-4 text-white" />
            </div>
            TravelBuddy
          </div>
          <p className="text-sm text-[#a89a8a]">Dein KI-Reiseplaner. 2026 TravelBuddy.</p>
          <div className="flex gap-4 text-sm text-[#a89a8a]">
            <Link href="/plan" className="hover:text-[#8b6f4e]">Planen</Link>
            <Link href="/profile" className="hover:text-[#8b6f4e]">Profil</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
