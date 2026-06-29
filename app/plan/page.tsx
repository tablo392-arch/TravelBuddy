'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase, Destination, Activity, Restaurant } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Search, ChevronRight, ChevronLeft, Check, Utensils, Heart, Users, User, Baby, Star, Sun, Moon, DollarSign, Building, Home, Bed, Tent, Waves, Mountain, Palmtree, TreePine, Snowflake, Sparkles, X, AlertTriangle, Shield, Eye, Wind } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

/* ───  DATA ──────────────────────────────────────────── */

const travelerTypes = [
  { value: 'solo', label: 'Solo Reisende/r', icon: User, desc: 'Allein unterwegs' },
  { value: 'female', label: 'Weibliche Solo', icon: User, desc: 'Allein als Frau', flag: 'Sicherheit priorisiert' },
  { value: 'couple', label: 'Paar', icon: Heart, desc: 'Zu zweit unterwegs' },
  { value: 'family', label: 'Familie', icon: Users, desc: 'Mit Kindern' },
  { value: 'friends', label: 'Freundesgruppe', icon: Users, desc: 'Gruppe von Freunden' },
  { value: 'senior', label: 'Senior Reisende/r', icon: User, desc: '60+ Reisende' },
];

const ageRanges = [
  { value: 'children', label: 'Kinder', icon: Baby },
  { value: 'teenagers', label: 'Teenager' },
  { value: 'adults', label: 'Erwachsene' },
  { value: 'seniors', label: 'Senioren' },
  { value: 'mixed', label: 'Gemischt' },
];

const dietaryOptions = [
  { value: 'vegan', label: 'Vegan' },
  { value: 'vegetarian', label: 'Vegetarisch' },
  { value: 'halal', label: 'Halal' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'gluten-free', label: 'Glutenfrei' },
  { value: 'dairy-free', label: 'Laktosefrei' },
  { value: 'allergy-friendly', label: 'Allergie-freundlich' },
  { value: 'no-pork', label: 'Kein Schweinefleisch' },
  { value: 'no-alcohol', label: 'Kein Alkohol' },
];

const religionOptions = [
  { value: 'muslim-friendly', label: 'Muslim-freundlich', icon: Moon },
  { value: 'jewish-friendly', label: 'Jüdisch-freundlich', icon: Star },
  { value: 'christian-interests', label: 'Christliche Reiseziele', icon: Heart },
  { value: 'prayer-spaces', label: 'Gebetsräume in der Nähe', icon: Building },
  { value: 'modest-environment', label: 'Bescheidene Umgebung', icon: Shield },
];

const interestOptions = [
  { value: 'shopping', label: 'Shopping', icon: Star },
  { value: 'history', label: 'Geschichte', icon: Building },
  { value: 'art', label: 'Kunst', icon: Star },
  { value: 'sports', label: 'Sport', icon: Star },
  { value: 'food', label: 'Essen & Trinken', icon: Utensils },
  { value: 'nightlife', label: 'Nachtleben', icon: Moon },
  { value: 'nature', label: 'Natur', icon: TreePine },
  { value: 'museums', label: 'Museen', icon: Building },
  { value: 'hidden-gems', label: 'Hidden Gems', icon: Eye },
  { value: 'local-experiences', label: 'Lokale Erlebnisse', icon: Heart },
];

const vacationTypes = [
  { value: 'beach', label: 'Strand', icon: Waves },
  { value: 'ski', label: 'Ski', icon: Snowflake },
  { value: 'hiking', label: 'Wandern', icon: Mountain },
  { value: 'city', label: 'Städtetrip', icon: Building },
  { value: 'wellness', label: 'Wellness', icon: Heart },
  { value: 'adventure', label: 'Abenteuer', icon: Mountain },
  { value: 'family', label: 'Familienurlaub', icon: Users },
  { value: 'romantic', label: 'Romantisch', icon: Heart },
  { value: 'cultural', label: 'Kulturell', icon: Building },
  { value: 'shopping', label: 'Shopping', icon: Star },
];

const experienceLevels = [
  { value: 'beginner', label: 'Anfänger-Tourist', desc: 'Bekannte Highlights, einfache Navigation, sichere zentrale Gebiete', icon: Sun },
  { value: 'local', label: 'Lokaler Stil', desc: 'Hidden Gems, weniger touristische Restaurants, lokale Viertel, authentische Erlebnisse', icon: Eye },
];

const paceOptions = [
  { value: 'relaxed', label: 'Entspannt', desc: '2-3 Aktivitäten pro Tag', icon: Sun },
  { value: 'medium', label: 'Mittel', desc: '3-4 Aktivitäten pro Tag', icon: Star },
  { value: 'packed', label: 'Volles Programm', desc: '5-6 Aktivitäten pro Tag', icon: Sparkles },
];

