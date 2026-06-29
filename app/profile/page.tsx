'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { Compass, User, Trash2, MapPin, Calendar, DollarSign, Heart, Shield, Utensils, Sun, Moon, ArrowLeft, Star, Sparkles, Baby, X, Check, Clock, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface SavedProfile {
  id: string;
  traveler_type: string;
  group_size: number;
  dietary_requirements: string[];
  interests: string[];
  budget_total: number;
  vacation_type: string;
  created_at: string;
}

interface SavedTrip {
  id: string;
  title: string;
  destination_name: string;
  destination_country: string;
  start_date: string;
  end_date: string;
  num_days: number;
  created_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [countriesCount, setCountriesCount] = useState(0);
  const [activeTab, setActiveTab] = useState<'trips' | 'profiles'>('trips');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Load trips from Supabase
    const { data: tripsData } = await supabase
      .from('itineraries')
      .select('id, title, start_date, end_date, num_days, created_at, destination_id, destinations(name, country)')
      .order('created_at', { ascending: false });
    
    if (tripsData) {
      const formattedTrips: SavedTrip[] = tripsData.map((t: any) => ({
        id: t.id,
        title: t.title,
        destination_name: t.destinations?.name || 'Unbekannt',
        destination_country: t.destinations?.country || '',
        start_date: t.start_date,
        end_date: t.end_date,
        num_days: t.num_days,
        created_at: t.created_at,
      }));
      setTrips(formattedTrips);
      
      // Count unique countries
      const countries = new Set(formattedTrips.map(t => t.destination_country).filter(Boolean));
      setCountriesCount(countries.size);
    }

    // Load profiles from Supabase
    const { data: profilesData } = await supabase
      .from('user_profiles')
      .select('id, traveler_type, group_size, dietary_requirements, interests, budget_total, vacation_type, created_at')
      .order('created_at', { ascending: false });
    
    if (profilesData) {
      setProfiles(profilesData as SavedProfile[]);
    }

