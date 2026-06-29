'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { supabase, Itinerary, ItineraryItem, Destination, UserProfile } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { Compass, ArrowLeft, Calendar, Clock, Sun, Cloud, CloudRain, CloudSnow, Wind, Umbrella, Shield, AlertTriangle, Check, ExternalLink, MapPin, Star, Sparkles, RefreshCw, ChevronDown, ChevronUp, Thermometer, Droplets, Baby, Moon, Utensils, Landmark, Coffee, Home, Heart, Eye, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface DayPlan {
  day: number;
  date: string;
  items: ItineraryItem[];
}

const timeOfDayConfig = {
  morning: { icon: Sun, label: 'Morgen', color: 'text-[#c29b5e]', bg: 'bg-[#f5f0e8]', border: 'border-[#e8d5b8]' },
  lunch: { icon: Utensils, label: 'Mittagessen', color: 'text-[#5a9a8a]', bg: 'bg-[#eef5f2]', border: 'border-[#b8d8cc]' },
  afternoon: { icon: Sun, label: 'Nachmittag', color: 'text-[#c29b5e]', bg: 'bg-[#f5f0e8]', border: 'border-[#e8d5b8]' },
  dinner: { icon: Utensils, label: 'Abendessen', color: 'text-[#8b6f4e]', bg: 'bg-[#f8f0e8]', border: 'border-[#d4c9b8]' },
  evening: { icon: Moon, label: 'Abend', color: 'text-[#6b5d4d]', bg: 'bg-[#f0ece6]', border: 'border-[#c8c0b4]' },
  daily: { icon: Shield, label: 'Täglich', color: 'text-[#5a9a8a]', bg: 'bg-[#eef5f2]', border: 'border-[#b8d8cc]' },
};

function getWeatherIcon(code: number) {
  if (code === 0) return <Sun className="w-5 h-5 text-[#c29b5e]" />;
  if (code <= 3) return <Cloud className="w-5 h-5 text-[#8a7e6e]" />;
  if (code <= 48) return <Cloud className="w-5 h-5 text-[#a89a8a]" />;
  if (code <= 67) return <CloudRain className="w-5 h-5 text-[#5a9a8a]" />;
  if (code <= 77) return <CloudSnow className="w-5 h-5 text-[#7a9aaa]" />;
  if (code <= 82) return <CloudRain className="w-5 h-5 text-[#4a8a8a]" />;
  if (code <= 86) return <CloudSnow className="w-5 h-5 text-[#6a9aaa]" />;
  if (code <= 99) return <CloudRain className="w-5 h-5 text-[#6a5a9a]" />;
  return <Sun className="w-5 h-5 text-[#c29b5e]" />;
}

function getWeatherLabel(code: number) {
  if (code === 0) return 'Sonnig';
  if (code <= 3) return 'Teilweise bewölkt';
  if (code <= 48) return 'Nebel';
  if (code <= 67) return 'Regen';
  if (code <= 77) return 'Schnee';
  if (code <= 82) return 'Starker Regen';
  if (code <= 86) return 'Schneeschauer';
  if (code <= 99) return 'Gewitter';
  return 'Sonnig';
}

function getWeatherAdvice(code: number) {
  if (code <= 3) return 'Perfektes Wetter für Outdoor-Aktivitäten!';
  if (code <= 48) return 'Sicht ist etwas eingeschränkt, aber gut für Museen.';
  if (code <= 67) return 'Regen! Wir haben Indoor-Alternativen vorbereitet.';
  if (code <= 77) return 'Schnee! Warme Kleidung und Indoor-Pläne empfohlen.';
  if (code <= 82) return 'Starker Regen. Bleib in der Nähe von Überdachtem.';
  if (code <= 86) return 'Schnee! Perfekt für Winteraktivitäten.';
  if (code <= 99) return 'Gewitter! Suche Schutz in Gebäuden.';
  return 'Wunderbares Wetter für deinen Tag!';
}