const accommodationTypes = [
  { value: 'hotel', label: 'Hotel', icon: Building },
  { value: 'apartment', label: 'Apartment', icon: Home },
  { value: 'hostel', label: 'Hostel', icon: Bed },
  { value: 'resort', label: 'Resort', icon: Palmtree },
  { value: 'family-friendly', label: 'Familienfreundlich', icon: Users },
];

/* ───  COMPONENT ───────────────────────────────────── */

export default function PlanPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destActivities, setDestActivities] = useState<Activity[]>([]);
  const [destRestaurants, setDestRestaurants] = useState<Restaurant[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [profile, setProfile] = useState({
    traveler_type: 'solo',
    group_size: 1,
    age_range: 'adults',
    has_children: false,
    child_ages: [] as string[],
    dietary_requirements: [] as string[],
    interests: [] as string[],
    religion_needs: [] as string[],
    prayer_spaces: false,
    modest_environment: false,
    budget_total: 2000,
    budget_per_person: 2000,
    budget_food_daily: 50,
    budget_accommodation: 800,
    meals_per_day: 2,
    outdoor_dining: false,
    no_pork: false,
    no_alcohol: false,
    places_to_avoid: [] as string[],
    vacation_type: 'city',
    experience_level: 'beginner',
    pace: 'medium',
    accommodation_type: 'hotel',
    num_nights: 5,
    start_date: '',
    destination_id: '',
    design_mode: 'light',
    transport_mode: 'walking',
    max_distance_km: 10,
  });

  const [newPlaceToAvoid, setNewPlaceToAvoid] = useState('');

  useEffect(() => {
    fetchDestinations();
  }, []);

  // Prefetch activities/restaurants when a destination is selected (used for budget estimates & faster generation)
  useEffect(() => {
    const fetchForDestination = async () => {
      if (!profile.destination_id) return;
      try {
        const { data: activities } = await supabase.from('activities').select('*').eq('destination_id', profile.destination_id);
        const { data: restaurants } = await supabase.from('restaurants').select('*').eq('destination_id', profile.destination_id);
        setDestActivities(activities || []);
        setDestRestaurants(restaurants || []);
      } catch (err) {
        console.error('Prefetch error:', err);
      }
    };
    fetchForDestination();
  }, [profile.destination_id]);

  const fetchDestinations = async () => {
    const { data } = await supabase.from('destinations').select('*').order('name');
    if (data) setDestinations(data);
    setLoading(false);
  };

  const filteredDestinations = destinations.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d.tags || []).some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const toggle = (key: keyof typeof profile, value: string) => {
    const current = profile[key] as string[];
    setProfile((p) => ({
      ...p,
      [key]: current.includes(value) ? current.filter((c) => c !== value) : [...current, value],
    }));
  };

  const addPlaceToAvoid = () => {
    if (newPlaceToAvoid.trim()) {
      setProfile((p) => ({ ...p, places_to_avoid: [...p.places_to_avoid, newPlaceToAvoid.trim()] }));
      setNewPlaceToAvoid('');
    }
  };

  const removePlaceToAvoid = (place: string) => {
    setProfile((p) => ({ ...p, places_to_avoid: p.places_to_avoid.filter((pl) => pl !== place) }));
  };

  const getBookingLinks = (destination: string, nights: number, group: number, budget: number, accommodation: string) => {
    const dest = destination.replace(/\s+/g, '+');
    return {
      airbnb: `https://www.airbnb.com/s/${dest}/homes?adults=${group}`,
      booking: `https://www.booking.com/searchresults.html?ss=${dest}&nflt=price%3D`,
      check24: `https://www.check24.de/reisen/staedtereisen/`,
      skyscanner: `https://www.skyscanner.de/transport/fluge/`,
      google_hotels: `https://www.google.com/travel/hotels?q=${dest}`,
    };
  };

  const usedActivities = new Set();
  const usedRestaurants = new Set();

  const generateItinerary = async () => {
    if (!profile.destination_id || !profile.start_date) {
      alert('Bitte wähle ein Reiseziel und ein Startdatum aus.');
      return;
    }

    setGenerating(true);

    const parsePrice = (p: string | null) => {
      if (!p) return null;
      const nums = p.match(/\d+(?:[,.]\d+)?/g);
      if (!nums) return null;
      const vals = nums.map((n) => Number(n.replace(',', '.'))).filter(Boolean);
      if (!vals.length) return null;
      return vals.reduce((s, v) => s + v, 0) / vals.length;
    };

    try {
      const dest = destinations.find((d) => d.id === profile.destination_id);
      if (!dest) {
        alert('Ausgewähltes Ziel nicht gefunden.');
        return;
      }

      // Use prefetched lists when available
      const { data: activitiesFromDb } = await supabase.from('activities').select('*').eq('destination_id', dest.id);
      const { data: restaurantsFromDb } = await supabase.from('restaurants').select('*').eq('destination_id', dest.id);

      const activities = activitiesFromDb || destActivities || [];
      const restaurants = restaurantsFromDb || destRestaurants || [];

      // Filter by profile
      const filteredActivities = activities.filter((a) => {
        if (profile.interests?.length && !a.categories?.some((c: string) => profile.interests.includes(c)))
          return false;
        if (profile.vacation_type && !(a.vacation_types || []).includes(profile.vacation_type))
          return false;
        if (profile.experience_level === 'beginner' && a.is_hidden_gem)
          return false;
        if (profile.has_children && !a.is_child_friendly)
          return false;
        return true;
      });

      const filteredRestaurants = restaurants.filter((r) => {
        if (profile.dietary_requirements?.length && !r.dietary_tags?.some((d: string) => profile.dietary_requirements.includes(d)))
          return false;
        return true;
      });

      // Prepare profile object for DB (only allowed columns)
      const profileInsert = {
        traveler_type: profile.traveler_type,
        group_size: profile.group_size,
        dietary_requirements: profile.dietary_requirements,
        interests: profile.interests,
        budget_level: profile.budget_total >= 4000 ? 'luxury' : profile.budget_total >= 1500 ? 'mid' : 'budget',
        accommodation_type: profile.accommodation_type,
        num_nights: profile.num_nights,
        start_date: profile.start_date,
      };

      // Estimate activity costs and warn if over budget
      const avgActivityPrice = (() => {
        const prices = (filteredActivities.length ? filteredActivities : activities).map((a) => {
          const m = String(a.price_range || a.price || '').match(/\d+(?:[,.]\d+)?/g);
          if (!m) return null;
          const nums = m.map((n) => Number(n.replace(',', '.'))).filter(Boolean);
          return nums.length ? nums.reduce((s, v) => s + v, 0) / nums.length : null;
        }).filter(Boolean) as number[];
        if (!prices.length) return null;
        return prices.reduce((s, v) => s + v, 0) / prices.length;
      })();

      const activitySlots = profile.pace === 'relaxed' ? 2 : profile.pace === 'medium' ? 3 : 4;
      const totalActivityEstimate = avgActivityPrice ? Math.round(avgActivityPrice * activitySlots * profile.num_nights) : null;
      if (totalActivityEstimate && profile.budget_total && totalActivityEstimate > profile.budget_total) {
        const proceed = confirm(`Geschätzte Aktivitätskosten: ${totalActivityEstimate}€. Das übersteigt dein Budget (${profile.budget_total}€). Weiterfortfahren?`);
        if (!proceed) {
          return;
        }
      }

      const { data: profileData, error: profileError } = await supabase.from('user_profiles').insert(profileInsert).select().single();
      if (profileError) {
        console.error('Profile insert error:', profileError);
        alert('Fehler beim Speichern des Profils: ' + profileError.message);
        return;
      }
      if (!profileData) {
        alert('Profil konnte nicht gespeichert werden.');
        return;
      }

      // Create itinerary
      const end = new Date(profile.start_date);
      end.setDate(end.getDate() + profile.num_nights);

      const { data: itinerary, error: itineraryError } = await supabase.from('itineraries').insert({
        profile_id: profileData.id,
        destination_id: dest.id,
        title: `${profile.num_nights} Tage in ${dest.name}`,
        start_date: profile.start_date,
        end_date: end.toISOString().split('T')[0],
        num_days: profile.num_nights,
        status: 'active',
      }).select().single();

      if (itineraryError) {
        console.error('Itinerary insert error:', itineraryError);
        alert('Fehler beim Erstellen des Reiseplans: ' + itineraryError.message);
        return;
      }
      if (!itinerary) {
        alert('Reiseplan konnte nicht angelegt werden.');
        return;
      }

      // Fallback if filters remove everything: try broader queries sorted by rating
      let safeActivities = filteredActivities.length > 0 ? filteredActivities : activities;
      let safeRestaurants = filteredRestaurants.length > 0 ? filteredRestaurants : restaurants;

      if ((!safeActivities || safeActivities.length === 0) && dest.id) {
        const { data: anyActivities } = await supabase.from('activities').select('*').eq('destination_id', dest.id).order('rating', { ascending: false }).limit(50);
        safeActivities = anyActivities || [];
      }
      if ((!safeRestaurants || safeRestaurants.length === 0) && dest.id) {
        const { data: anyRestaurants } = await supabase.from('restaurants').select('*').eq('destination_id', dest.id).order('rating', { ascending: false }).limit(50);
        safeRestaurants = anyRestaurants || [];
      }

      const restaurantSlots = Math.max(1, profile.meals_per_day || 2);

      const items: any[] = [];

      const getCyclic = (list: any[], idx: number) => (list && list.length ? list[idx % list.length] : null);

      const activityTimes = (slots: number) => {
        if (slots === 2) return ['09:00 - 12:00', '15:00 - 18:00'];
        if (slots === 3) return ['09:00 - 12:00', '13:30 - 16:00', '18:00 - 20:00'];
        if (slots >= 4) return ['08:30 - 11:30', '12:30 - 15:00', '15:30 - 18:00', '19:00 - 21:00'];
        return ['09:00 - 12:00'];
      };

      const mealTimes = (meals: number) => {
        if (meals === 1) return [{ slot: '19:00 - 21:00', type: 'dinner' }];
        if (meals === 2) return [{ slot: '12:30 - 14:00', type: 'lunch' }, { slot: '19:00 - 21:00', type: 'dinner' }];
        if (meals >= 3) return [{ slot: '08:00 - 09:30', type: 'breakfast' }, { slot: '12:30 - 14:00', type: 'lunch' }, { slot: '19:00 - 21:00', type: 'dinner' }];
        return [{ slot: '12:30 - 14:00', type: 'lunch' }, { slot: '19:00 - 21:00', type: 'dinner' }];
      };

      for (let day = 1; day <= profile.num_nights; day++) {
        let sortOrder = 0;

        // Activities per day (cyclic selection if not enough)
        for (let i = 0; i < activitySlots; i++) {
          const idx = (day - 1) * activitySlots + i;
          const a = getCyclic(safeActivities, idx);
          if (a) {
            const times = activityTimes(activitySlots);
            const timeSlot = times[i] || times[0];
            const timeOfDay = i === 0 ? 'morning' : i === 1 ? 'afternoon' : 'evening';
            const priceNum = parsePrice(a.price_range || a.price || null);
            const priceText = priceNum ? `${Math.round(priceNum)}€` : (a.price_range || 'Preis unbekannt');
            items.push({
              itinerary_id: itinerary.id,
              day_number: day,
              item_type: 'activity',
              activity_id: a.id,
              title: a.name,
              description: a.description ? `${a.description}\nPreis: ${priceText}` : `Preis: ${priceText}`,
              time_slot: timeSlot,
              time_of_day: timeOfDay,
              google_maps_url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.name)}`,
              booking_links: getBookingLinks(dest.name, profile.num_nights, profile.group_size, profile.budget_total, profile.accommodation_type),
              sort_order: sortOrder++,
            });
          }
        }

        // Meals per day
        const meals = mealTimes(restaurantSlots);
        for (let m = 0; m < meals.length; m++) {
          const r = getCyclic(safeRestaurants, (day - 1) * meals.length + m);
          if (r) {
            const priceNum = parsePrice(r.price_range || r.price || null);
            const priceText = priceNum ? `${Math.round(priceNum)}€` : (r.price_range || 'Preis unbekannt');
            items.push({
              itinerary_id: itinerary.id,
              day_number: day,
              item_type: 'restaurant',
              restaurant_id: r.id,
              title: `${meals[m].type === 'lunch' ? 'Mittagessen' : meals[m].type === 'breakfast' ? 'Frühstück' : 'Abendessen'}: ${r.name}`,
              description: r.description ? `${r.description}\nPreis: ${priceText}` : `Preis: ${priceText}`,
              time_slot: meals[m].slot,
              time_of_day: meals[m].type,
              google_maps_url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name)}`,
              booking_links: getBookingLinks(dest.name, profile.num_nights, profile.group_size, profile.budget_total, profile.accommodation_type),
              sort_order: sortOrder++,
            });
          }
        }

        // Safety note always
        items.push({
          itinerary_id: itinerary.id,
          day_number: day,
          item_type: 'safety',
          title: `Sicherheit Tag ${day}`,
          description: dest.safety_notes || 'Keine besonderen Hinweise',
          time_of_day: 'daily',
          sort_order: sortOrder++,
        });
      }

      const { error } = await supabase.from('itinerary_items').insert(items);
      if (error) {
        console.error('Insert error:', error);
        alert('Fehler beim Speichern der Reiseroute: ' + error.message);
        return;
      }

      router.push(`/itinerary/${itinerary.id}`);
    } catch (err: any) {
      console.error('Generate error:', err);
      alert('Fehler beim Erzeugen des Reiseplans: ' + (err?.message || String(err)));
    } finally {
      setGenerating(false);
    }
  };

  const steps = [
    { num: 1, label: 'Profil' },
    { num: 2, label: 'Essen' },
    { num: 3, label: 'Interessen' },
    { num: 4, label: 'Ziel' },
    { num: 5, label: 'Budget & Daten' },
  ];

  const stepVariants = { hidden: { opacity: 0, x: 20 }, visible: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -20 } };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#faf8f5] via-[#f5f0e8] to-[#faf8f5]">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-[#e8e0d4]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-[#8b6f4e] font-bold text-lg">
            <div className="w-7 h-7 rounded-md bg-[#c29b5e] flex items-center justify-center">
              <Compass className="w-4 h-4 text-white" />
            </div>
            TravelBuddy
          </Link>
          <div className="flex items-center gap-2">
            {steps.map((s, i) => (
              <div key={s.num} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step === s.num ? 'bg-[#c29b5e] text-white shadow-md' : step > s.num ? 'bg-[#5a9a8a] text-white' : 'bg-[#e8e0d4] text-[#a89a8a]'
                }`}>
                  {step > s.num ? <Check className="w-4 h-4" /> : s.num}
                </div>
                <span className={`text-sm font-medium hidden md:block ${step === s.num ? 'text-[#c29b5e]' : 'text-[#a89a8a]'}`}>{s.label}</span>
                {i < steps.length - 1 && <ChevronRight className="w-4 h-4 text-[#d4c9b8]" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-28 pb-20 px-6 max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial="hidden" animate="visible" exit="exit" variants={stepVariants} transition={{ duration: 0.3 }}>
            {/* ── Step 1: Profile ── */}
            {step === 1 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <h1 className="text-3xl font-bold text-[#3d3630] mb-2">Wer bist du?</h1>
                  <p className="text-[#8a7e6e]">Damit TravelBuddy den perfekten Plan für dich macht</p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Reisestatus</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {travelerTypes.map((t) => (
                      <button key={t.value} onClick={() => setProfile((p) => ({ ...p, traveler_type: t.value, group_size: t.value === 'solo' ? 1 : t.value === 'couple' ? 2 : t.value === 'family' ? 4 : 3 }))}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${profile.traveler_type === t.value ? 'border-[#c29b5e] bg-[#f5f0e8] shadow-md' : 'border-[#e8e0d4] hover:border-[#c29b5e]'}`}>
                        <div className="flex items-center justify-between mb-2">
                          <t.icon className={`w-5 h-5 ${profile.traveler_type === t.value ? 'text-[#c29b5e]' : 'text-[#a89a8a]'}`} />
                          {t.flag && <span className="text-[10px] font-semibold text-[#c29b5e] bg-[#f5f0e8] px-2 py-0.5 rounded-full">{t.flag}</span>}
                        </div>
                        <div className="font-semibold text-sm text-[#3d3630]">{t.label}</div>
                        <div className="text-xs text-[#8a7e6e]">{t.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Gruppengröße</h3>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setProfile((p) => ({ ...p, group_size: Math.max(1, p.group_size - 1) }))} className="w-12 h-12 rounded-full border-2 border-[#e8e0d4] flex items-center justify-center text-xl font-bold hover:border-[#c29b5e] text-[#3d3630]">-</button>
                    <span className="text-3xl font-bold text-[#3d3630] w-16 text-center">{profile.group_size}</span>
                    <button onClick={() => setProfile((p) => ({ ...p, group_size: p.group_size + 1 }))} className="w-12 h-12 rounded-full border-2 border-[#e8e0d4] flex items-center justify-center text-xl font-bold hover:border-[#c29b5e] text-[#3d3630]">+</button>
                    <span className="text-sm text-[#8a7e6e]">Reisende</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Altersgruppe</h3>
                  <div className="flex flex-wrap gap-3">
                    {ageRanges.map((a) => (
                      <button key={a.value} onClick={() => setProfile((p) => ({ ...p, age_range: a.value }))}
                        className={`px-4 py-2.5 rounded-full border-2 text-sm font-medium transition-all ${profile.age_range === a.value ? 'border-[#c29b5e] bg-[#f5f0e8] text-[#c29b5e]' : 'border-[#e8e0d4] text-[#6b5d4d] hover:border-[#c29b5e]'}`}>
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[#3d3630]">Kinder dabei?</h3>
                    <Switch checked={profile.has_children} onCheckedChange={(v) => setProfile((p) => ({ ...p, has_children: v }))} />
                  </div>
                  {profile.has_children && (
                    <div className="flex flex-wrap gap-2">
                      {['0-3', '4-7', '8-12', '13-17'].map((age) => (
                        <button key={age} onClick={() => toggle('child_ages', age)}
                          className={`px-3 py-2 rounded-lg border-2 text-sm font-medium transition-all ${profile.child_ages.includes(age) ? 'border-[#c29b5e] bg-[#f5f0e8] text-[#c29b5e]' : 'border-[#e8e0d4] text-[#6b5d4d] hover:border-[#c29b5e]'}`}>
                          {age} Jahre
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Step 2: Essen ── */}
            {step === 2 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <h1 className="text-3xl font-bold text-[#3d3630] mb-2">Essen</h1>
                  <p className="text-[#8a7e6e]">Damit wir die Mahlzeiten für deine Reise planen können</p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Ernährungsweise</h3>
                  <div className="flex flex-wrap gap-3">
                    {dietaryOptions.map((d) => (
                      <button key={d.value} onClick={() => toggle('dietary_requirements', d.value)}
                        className={`px-4 py-2.5 rounded-full border-2 text-sm font-medium transition-all ${profile.dietary_requirements.includes(d.value) ? 'border-[#c29b5e] bg-[#f5f0e8] text-[#c29b5e]' : 'border-[#e8e0d4] text-[#6b5d4d] hover:border-[#c29b5e]'}`}>
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Religion & Kultur removed per request */}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[#3d3630]">Kein Schweinefleisch</h3>
                    <Switch checked={profile.no_pork} onCheckedChange={(v) => setProfile((p) => ({ ...p, no_pork: v }))} />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[#3d3630]">Kein Alkohol</h3>
                    <Switch checked={profile.no_alcohol} onCheckedChange={(v) => setProfile((p) => ({ ...p, no_alcohol: v }))} />
                  </div>
                </div>

                
              </div>
            )}

            {/* ── Step 3: Interests ── */}
            {step === 3 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <h1 className="text-3xl font-bold text-[#3d3630] mb-2">Was interessiert dich?</h1>
                  <p className="text-[#8a7e6e]">Wähle alles, was dir gefällt</p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Interessen</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {interestOptions.map((i) => (
                      <button key={i.value} onClick={() => toggle('interests', i.value)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${profile.interests.includes(i.value) ? 'border-[#c29b5e] bg-[#f5f0e8] shadow-md' : 'border-[#e8e0d4] hover:border-[#c29b5e]'}`}>
                        <i.icon className={`w-5 h-5 ${profile.interests.includes(i.value) ? 'text-[#c29b5e]' : 'text-[#a89a8a]'}`} />
                        <div className="font-semibold text-sm text-[#3d3630]">{i.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Urlaubstyp</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {vacationTypes.map((v) => (
                      <button key={v.value} onClick={() => setProfile((p) => ({ ...p, vacation_type: v.value }))}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all ${profile.vacation_type === v.value ? 'border-[#c29b5e] bg-[#f5f0e8] shadow-md' : 'border-[#e8e0d4] hover:border-[#c29b5e]'}`}>
                        <v.icon className={`w-5 h-5 ${profile.vacation_type === v.value ? 'text-[#c29b5e]' : 'text-[#a89a8a]'}`} />
                        <div className="font-semibold text-sm text-[#3d3630]">{v.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Essen planen</h3>
                  <div className="flex items-center gap-4">
                    <label className="text-sm text-[#8a7e6e]">Mahlzeiten pro Tag</label>
                    <input type="number" min={1} max={5} value={profile.meals_per_day} onChange={(e) => setProfile((p) => ({ ...p, meals_per_day: Number(e.target.value) }))}
                      className="w-20 p-2 rounded-xl border-2 border-[#e8e0d4] focus:border-[#c29b5e]" />
                    <label className="text-sm text-[#8a7e6e]">Outdoor essen?</label>
                    <Switch checked={profile.outdoor_dining} onCheckedChange={(v) => setProfile((p) => ({ ...p, outdoor_dining: v }))} />
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <label className="text-sm text-[#8a7e6e]">Transport</label>
                    <select value={profile.transport_mode} onChange={(e) => setProfile((p) => ({ ...p, transport_mode: e.target.value }))} className="p-2 rounded-xl border-2 border-[#e8e0d4]">
                      <option value="walking">Zu Fuß</option>
                      <option value="public">Öffentlicher Verkehr</option>
                      <option value="car">Auto</option>
                    </select>
                    <label className="text-sm text-[#8a7e6e]">Max. Entfernung (km)</label>
                    <input type="number" min={1} max={100} value={profile.max_distance_km} onChange={(e) => setProfile((p) => ({ ...p, max_distance_km: Number(e.target.value) }))} className="w-20 p-2 rounded-xl border-2 border-[#e8e0d4]" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Erfahrungslevel</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {experienceLevels.map((e) => (
                      <button key={e.value} onClick={() => setProfile((p) => ({ ...p, experience_level: e.value }))}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${profile.experience_level === e.value ? 'border-[#c29b5e] bg-[#f5f0e8] shadow-md' : 'border-[#e8e0d4] hover:border-[#c29b5e]'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <e.icon className={`w-5 h-5 ${profile.experience_level === e.value ? 'text-[#c29b5e]' : 'text-[#a89a8a]'}`} />
                          <span className="font-semibold text-sm text-[#3d3630]">{e.label}</span>
                        </div>
                        <p className="text-xs text-[#8a7e6e]">{e.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Tempo</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {paceOptions.map((p) => (
                      <button key={p.value} onClick={() => setProfile((p2) => ({ ...p2, pace: p.value }))}
                        className={`p-4 rounded-xl border-2 text-center transition-all ${profile.pace === p.value ? 'border-[#c29b5e] bg-[#f5f0e8] shadow-md' : 'border-[#e8e0d4] hover:border-[#c29b5e]'}`}>
                        <p.icon className={`w-5 h-5 mx-auto mb-2 ${profile.pace === p.value ? 'text-[#c29b5e]' : 'text-[#a89a8a]'}`} />
                        <div className="font-semibold text-sm text-[#3d3630]">{p.label}</div>
                        <div className="text-xs text-[#8a7e6e]">{p.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Places to avoid */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Orte, die du vermeiden möchtest</h3>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPlaceToAvoid}
                      onChange={(e) => setNewPlaceToAvoid(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addPlaceToAvoid()}
                      placeholder="z.B. Touristenfallen, bestimmte Viertel..."
                      className="flex-1 p-3 rounded-xl border-2 border-[#e8e0d4] focus:border-[#c29b5e] focus:outline-none text-sm"
                    />
                    <Button onClick={addPlaceToAvoid} className="rounded-xl bg-[#c29b5e] hover:bg-[#b08a4e] text-white">
                      <PlusIcon />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {profile.places_to_avoid.map((place) => (
                      <span key={place} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#f5f0e8] text-[#8b6f4e] text-sm font-medium">
                        {place}
                        <button onClick={() => removePlaceToAvoid(place)} className="hover:text-[#c29b5e]"><X className="w-3.5 h-3.5" /></button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 4: Destination ── */}
            {step === 4 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <h1 className="text-3xl font-bold text-[#3d3630] mb-2">Wohin willst du?</h1>
                  <p className="text-[#8a7e6e]">Suche nach Städten, Ländern oder Interessen</p>
                </div>

                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#a89a8a]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Suche nach Tokio, Paris, Strand..."
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-[#e8e0d4] focus:border-[#c29b5e] focus:outline-none text-lg bg-white"
                  />
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-64 bg-[#e8e0d4] rounded-2xl" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {filteredDestinations.map((dest) => (
                      <button
                        key={dest.id}
                        onClick={() => setProfile((p) => ({ ...p, destination_id: dest.id }))}
                        className={`relative rounded-2xl overflow-hidden aspect-[4/3] text-left transition-all ${profile.destination_id === dest.id ? 'ring-4 ring-[#c29b5e] ring-offset-2' : ''}`}
                      >
                        <img src={dest.image_url || ''} alt={dest.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-5">
                          <h3 className="text-xl font-bold text-white">{dest.name}</h3>
                          <p className="text-sm text-white/70">{dest.country}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {(dest.tags || []).slice(0, 3).map((tag: string) => (
                              <span key={tag} className="text-xs text-white/60 bg-white/10 px-2 py-0.5 rounded-full">{tag}</span>
                            ))}
                          </div>
                        </div>
                        {profile.destination_id === dest.id && (
                          <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#c29b5e] flex items-center justify-center">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* (Weather and quick estimate removed as requested) */}
              </div>
            )}

            {/* ── Step 5: Budget & Dates ── */}
            {step === 5 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <h1 className="text-3xl font-bold text-[#3d3630] mb-2">Budget & Daten</h1>
                  <p className="text-[#8a7e6e]">Damit wir realistisch planen können</p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Gesamtbudget (€)</h3>
                  <div className="flex items-center gap-4">
                    <DollarSign className="w-5 h-5 text-[#c29b5e]" />
                    <input
                      type="number"
                      value={profile.budget_total}
                      onChange={(e) => setProfile((p) => ({ ...p, budget_total: Number(e.target.value) }))}
                      className="flex-1 p-3 rounded-xl border-2 border-[#e8e0d4] focus:border-[#c29b5e] focus:outline-none text-lg font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-[#8a7e6e] mb-1 block">Budget pro Person (€)</label>
                      <input type="number" value={profile.budget_per_person} onChange={(e) => setProfile((p) => ({ ...p, budget_per_person: Number(e.target.value) }))}
                        className="w-full p-3 rounded-xl border-2 border-[#e8e0d4] focus:border-[#c29b5e] focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-sm text-[#8a7e6e] mb-1 block">Tägliches Essensbudget (€)</label>
                      <input type="number" value={profile.budget_food_daily} onChange={(e) => setProfile((p) => ({ ...p, budget_food_daily: Number(e.target.value) }))}
                        className="w-full p-3 rounded-xl border-2 border-[#e8e0d4] focus:border-[#c29b5e] focus:outline-none" />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Unterkunft</h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {accommodationTypes.map((a) => (
                      <button key={a.value} onClick={() => setProfile((p) => ({ ...p, accommodation_type: a.value }))}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all ${profile.accommodation_type === a.value ? 'border-[#c29b5e] bg-[#f5f0e8] shadow-md' : 'border-[#e8e0d4] hover:border-[#c29b5e]'}`}>
                        <a.icon className={`w-5 h-5 ${profile.accommodation_type === a.value ? 'text-[#c29b5e]' : 'text-[#a89a8a]'}`} />
                        <div className="font-semibold text-sm text-[#3d3630]">{a.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Startdatum</h3>
                  <input type="date" value={profile.start_date} onChange={(e) => setProfile((p) => ({ ...p, start_date: e.target.value }))}
                    className="w-full p-4 rounded-xl border-2 border-[#e8e0d4] focus:border-[#c29b5e] focus:outline-none text-lg"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Anzahl Nächte</h3>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setProfile((p) => ({ ...p, num_nights: Math.max(1, p.num_nights - 1) }))}
                      className="w-12 h-12 rounded-full border-2 border-[#e8e0d4] flex items-center justify-center text-xl font-bold hover:border-[#c29b5e] text-[#3d3630]">-</button>
                    <span className="text-3xl font-bold text-[#3d3630] w-16 text-center">{profile.num_nights}</span>
                    <button onClick={() => setProfile((p) => ({ ...p, num_nights: p.num_nights + 1 }))}
                      className="w-12 h-12 rounded-full border-2 border-[#e8e0d4] flex items-center justify-center text-xl font-bold hover:border-[#c29b5e] text-[#3d3630]">+</button>
                    <span className="text-sm text-[#8a7e6e]">Nächte</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-[#3d3630]">Design</h3>
                  <div className="flex gap-3">
                    <button onClick={() => setProfile((p) => ({ ...p, design_mode: 'light' }))}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${profile.design_mode === 'light' ? 'border-[#c29b5e] bg-[#f5f0e8] text-[#c29b5e]' : 'border-[#e8e0d4] text-[#6b5d4d]'}`}>
                      <Sun className="w-4 h-4" /> Hell
                    </button>
                    <button onClick={() => setProfile((p) => ({ ...p, design_mode: 'dark' }))}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 transition-all ${profile.design_mode === 'dark' ? 'border-[#c29b5e] bg-[#f5f0e8] text-[#c29b5e]' : 'border-[#e8e0d4] text-[#6b5d4d]'}`}>
                      <Moon className="w-4 h-4" /> Dunkel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-14 pt-6 border-t border-[#e8e0d4]">
          <button onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${step === 1 ? 'text-[#d4c9b8] cursor-not-allowed' : 'text-[#6b5d4d] hover:bg-[#f5f0e8]'}`}>
            <ChevronLeft className="w-4 h-4" /> Zurück
          </button>

          {step < 5 ? (
            <Button onClick={() => setStep(step + 1)} className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white px-8 h-12 font-semibold">
              Weiter <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={generateItinerary} disabled={generating}
              className="rounded-full bg-[#c29b5e] hover:bg-[#b08a4e] text-white px-8 h-12 font-semibold">
              {generating ? (
                <><Sparkles className="w-4 h-4 mr-2 animate-spin" /> Generiere Plan...</>
              ) : (
                <><Sparkles className="w-4 h-4 mr-2" /> Reiseplan erstellen</>
              )}
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
