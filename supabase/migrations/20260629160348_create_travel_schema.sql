/*
# myTravelguide Database Schema

This migration creates the complete database schema for an AI-powered travel planning tool.

1. New Tables
- `destinations`: Stores city/destination data with weather, safety, and cultural info.
  - `id` (uuid, primary key)
  - `name` (text) - city name
  - `country` (text) - country name
  - `description` (text) - overview
  - `image_url` (text) - hero image
  - `safety_notes` (text) - safety warnings and insider tips
  - `areas_to_avoid` (text[]) - array of dangerous area names
  - `weather_api_id` (text) - OpenWeatherMap city ID
  - `avg_temp_spring`, `avg_temp_summer`, `avg_temp_fall`, `avg_temp_winter` (numeric)
  - `currency`, `language`, `timezone` (text)
  - `created_at` (timestamptz)

- `activities`: Points of interest and activities per destination.
  - `id` (uuid, primary key)
  - `destination_id` (uuid, FK -> destinations)
  - `name`, `description` (text)
  - `categories` (text[]) - e.g. ['culture', 'history', 'art', 'shopping', 'sports']
  - `image_url` (text)
  - `price_range` (text) - $, $$, $$$
  - `duration_hours` (numeric)
  - `weather_suitable` (text[]) - ['sunny', 'rainy', 'cloudy', 'all']
  - `indoor` (boolean)
  - `safety_level` (text) - 'safe', 'moderate', 'avoid'
  - `address`, `website_url` (text)
  - `rating` (numeric)
  - `created_at` (timestamptz)

- `restaurants`: Dining recommendations per destination.
  - `id` (uuid, primary key)
  - `destination_id` (uuid, FK -> destinations)
  - `name`, `description` (text)
  - `cuisine_types` (text[]) - e.g. ['italian', 'japanese', 'thai']
  - `dietary_tags` (text[]) - e.g. ['vegan', 'halal', 'kosher', 'vegetarian', 'gluten-free']
  - `image_url` (text)
  - `price_range` (text)
  - `address`, `website_url` (text)
  - `rating` (numeric)
  - `opening_hours` (text)
  - `created_at` (timestamptz)

- `user_profiles`: Traveler preferences and trip criteria.
  - `id` (uuid, primary key)
  - `traveler_type` (text) - 'solo', 'family', 'female', 'couple', 'group'
  - `group_size` (integer)
  - `dietary_requirements` (text[])
  - `interests` (text[])
  - `budget_level` (text) - 'budget', 'mid', 'luxury'
  - `accommodation_type` (text) - 'hotel', 'airbnb', 'hostel', 'resort'
  - `num_nights` (integer)
  - `start_date` (date)
  - `created_at` (timestamptz)

- `itineraries`: Generated trip plans.
  - `id` (uuid, primary key)
  - `profile_id` (uuid, FK -> user_profiles)
  - `destination_id` (uuid, FK -> destinations)
  - `title` (text)
  - `start_date` (date), `end_date` (date)
  - `num_days` (integer)
  - `status` (text) - 'planning', 'active', 'completed'
  - `created_at` (timestamptz)

- `itinerary_items`: Day-by-day schedule items.
  - `id` (uuid, primary key)
  - `itinerary_id` (uuid, FK -> itineraries)
  - `day_number` (integer)
  - `item_type` (text) - 'activity', 'restaurant', 'accommodation', 'transport', 'safety'
  - `activity_id` (uuid, nullable, FK -> activities)
  - `restaurant_id` (uuid, nullable, FK -> restaurants)
  - `title` (text)
  - `description` (text)
  - `time_slot` (text) - e.g. '09:00 - 12:00'
  - `duration` (text)
  - `image_url` (text)
  - `weather_advice` (text)
  - `safety_note` (text)
  - `booking_links` (jsonb) - links to Airbnb, Booking.com, etc.
  - `sort_order` (integer)
  - `created_at` (timestamptz)

2. Security
All tables enable RLS. Since this is a single-tenant app (no sign-in), all policies allow TO anon, authenticated.
*/

