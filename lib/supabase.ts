import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Destination = {
  id: string;
  name: string;
  country: string;
  description: string;
  image_url: string | null;
  safety_notes: string | null;
  areas_to_avoid: string[];
  currency: string | null;
  language: string | null;
  timezone: string | null;
  lat: number | null;
  lon: number | null;
  tags: string[];
  vacation_types: string[];
  avg_temp_spring: number | null;
  avg_temp_summer: number | null;
  avg_temp_fall: number | null;
  avg_temp_winter: number | null;
  created_at: string;
};

export type Activity = {
  id: string;
  destination_id: string;
  name: string;
  description: string | null;
  categories: string[];
  image_url: string | null;
  price_range: string | null;
  duration_hours: number | null;
  weather_suitable: string[];
  indoor: boolean;
  safety_level: string | null;
  address: string | null;
  website_url: string | null;
  rating: number | null;
  fun_fact: string | null;
  google_maps_url: string | null;
  why_fits: string[];
  neighborhood: string | null;
  is_hidden_gem: boolean;
  is_beginner_friendly: boolean;
  is_child_friendly: boolean;
  vacation_types: string[];
  created_at: string;
};

export type Restaurant = {
  id: string;
  destination_id: string;
  name: string;
  description: string | null;
  cuisine_types: string[];
  dietary_tags: string[];
  image_url: string | null;
  price_range: string | null;
  address: string | null;
  website_url: string | null;
  rating: number | null;
  opening_hours: string | null;
  fun_fact: string | null;
  google_maps_url: string | null;
  neighborhood: string | null;
  is_hidden_gem: boolean;
  no_alcohol: boolean;
  created_at: string;
};

export type UserProfile = {
  id: string;
  traveler_type: string;
  group_size: number;
  age_range: string | null;
  has_children: boolean;
  child_ages: string[];
  dietary_requirements: string[];
  interests: string[];
  religion_needs: string[];
  prayer_spaces: boolean;
  modest_environment: boolean;
  budget_level: string;
  budget_total: number | null;
  budget_per_person: number | null;
  budget_food_daily: number | null;
  budget_accommodation: number | null;
  no_pork: boolean;
  no_alcohol: boolean;
  places_to_avoid: string[];
  vacation_type: string;
  experience_level: string;
  pace: string;
  accommodation_type: string;
  num_nights: number;
  start_date: string | null;
  design_mode: string;
  created_at: string;
};

export type Itinerary = {
  id: string;
  profile_id: string;
  destination_id: string;
  title: string | null;
  start_date: string | null;
  end_date: string | null;
  num_days: number | null;
  status: string;
  created_at: string;
};

export type ItineraryItem = {
  id: string;
  itinerary_id: string;
  day_number: number;
  item_type: string;
  activity_id: string | null;
  restaurant_id: string | null;
  title: string;
  description: string | null;
  time_slot: string | null;
  time_of_day: string | null;
  duration: string | null;
  image_url: string | null;
  weather_advice: string | null;
  safety_note: string | null;
  fun_fact: string | null;
  why_fits: string | null;
  google_maps_url: string | null;
  booking_links: Record<string, string>;
  is_alternative: boolean;
  alternative_for: string | null;
  sort_order: number;
  created_at: string;
};
