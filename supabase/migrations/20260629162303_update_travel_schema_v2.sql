/*
# TravelBuddy Schema Upgrade v2

1. Updated Tables
- `destinations`: Added lat, lon, tags, vacation_types, and neighborhood_data columns
- `user_profiles`: Added comprehensive fields for age range, religion, budget amounts, places to avoid, experience level, pace, and more
- `activities`: Added fun_fact, google_maps_url, why_fits, and neighborhood columns
- `restaurants`: Added fun_fact, google_maps_url, neighborhood columns
- `itinerary_items`: Added time_of_day, fun_fact, why_fits, google_maps_url, and is_alternative columns

2. New Indexes
- Index on destinations lat/lon for weather API
- Index on destinations tags for search
- Index on activities vacation_types

3. Security
- All existing policies preserved
*/

ALTER TABLE destinations ADD COLUMN IF NOT EXISTS lat numeric;
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS lon numeric;
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';
ALTER TABLE destinations ADD COLUMN IF NOT EXISTS vacation_types text[] DEFAULT '{}';

ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS age_range text;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS religion_needs text[] DEFAULT '{}';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS prayer_spaces boolean DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS modest_environment boolean DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS budget_total numeric;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS budget_per_person numeric;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS budget_food_daily numeric;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS budget_accommodation numeric;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS no_pork boolean DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS no_alcohol boolean DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS places_to_avoid text[] DEFAULT '{}';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS vacation_type text DEFAULT 'city';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS experience_level text DEFAULT 'beginner';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS pace text DEFAULT 'medium';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS has_children boolean DEFAULT false;
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS child_ages text[] DEFAULT '{}';
ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS design_mode text DEFAULT 'light';

ALTER TABLE activities ADD COLUMN IF NOT EXISTS fun_fact text;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS google_maps_url text;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS why_fits text[] DEFAULT '{}';
ALTER TABLE activities ADD COLUMN IF NOT EXISTS neighborhood text;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS is_hidden_gem boolean DEFAULT false;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS is_beginner_friendly boolean DEFAULT true;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS is_child_friendly boolean DEFAULT false;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS vacation_types text[] DEFAULT '{}';

ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS fun_fact text;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS google_maps_url text;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS neighborhood text;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS is_hidden_gem boolean DEFAULT false;
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS no_alcohol boolean DEFAULT false;

ALTER TABLE itinerary_items ADD COLUMN IF NOT EXISTS time_of_day text;
ALTER TABLE itinerary_items ADD COLUMN IF NOT EXISTS fun_fact text;
ALTER TABLE itinerary_items ADD COLUMN IF NOT EXISTS why_fits text;
ALTER TABLE itinerary_items ADD COLUMN IF NOT EXISTS google_maps_url text;
ALTER TABLE itinerary_items ADD COLUMN IF NOT EXISTS is_alternative boolean DEFAULT false;
ALTER TABLE itinerary_items ADD COLUMN IF NOT EXISTS alternative_for uuid;

CREATE INDEX IF NOT EXISTS idx_destinations_lat_lon ON destinations(lat, lon);
CREATE INDEX IF NOT EXISTS idx_destinations_tags ON destinations USING gin(tags);
CREATE INDEX IF NOT EXISTS idx_activities_vacation_types ON activities USING gin(vacation_types);
CREATE INDEX IF NOT EXISTS idx_activities_neighborhood ON activities(neighborhood);