CREATE TABLE IF NOT EXISTS destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text NOT NULL,
  description text,
  image_url text,
  safety_notes text,
  areas_to_avoid text[] DEFAULT '{}',
  weather_api_id text,
  avg_temp_spring numeric,
  avg_temp_summer numeric,
  avg_temp_fall numeric,
  avg_temp_winter numeric,
  currency text,
  language text,
  timezone text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  categories text[] DEFAULT '{}',
  image_url text,
  price_range text,
  duration_hours numeric,
  weather_suitable text[] DEFAULT '{}',
  indoor boolean DEFAULT false,
  safety_level text DEFAULT 'safe',
  address text,
  website_url text,
  rating numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  cuisine_types text[] DEFAULT '{}',
  dietary_tags text[] DEFAULT '{}',
  image_url text,
  price_range text,
  address text,
  website_url text,
  rating numeric DEFAULT 0,
  opening_hours text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  traveler_type text DEFAULT 'solo',
  group_size integer DEFAULT 1,
  dietary_requirements text[] DEFAULT '{}',
  interests text[] DEFAULT '{}',
  budget_level text DEFAULT 'mid',
  accommodation_type text DEFAULT 'hotel',
  num_nights integer DEFAULT 3,
  start_date date,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS itineraries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  destination_id uuid NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
  title text,
  start_date date,
  end_date date,
  num_days integer,
  status text DEFAULT 'planning',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS itinerary_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id uuid NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
  day_number integer NOT NULL,
  item_type text NOT NULL,
  activity_id uuid REFERENCES activities(id) ON DELETE SET NULL,
  restaurant_id uuid REFERENCES restaurants(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  time_slot text,
  duration text,
  image_url text,
  weather_advice text,
  safety_note text,
  booking_links jsonb DEFAULT '{}',
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_activities_destination ON activities(destination_id);
CREATE INDEX IF NOT EXISTS idx_restaurants_destination ON restaurants(destination_id);
CREATE INDEX IF NOT EXISTS idx_activities_categories ON activities USING gin(categories);
CREATE INDEX IF NOT EXISTS idx_restaurants_dietary ON restaurants USING gin(dietary_tags);
CREATE INDEX IF NOT EXISTS idx_itinerary_items_itinerary ON itinerary_items(itinerary_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_items_day ON itinerary_items(itinerary_id, day_number);

-- RLS
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_items ENABLE ROW LEVEL SECURITY;

-- Destinations: public read
DROP POLICY IF EXISTS "destinations_select" ON destinations;
CREATE POLICY "destinations_select" ON destinations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "destinations_insert" ON destinations;
CREATE POLICY "destinations_insert" ON destinations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "destinations_update" ON destinations;
CREATE POLICY "destinations_update" ON destinations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "destinations_delete" ON destinations;
CREATE POLICY "destinations_delete" ON destinations FOR DELETE TO anon, authenticated USING (true);

-- Activities: public read
DROP POLICY IF EXISTS "activities_select" ON activities;
CREATE POLICY "activities_select" ON activities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "activities_insert" ON activities;
CREATE POLICY "activities_insert" ON activities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "activities_update" ON activities;
CREATE POLICY "activities_update" ON activities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "activities_delete" ON activities;
CREATE POLICY "activities_delete" ON activities FOR DELETE TO anon, authenticated USING (true);

-- Restaurants: public read
DROP POLICY IF EXISTS "restaurants_select" ON restaurants;
CREATE POLICY "restaurants_select" ON restaurants FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "restaurants_insert" ON restaurants;
CREATE POLICY "restaurants_insert" ON restaurants FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "restaurants_update" ON restaurants;
CREATE POLICY "restaurants_update" ON restaurants FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "restaurants_delete" ON restaurants;
CREATE POLICY "restaurants_delete" ON restaurants FOR DELETE TO anon, authenticated USING (true);

-- User profiles: public read/write (single-tenant)
DROP POLICY IF EXISTS "user_profiles_select" ON user_profiles;
CREATE POLICY "user_profiles_select" ON user_profiles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "user_profiles_insert" ON user_profiles;
CREATE POLICY "user_profiles_insert" ON user_profiles FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "user_profiles_update" ON user_profiles;
CREATE POLICY "user_profiles_update" ON user_profiles FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "user_profiles_delete" ON user_profiles;
CREATE POLICY "user_profiles_delete" ON user_profiles FOR DELETE TO anon, authenticated USING (true);

-- Itineraries: public read/write
DROP POLICY IF EXISTS "itineraries_select" ON itineraries;
CREATE POLICY "itineraries_select" ON itineraries FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "itineraries_insert" ON itineraries;
CREATE POLICY "itineraries_insert" ON itineraries FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "itineraries_update" ON itineraries;
CREATE POLICY "itineraries_update" ON itineraries FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "itineraries_delete" ON itineraries;
CREATE POLICY "itineraries_delete" ON itineraries FOR DELETE TO anon, authenticated USING (true);

-- Itinerary items: public read/write
DROP POLICY IF EXISTS "itinerary_items_select" ON itinerary_items;
CREATE POLICY "itinerary_items_select" ON itinerary_items FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "itinerary_items_insert" ON itinerary_items;
CREATE POLICY "itinerary_items_insert" ON itinerary_items FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "itinerary_items_update" ON itinerary_items;
CREATE POLICY "itinerary_items_update" ON itinerary_items FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "itinerary_items_delete" ON itinerary_items;
CREATE POLICY "itinerary_items_delete" ON itinerary_items FOR DELETE TO anon, authenticated USING (true);