    setLoading(false);
  };

  const deleteTrip = async (id: string) => {
    // Delete itinerary items first
    await supabase.from('itinerary_items').delete().eq('itinerary_id', id);
    // Delete itinerary
    await supabase.from('itineraries').delete().eq('id', id);
    setShowDeleteConfirm(null);
    loadData();
  };

  const deleteProfile = async (id: string) => {
    await supabase.from('user_profiles').delete().eq('id', id);
    setShowDeleteConfirm(null);
    loadData();
  };

  const clearAllData = async () => {
    if (typeof window !== 'undefined') {
      // Delete all trips and their items
      for (const trip of trips) {
        await supabase.from('itinerary_items').delete().eq('itinerary_id', trip.id);
        await supabase.from('itineraries').delete().eq('id', trip.id);
      }
      // Delete all profiles
      for (const profile of profiles) {
        await supabase.from('user_profiles').delete().eq('id', profile.id);
      }
      loadData();
    }
  };

  const getTravelerLabel = (type: string) => {
    const map: Record<string, string> = {
      solo: 'Solo', couple: 'Paar', family: 'Familie', friends: 'Freunde', female: 'Solo (weiblich)', senior: 'Senior',
    };
    return map[type] || type;
  };

  const getVacationLabel = (type: string) => {
    const map: Record<string, string> = {
      beach: 'Strand', ski: 'Ski', hiking: 'Wandern', city: 'Städtetrip', wellness: 'Wellness', adventure: 'Abenteuer',
      family: 'Familie', romantic: 'Romantisch', cultural: 'Kulturell', shopping: 'Shopping',
    };
    return map[type] || type;
  };

  return (
    <div className="min-h-screen bg-[#faf8f5]">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-xl border-b border-[#e8e0d4] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-[#8b6f4e] font-bold text-lg">
            <div className="w-7 h-7 rounded-md bg-[#c29b5e] flex items-center justify-center">
              <Compass className="w-4 h-4 text-white" />
            </div>
            TravelBuddy
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/plan">
              <Button className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white px-6">
                <Sparkles className="w-4 h-4 mr-2" /> Neue Reise
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Profile Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-[#c29b5e] flex items-center justify-center mx-auto mb-4">
            <User className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[#3d3630] mb-2">Dein TravelBuddy Profil</h1>
          <p className="text-[#8a7e6e]">Verwalte deine Reisepläne und Einstellungen</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6 text-center">
            <div className="text-3xl font-bold text-[#c29b5e] mb-1">{trips.length}</div>
            <div className="text-sm text-[#8a7e6e]">Geplante Reisen</div>
          </div>
          <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6 text-center">
            <div className="text-3xl font-bold text-[#5a9a8a] mb-1">{countriesCount}</div>
            <div className="text-sm text-[#8a7e6e]">Länder erkundet</div>
          </div>
          <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6 text-center">
            <div className="text-3xl font-bold text-[#8b6f4e] mb-1">{profiles.length}</div>
            <div className="text-sm text-[#8a7e6e]">Gespeicherte Profile</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('trips')}
            className={`px-5 py-2.5 rounded-full font-semibold text-sm transition-all ${
              activeTab === 'trips' ? 'bg-[#c29b5e] text-white shadow-md' : 'bg-white border border-[#e8e0d4] text-[#6b5d4d] hover:border-[#c29b5e]'
            }`}
          >
            <MapPin className="w-4 h-4 inline mr-1.5" /> Meine Reisen
          </button>
          <button
            onClick={() => setActiveTab('profiles')}
            className={`px-5 py-2.5 rounded-full font-semibold text-sm transition-all ${
              activeTab === 'profiles' ? 'bg-[#c29b5e] text-white shadow-md' : 'bg-white border border-[#e8e0d4] text-[#6b5d4d] hover:border-[#c29b5e]'
            }`}
          >
            <User className="w-4 h-4 inline mr-1.5" /> Gespeicherte Profile
          </button>
        </div>

        {/* Trips Tab */}
        {activeTab === 'trips' && (
          <div className="space-y-4">
            {trips.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e8e0d4] p-10 text-center">
                <MapPin className="w-12 h-12 text-[#d4c9b8] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#3d3630] mb-2">Noch keine Reisen</h3>
                <p className="text-sm text-[#8a7e6e] mb-4">Starte deine erste Reiseplanung!</p>
                <Link href="/plan">
                  <Button className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white">
                    <Sparkles className="w-4 h-4 mr-2" /> Reise planen
                  </Button>
                </Link>
              </div>
            ) : (
              trips.map((trip) => (
                <motion.div
                  key={trip.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl border border-[#e8e0d4] p-6 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4 text-[#c29b5e]" />
                        <span className="text-sm font-medium text-[#c29b5e]">{trip.destination_name}</span>
                        <span className="text-xs text-[#a89a8a]">{trip.destination_country}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-[#3d3630] mb-1">{trip.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-[#8a7e6e]">
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(trip.start_date).toLocaleDateString('de-DE')} — {new Date(trip.end_date).toLocaleDateString('de-DE')}</span>
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {trip.num_days} Tage</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/itinerary/${trip.id}`}>
                        <Button className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white text-sm">
                          Ansehen
                        </Button>
                      </Link>
                      <button
                        onClick={() => setShowDeleteConfirm(trip.id)}
                        className="p-2 rounded-full hover:bg-[#fce8e6] text-[#c2594e] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  {showDeleteConfirm === trip.id && (
                    <div className="mt-4 p-4 bg-[#fce8e6] rounded-xl border border-[#f0c0b8]">
                      <p className="text-sm text-[#c2594e] mb-3">Bist du sicher, dass du diese Reise löschen möchtest?</p>
                      <div className="flex gap-2">
                        <button onClick={() => deleteTrip(trip.id)} className="px-4 py-2 rounded-full bg-[#c2594e] text-white text-sm font-medium hover:bg-[#b04840]">
                          <Trash2 className="w-3.5 h-3.5 inline mr-1" /> Löschen
                        </button>
                        <button onClick={() => setShowDeleteConfirm(null)} className="px-4 py-2 rounded-full bg-white text-[#6b5d4d] text-sm font-medium border border-[#e8e0d4]">
                          Abbrechen
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* Profiles Tab */}
        {activeTab === 'profiles' && (
          <div className="space-y-4">
            {profiles.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#e8e0d4] p-10 text-center">
                <User className="w-12 h-12 text-[#d4c9b8] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#3d3630] mb-2">Noch keine Profile</h3>
                <p className="text-sm text-[#8a7e6e] mb-4">Erstelle ein Reiseprofil!</p>
                <Link href="/plan">
                  <Button className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white">
                    <Sparkles className="w-4 h-4 mr-2" /> Profil erstellen
                  </Button>
                </Link>
              </div>
            ) : (
              profiles.map((profile) => (
                <motion.div
                  key={profile.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl border border-[#e8e0d4] p-6 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-grow">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-[#c29b5e]" />
                        <span className="font-semibold text-[#3d3630]">{getTravelerLabel(profile.traveler_type)}</span>
                        <span className="text-sm text-[#8a7e6e]">• {profile.group_size} Personen</span>
                      </div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {profile.dietary_requirements?.map((d) => (
                          <span key={d} className="px-2 py-1 rounded-full bg-[#f5f0e8] text-[#8b6f4e] text-xs font-medium">{d}</span>
                        ))}
                        {profile.interests?.slice(0, 4).map((i) => (
                          <span key={i} className="px-2 py-1 rounded-full bg-[#eef5f2] text-[#5a9a8a] text-xs font-medium">{i}</span>
                        ))}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[#8a7e6e]">
                        <span className="flex items-center gap-1"><DollarSign className="w-4 h-4" /> €{profile.budget_total}</span>
                        <span className="flex items-center gap-1"><Globe className="w-4 h-4" /> {getVacationLabel(profile.vacation_type)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowDeleteConfirm(profile.id)}
                      className="p-2 rounded-full hover:bg-[#fce8e6] text-[#c2594e] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {showDeleteConfirm === profile.id && (
                    <div className="mt-4 p-4 bg-[#fce8e6] rounded-xl border border-[#f0c0b8]">
                      <p className="text-sm text-[#c2594e] mb-3">Profil löschen?</p>
                      <div className="flex gap-2">
                        <button onClick={() => deleteProfile(profile.id)} className="px-4 py-2 rounded-full bg-[#c2594e] text-white text-sm font-medium hover:bg-[#b04840]">
                          <Trash2 className="w-3.5 h-3.5 inline mr-1" /> Löschen
                        </button>
                        <button onClick={() => setShowDeleteConfirm(null)} className="px-4 py-2 rounded-full bg-white text-[#6b5d4d] text-sm font-medium border border-[#e8e0d4]">
                          Abbrechen
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        )}

        {/* Clear All Data */}
        {(trips.length > 0 || profiles.length > 0) && (
          <div className="mt-10 pt-6 border-t border-[#e8e0d4] text-center">
            <button
              onClick={() => {
                if (typeof window !== 'undefined' && window.confirm('Bist du sicher? Alle deine Reisen und Profile werden gelöscht.')) {
                  clearAllData();
                }
              }}
              className="text-sm text-[#c2594e] hover:text-[#b04840] font-medium transition-colors"
            >
              <Trash2 className="w-4 h-4 inline mr-1.5" /> Alle Daten löschen
            </button>
            <p className="text-xs text-[#a89a8a] mt-2">Dies löscht alle Reisepläne und Profile aus der Datenbank.</p>
          </div>
        )}
      </div>
    </div>
  );
}