export default function ItineraryPage() {
  const params = useParams();
  const id = params.id as string;
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [days, setDays] = useState<DayPlan[]>([]);
  const [activeDay, setActiveDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState<any>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleExpand = (itemId: string) => {
    const next = new Set(expandedItems);
    if (next.has(itemId)) next.delete(itemId);
    else next.add(itemId);
    setExpandedItems(next);
  };

  useEffect(() => {
    if (id) fetchItinerary();
  }, [id]);

  const fetchItinerary = async () => {
    const { data: itin } = await supabase.from('itineraries').select('*').eq('id', id).single();
    if (!itin) { setLoading(false); return; }
    setItinerary(itin);

    const { data: dest } = await supabase.from('destinations').select('*').eq('id', itin.destination_id).single();
    setDestination(dest);

    const { data: prof } = await supabase.from('user_profiles').select('*').eq('id', itin.profile_id).single();
    setProfile(prof);

    const { data: items } = await supabase.from('itinerary_items').select('*').eq('itinerary_id', id).order('day_number').order('sort_order');
    if (items) {
      const grouped: DayPlan[] = [];
      const start = new Date(itin.start_date || new Date());
      for (let i = 1; i <= (itin.num_days || 1); i++) {
        const date = new Date(start);
        date.setDate(date.getDate() + i - 1);
        grouped.push({
          day: i,
          date: date.toLocaleDateString('de-DE', { weekday: 'short', month: 'short', day: 'numeric' }),
          items: items.filter((item: ItineraryItem) => item.day_number === i),
        });
      }
      setDays(grouped);
    }
    setLoading(false);
  };

  // Fetch weather for the travel dates using the destination coordinates
  useEffect(() => {
    if (!destination?.lat || !destination?.lon || !itinerary?.start_date) return;
    const fetchWeather = async () => {
      const startDate = new Date(itinerary.start_date!);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + (itinerary.num_days || 5));
      const startStr = startDate.toISOString().split('T')[0];
      const endStr = endDate.toISOString().split('T')[0];
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${destination.lat}&longitude=${destination.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&start_date=${startStr}&end_date=${endStr}`
        );
        const data = await response.json();
        setWeather(data);
      } catch (err) {
        console.error('Weather fetch failed:', err);
      }
    };
    fetchWeather();
  }, [destination, itinerary]);

  const getDayWeather = (dayIndex: number) => {
    if (!weather?.daily) return null;
    const idx = dayIndex - 1;
    if (idx < 0 || idx >= weather.daily.time.length) return null;
    return {
      code: weather.daily.weather_code[idx],
      max: Math.round(weather.daily.temperature_2m_max[idx]),
      min: Math.round(weather.daily.temperature_2m_min[idx]),
      precip: weather.daily.precipitation_sum[idx],
    };
  };

  const regenerateDay = async (dayNum: number) => {
    setRegenerating(true);
    // Re-fetch activities and regenerate this day
    const { data: activities } = await supabase.from('activities').select('*').eq('destination_id', destination?.id);
    const { data: restaurants } = await supabase.from('restaurants').select('*').eq('destination_id', destination?.id);
    
    if (activities && restaurants) {
      // Filter logic (simplified - same as plan page)
      const filteredActivities = activities.filter((a) => {
        if ((profile?.interests?.length || 0) > 0 && !a.categories?.some((c: string) => profile?.interests?.includes(c))) return false;
        if (profile?.traveler_type === 'female' && a.safety_level === 'avoid') return false;
        if (profile?.has_children && !a.is_child_friendly) return false;
        return true;
      });
      const filteredRestaurants = restaurants.filter((r) => {
        if ((profile?.dietary_requirements?.length || 0) > 0 && !r.dietary_tags?.some((d: string) => profile?.dietary_requirements?.includes(d))) return false;
        return true;
      });
      
      // Delete old items for this day
      await supabase.from('itinerary_items').delete().eq('itinerary_id', id).eq('day_number', dayNum);
      
      // Create new items
      const newItems = [];
     const dayActivities = [];
     const dayRestaurants = [];

     for (const a of filteredActivities) {
      if (dayActivities.length >= 2) break;
      dayActivities.push(a);
     }
     for (const r of filteredRestaurants) {
      if (dayRestaurants.length >= 2) break;
      dayRestaurants.push(r);
     }
      let sortOrder = 0;
      
      if (dayActivities[0]) {
        const a = dayActivities[0];
        newItems.push({
          itinerary_id: id,
          day_number: dayNum,
          item_type: 'activity',
          activity_id: a.id,
          title: a.name,
          description: a.description,
          time_slot: '09:00 - 12:00',
          time_of_day: 'morning',
          duration: `${a.duration_hours}h`,
          image_url: a.image_url,
          weather_advice: a.indoor ? 'Gut bei jedem Wetter' : 'Bei Regen: Indoor-Alternative prüfen',
          safety_note: a.safety_level === 'safe' ? 'Sicheres Gebiet' : `Vorsichtig in ${a.address}`,
          fun_fact: a.fun_fact,
          why_fits: 'Neu generiert für dich',
          google_maps_url: a.google_maps_url,
          sort_order: sortOrder++,
        });
      }
      if (dayRestaurants[0]) {
        const r = dayRestaurants[0];
        newItems.push({
          itinerary_id: id,
          day_number: dayNum,
          item_type: 'restaurant',
          restaurant_id: r.id,
          title: `Mittagessen: ${r.name}`,
          description: r.description,
          time_slot: '12:30 - 14:00',
          time_of_day: 'lunch',
          image_url: r.image_url,
          fun_fact: r.fun_fact,
          why_fits: r.dietary_tags?.length > 0 ? `Passt zu deiner Ernährung` : 'Lokale Spezialität',
          google_maps_url: r.google_maps_url,
          sort_order: sortOrder++,
        });
      }
      if (dayActivities[1]) {
        const a = dayActivities[1];
        newItems.push({
          itinerary_id: id,
          day_number: dayNum,
          item_type: 'activity',
          activity_id: a.id,
          title: a.name,
          description: a.description,
          time_slot: '15:00 - 18:00',
          time_of_day: 'afternoon',
          duration: `${a.duration_hours}h`,
          image_url: a.image_url,
          weather_advice: a.indoor ? 'Gut bei jedem Wetter' : 'Bei Regen: Indoor-Alternative prüfen',
          safety_note: a.safety_level === 'safe' ? 'Sicheres Gebiet' : `Vorsichtig in ${a.address}`,
          fun_fact: a.fun_fact,
          why_fits: 'Neu generiert für dich',
          google_maps_url: a.google_maps_url,
          sort_order: sortOrder++,
        });
      }
      if (dayRestaurants[1]) {
        const r = dayRestaurants[1];
        newItems.push({
          itinerary_id: id,
          day_number: dayNum,
          item_type: 'restaurant',
          restaurant_id: r.id,
          title: `Abendessen: ${r.name}`,
          description: r.description,
          time_slot: '19:00 - 21:00',
          time_of_day: 'dinner',
          image_url: r.image_url,
          fun_fact: r.fun_fact,
          why_fits: r.dietary_tags?.length > 0 ? `Passt zu deiner Ernährung` : 'Lokale Spezialität',
          google_maps_url: r.google_maps_url,
          sort_order: sortOrder++,
        });
      }
      
      await supabase.from('itinerary_items').insert(newItems);
      await fetchItinerary();
    }
    setRegenerating(false);
  };

  const getItemIcon = (type: string, timeOfDay?: string | null) => {
    const config = timeOfDayConfig[(timeOfDay || 'daily') as keyof typeof timeOfDayConfig] || timeOfDayConfig.daily;
    if (type === 'activity') return <Landmark className="w-5 h-5 text-[#c29b5e]" />;
    if (type === 'restaurant') return <Utensils className="w-5 h-5 text-[#5a9a8a]" />;
    if (type === 'accommodation') return <Home className="w-5 h-5 text-[#8b6f4e]" />;
    if (type === 'safety') return <Shield className="w-5 h-5 text-[#c2594e]" />;
    return <Coffee className="w-5 h-5 text-[#a89a8a]" />;
  };

  const groupByTimeOfDay = (items: ItineraryItem[]) => {
    const groups: Record<string, ItineraryItem[]> = { morning: [], lunch: [], afternoon: [], dinner: [], evening: [], daily: [], other: [] };
    items.forEach((item) => {
      const key = item.time_of_day || 'other';
      groups[key] = groups[key] || [];
      groups[key].push(item);
    });
    return groups;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f5]">
        <div className="animate-spin w-10 h-10 border-4 border-[#c29b5e] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!itinerary || !destination) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f5]">
        <div className="text-center">
          <h2 className="text-xl font-bold text-[#3d3630] mb-2">Reiseplan nicht gefunden</h2>
          <Link href="/plan">
            <Button className="rounded-full bg-[#c29b5e] text-white mt-4">Neue Reise planen</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentDay = days.find((d) => d.day === activeDay);
  const currentDayWeather = getDayWeather(activeDay);
  const groupedItems = currentDay ? groupByTimeOfDay(currentDay.items) : {};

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
              <Button variant="outline" className="rounded-full h-9 text-sm border-[#e8e0d4] text-[#6b5d4d] hover:bg-[#f5f0e8]">
                <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Neue Reise
              </Button>
            </Link>
            <Link href="/profile">
              <Button variant="outline" className="rounded-full h-9 text-sm border-[#e8e0d4] text-[#6b5d4d] hover:bg-[#f5f0e8]">
                Profil
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="relative h-72 md:h-80 overflow-hidden">
        <img src={destination.image_url || ''} alt={destination.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-white/70 text-sm mb-2">
            <MapPin className="w-4 h-4" /> {destination.country}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">{itinerary.title}</h1>
          <div className="flex items-center gap-4 text-white/70 text-sm flex-wrap">
            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />
              {new Date(itinerary.start_date || '').toLocaleDateString('de-DE', { month: 'short', day: 'numeric' })} — {new Date(itinerary.end_date || '').toLocaleDateString('de-DE', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {itinerary.num_days} Tage</span>
            <span className="flex items-center gap-1"><Baby className="w-4 h-4" /> {profile?.traveler_type === 'family' ? 'Familie' : profile?.traveler_type === 'female' ? 'Solo (weiblich)' : profile?.traveler_type || 'Solo'}</span>
            {(profile?.dietary_requirements?.length || 0) > 0 && (
              <span className="flex items-center gap-1"><Utensils className="w-4 h-4" /> {profile?.dietary_requirements?.join(', ')}</span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left: Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Day Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((day) => {
              const dw = getDayWeather(day.day);
              return (
                <button
                  key={day.day}
                  onClick={() => setActiveDay(day.day)}
                  className={`flex-shrink-0 px-5 py-3 rounded-xl font-semibold text-sm transition-all ${
                    activeDay === day.day ? 'bg-[#c29b5e] text-white shadow-md' : 'bg-white text-[#6b5d4d] border border-[#e8e0d4] hover:border-[#c29b5e]'
                  }`}
                >
                  <div className="text-xs font-medium opacity-70">Tag {day.day}</div>
                  <div className="text-sm">{day.date}</div>
                  {dw && (
                    <div className="flex items-center gap-1 mt-1 text-xs">
                      {getWeatherIcon(dw.code)}
                      <span>{dw.max}°</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Current Day Weather Banner */}
          {currentDayWeather && (
            <div className="bg-white rounded-2xl border border-[#e8e0d4] p-5 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-[#f5f0e8] flex items-center justify-center">
                {getWeatherIcon(currentDayWeather.code)}
              </div>
              <div className="flex-grow">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-[#3d3630]">Wetter für Tag {activeDay}</span>
                  <span className="text-sm text-[#8a7e6e]">{getWeatherLabel(currentDayWeather.code)}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-[#3d3630] font-medium">{currentDayWeather.max}° / {currentDayWeather.min}°</span>
                  <span className="text-[#8a7e6e]">{currentDayWeather.precip > 0 ? `${currentDayWeather.precip}mm Niederschlag` : 'Kein Niederschlag'}</span>
                </div>
                <p className="text-sm text-[#5a9a8a] mt-1">{getWeatherAdvice(currentDayWeather.code)}</p>
              </div>
            </div>
          )}

          {/* Regenerate Day Button */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#3d3630]">Tag {activeDay} — {currentDay?.date}</h2>
            <Button
              onClick={() => regenerateDay(activeDay)}
              disabled={regenerating}
              variant="outline"
              className="rounded-full border-[#c29b5e] text-[#c29b5e] hover:bg-[#f5f0e8]"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${regenerating ? 'animate-spin' : ''}`} />
              {regenerating ? 'Generiere...' : 'Tag neu planen'}
            </Button>
          </div>

          {/* Day Items by Time of Day */}
          {currentDay && (
            <div className="space-y-6">
              {['morning', 'lunch', 'afternoon', 'dinner', 'evening', 'daily', 'other'].map((timeKey) => {
                const items = groupedItems[timeKey] || [];
                if (items.length === 0) return null;
                const config = timeOfDayConfig[timeKey as keyof typeof timeOfDayConfig] || timeOfDayConfig.daily;
                const Icon = config.icon;

                return (
                  <div key={timeKey} className="space-y-3">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${config.bg} border ${config.border} w-fit`}>
                      <Icon className={`w-4 h-4 ${config.color}`} />
                      <span className={`font-semibold text-sm ${config.color}`}>{config.label}</span>
                    </div>
                    <div className="space-y-4">
                      {items.map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white rounded-2xl border border-[#e8e0d4] overflow-hidden hover:shadow-md transition-all"
                        >
                          {/* Item Header */}
                          <div className="p-5 flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#f5f0e8] flex items-center justify-center flex-shrink-0">
                              {getItemIcon(item.item_type, item.time_of_day)}
                            </div>
                            <div className="flex-grow">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#a89a8a]">
                                  {item.item_type === 'activity' ? 'Aktivität' : item.item_type === 'restaurant' ? 'Restaurant' : item.item_type === 'safety' ? 'Sicherheit' : 'Unterkunft'}
                                </span>
                                {item.time_slot && <span className="text-xs text-[#8a7e6e]">{item.time_slot}</span>}
                              </div>
                              <h3 className="text-lg font-semibold text-[#3d3630]">{item.title}</h3>
                              {item.description && <p className="text-sm text-[#8a7e6e] mt-1 leading-relaxed">{item.description}</p>}

                              {/* Tags */}
                              <div className="flex flex-wrap gap-2 mt-3">
                                {item.weather_advice && (
                                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#eef5f2] text-[#5a9a8a] text-xs font-medium">
                                    <Cloud className="w-3 h-3" /> {item.weather_advice}
                                  </span>
                                )}
                                {item.safety_note && (
                                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${item.item_type === 'safety' ? 'bg-[#fce8e6] text-[#c2594e]' : 'bg-[#f5f0e8] text-[#8b6f4e]'}`}>
                                    <AlertTriangle className="w-3 h-3" /> {item.safety_note}
                                  </span>
                                )}
                                {item.duration && (
                                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f0ece6] text-[#6b5d4d] text-xs font-medium">
                                    <Clock className="w-3 h-3" /> {item.duration}
                                  </span>
                                )}
                                {item.why_fits && (
                                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f5f0e8] text-[#c29b5e] text-xs font-medium">
                                    <Heart className="w-3 h-3" /> {item.why_fits}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button onClick={() => toggleExpand(item.id)} className="p-1 hover:bg-[#f5f0e8] rounded-lg transition-colors">
                              {expandedItems.has(item.id) ? <ChevronUp className="w-5 h-5 text-[#a89a8a]" /> : <ChevronDown className="w-5 h-5 text-[#a89a8a]" />}
                            </button>
                          </div>

                          {/* Expanded Content */}
                          {expandedItems.has(item.id) && (
                            <div className="px-5 pb-5 space-y-4">
                              {/* Image */}
                              {item.image_url && (
                                <img src={item.image_url} alt={item.title} className="w-full h-48 object-cover rounded-xl" />
                              )}
                              {/* Fun Fact */}
                              {item.fun_fact && (
                                <div className="bg-[#f5f0e8] rounded-xl p-4 border border-[#e8e0d4]">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Sparkles className="w-4 h-4 text-[#c29b5e]" />
                                    <span className="font-semibold text-sm text-[#c29b5e]">Fun Fact</span>
                                  </div>
                                  <p className="text-sm text-[#6b5d4d]">{item.fun_fact}</p>
                                </div>
                              )}
                              {/* Google Maps */}
                              {item.google_maps_url && (
                                <a href={item.google_maps_url} target="_blank" rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#eef5f2] text-[#5a9a8a] text-sm font-medium hover:bg-[#d8e8e0] transition-colors">
                                  <MapPin className="w-4 h-4" /> Auf Google Maps ansehen
                                </a>
                              )}
                              {/* Booking Links */}
                              {item.booking_links && Object.keys(item.booking_links).length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {Object.entries(item.booking_links as Record<string, string>).map(([key, url]) => {
                                    if (!url) return null;
                                    const label = key === 'airbnb' ? 'Airbnb' : key === 'booking' ? 'Booking.com' : key === 'check24' ? 'Check24' : key === 'skyscanner' ? 'Skyscanner' : key === 'website' ? 'Website' : 'Buchen';
                                    return (
                                      <a key={key} href={url} target="_blank" rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f5f0e8] text-[#8b6f4e] text-sm font-medium hover:bg-[#e8d5b8] transition-colors">
                                        <ExternalLink className="w-3.5 h-3.5" /> {label}
                                      </a>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Sidebar */}
        <div className="space-y-6">
          {/* Safety Card */}
          <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-[#c2594e]" />
              <h3 className="font-semibold text-[#3d3630]">Sicherheit</h3>
            </div>
            <p className="text-sm text-[#6b5d4d] leading-relaxed mb-4">
              {destination.safety_notes || 'Bleib wachsam und genieße deine Reise.'}
            </p>
            {destination.areas_to_avoid && destination.areas_to_avoid.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#c2594e] uppercase tracking-wider mb-2">Vorsicht in</p>
                <div className="space-y-2">
                  {destination.areas_to_avoid.map((area, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-[#c2594e] bg-[#fce8e6] px-3 py-2 rounded-lg">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {area}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {profile?.traveler_type === 'female' && (
              <div className="mt-4 p-3 rounded-lg bg-[#f5f0e8] border border-[#e8d5b8]">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-4 h-4 text-[#c29b5e]" />
                  <span className="font-semibold text-sm text-[#8b6f4e]">Extra-Sicherheit für Solo-Reisende</span>
                </div>
                <p className="text-xs text-[#6b5d4d]">Wir priorisieren sichere Gebiete, gut beleuchtete Straßen und vertrauenswürdige Verkehrsmittel. Bei Nachtaktivitäten empfehlen wir Taxis über öffentliche Verkehrsmittel.</p>
              </div>
            )}
          </div>

          {/* Trip Info */}
          <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6">
            <h3 className="font-semibold text-[#3d3630] mb-4">Reise-Info</h3>
            <div className="space-y-3">
              {destination.currency && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#8a7e6e]">Währung</span>
                  <span className="font-medium text-[#3d3630]">{destination.currency}</span>
                </div>
              )}
              {destination.language && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#8a7e6e]">Sprache</span>
                  <span className="font-medium text-[#3d3630]">{destination.language}</span>
                </div>
              )}
              <div className="border-t border-[#e8e0d4] pt-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#8a7e6e]">Dauer</span>
                  <span className="font-medium text-[#3d3630]">{itinerary.num_days} Tage</span>
                </div>
                {profile?.budget_total && (
                  <div className="flex items-center justify-between text-sm mt-2">
                    <span className="text-[#8a7e6e]">Budget</span>
                    <span className="font-medium text-[#3d3630]">€{profile.budget_total}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Links */}
          <div className="bg-white rounded-2xl border border-[#e8e0d4] p-6">
            <h3 className="font-semibold text-[#3d3630] mb-4">Buchen</h3>
            <div className="space-y-2">
              {[
                { name: 'Airbnb', icon: Home, color: 'text-rose-500', url: `https://www.airbnb.com/s/${destination.name}/homes` },
                { name: 'Booking.com', icon: Home, color: 'text-blue-600', url: `https://www.booking.com/searchresults.html?ss=${destination.name}` },
                { name: 'Skyscanner', icon: Compass, color: 'text-cyan-500', url: `https://www.skyscanner.de` },
                { name: 'Check24', icon: Home, color: 'text-orange-500', url: `https://www.check24.de` },
                { name: 'Google Hotels', icon: MapPin, color: 'text-[#5a9a8a]', url: `https://www.google.com/travel/hotels?q=${destination.name}` },
              ].map((link) => (
                <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl border border-[#e8e0d4] hover:border-[#c29b5e] hover:bg-[#f5f0e8] transition-all">
                  <link.icon className={`w-5 h-5 ${link.color}`} />
                  <div>
                    <div className="font-medium text-sm text-[#3d3630]">{link.name}</div>
                    <div className="text-xs text-[#8a7e6e]">{destination.name}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="bg-[#f5f0e8] rounded-2xl border border-[#e8e0d4] p-5">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-[#8b6f4e]" />
              <h3 className="font-semibold text-sm text-[#8b6f4e]">Datenschutz</h3>
            </div>
            <p className="text-xs text-[#8a7e6e] leading-relaxed">
              Dieser Prototyp speichert deine Daten lokal im Browser und in der Datenbank. Keine persönlichen Daten werden an Dritte weitergegeben. Du kannst deine Daten jederzeit löschen.
            </p>
            <button onClick={() => setShowPrivacy(!showPrivacy)} className="text-xs text-[#c29b5e] font-medium mt-2 hover:underline">
              {showPrivacy ? 'Weniger anzeigen' : 'Mehr erfahren'}
            </button>
            {showPrivacy && (
              <p className="text-xs text-[#8a7e6e] mt-2 leading-relaxed">
                TravelBuddy speichert deine Reisepläne und Profilinformationen. Wir verwenden keine Cookies für Tracking. Deine Daten gehören dir.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
