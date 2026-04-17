-- ==============================================================================
-- Supabase Setup Script for Forest God's Eye
-- Instructions: Copy and paste this script into your Supabase project's SQL Editor
-- This single script creates the schema and seeds all the initial data.
-- ==============================================================================

-- Use the public schema (required for Supabase JS Client out-of-the-box access)
SET search_path TO public;

-- ==============================================================================
-- 1. CLEANUP (Optional) - Uncomment if you need to drop existing tables
-- ==============================================================================
-- DROP TABLE IF EXISTS detection_logs CASCADE;
-- DROP TABLE IF EXISTS critical_alerts CASCADE;
-- DROP TABLE IF EXISTS identity_records CASCADE;
-- DROP TABLE IF EXISTS species_records CASCADE;
-- DROP TABLE IF EXISTS cameras CASCADE;

-- DROP TYPE IF EXISTS camera_status CASCADE;
-- DROP TYPE IF EXISTS camera_mode CASCADE;
-- DROP TYPE IF EXISTS alert_severity CASCADE;
-- DROP TYPE IF EXISTS identity_status CASCADE;
-- DROP TYPE IF EXISTS species_category CASCADE;
-- DROP TYPE IF EXISTS conservation_status CASCADE;
-- DROP TYPE IF EXISTS danger_level CASCADE;

-- ==============================================================================
-- 2. CREATE ENUMS
-- ==============================================================================
CREATE TYPE camera_status AS ENUM ('online', 'offline', 'night');
CREATE TYPE camera_mode AS ENUM ('day', 'night');
CREATE TYPE alert_severity AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE identity_status AS ENUM ('matched', 'no_match', 'n/a');
CREATE TYPE species_category AS ENUM ('animal', 'bird', 'reptile', 'human', 'unknown', 'weapon');
CREATE TYPE conservation_status AS ENUM ('Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered', 'Critically Endangered');
CREATE TYPE danger_level AS ENUM ('Safe', 'Caution', 'Dangerous', 'Critical');

-- ==============================================================================
-- 3. CREATE TABLES
-- ==============================================================================

-- TABLE: Cameras
CREATE TABLE cameras (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    zone VARCHAR(100) NOT NULL,
    status camera_status DEFAULT 'online',
    mode camera_mode DEFAULT 'day',
    last_detection VARCHAR(50),
    detections INTEGER DEFAULT 0,
    has_alert BOOLEAN DEFAULT false,
    stream_url VARCHAR(255),
    protocol VARCHAR(20),
    has_speaker BOOLEAN DEFAULT false,
    store_mode VARCHAR(50),
    capture_mode VARCHAR(50)
);

-- TABLE: Species Database
CREATE TABLE species_records (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255),
    category species_category NOT NULL,
    family VARCHAR(100),
    conservation_status conservation_status,
    active_hours VARCHAR(50),
    avg_size VARCHAR(100),
    weight VARCHAR(100),
    diet TEXT,
    danger_level danger_level,
    description TEXT,
    behaviour_notes TEXT,
    primary_zone VARCHAR(100),
    color_tag VARCHAR(20),
    emoji VARCHAR(10)
);

-- TABLE: Critical Alerts
CREATE TABLE critical_alerts (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(100) NOT NULL,
    severity alert_severity NOT NULL,
    title VARCHAR(255) NOT NULL,
    camera_id VARCHAR(50) REFERENCES cameras(id),
    zone VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    detected_class VARCHAR(100),
    species VARCHAR(100),
    species_id VARCHAR(50) REFERENCES species_records(id),
    identity_status VARCHAR(50),
    confidence NUMERIC(5, 2),
    status VARCHAR(50) DEFAULT 'pending',
    description TEXT,
    snapshot_url VARCHAR(255)
);

-- TABLE: Detection Logs
CREATE TABLE detection_logs (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    camera_id VARCHAR(50) REFERENCES cameras(id),
    zone VARCHAR(100) NOT NULL,
    type species_category NOT NULL,
    species VARCHAR(100),
    species_id VARCHAR(50) REFERENCES species_records(id),
    confidence NUMERIC(5, 2),
    mode camera_mode,
    identity_status VARCHAR(50),
    alert_level alert_severity
);

-- TABLE: Identity Records
CREATE TABLE identity_records (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'authorized', 'unknown'
    role VARCHAR(100),
    badge VARCHAR(50),
    zone VARCHAR(100),
    last_seen TIMESTAMP,
    status VARCHAR(50),
    match_count INTEGER DEFAULT 0,
    first_seen TIMESTAMP,
    suspicious_score INTEGER DEFAULT 0,
    appearances INTEGER DEFAULT 0
);

-- ==============================================================================
-- 4. ENABLE ROW LEVEL SECURITY (RLS) FOR SUPABASE API
-- ==============================================================================
-- Optional but recommended: This allows unauthenticated read-only access
-- Using Postgres roles for default Supabase configuration

ALTER TABLE cameras ENABLE ROW LEVEL SECURITY;
ALTER TABLE species_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE critical_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE detection_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE identity_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON cameras FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON species_records FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON critical_alerts FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON detection_logs FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users" ON identity_records FOR SELECT USING (true);

-- ==============================================================================
-- 5. SEED INITIAL MOCK DATA
-- ==============================================================================

-- Seed Cameras
INSERT INTO cameras (id, name, zone, status, mode, last_detection, detections, has_alert, stream_url, protocol, has_speaker, store_mode, capture_mode) VALUES
('CAM-001', 'North Gate Entry', 'Zone A', 'online', 'day', '2m ago', 12, true, 'http://192.168.0.100:8080/hls/stream.m3u8', 'hls', true, 'required', 'all'),
('CAM-002', 'River Crossing East', 'River Edge', 'night', 'night', '45s ago', 8, false, 'http://192.168.0.101:8080/hls/stream.m3u8', 'hls', false, 'optional', 'critical-only'),
('CAM-003', 'Core Reserve Watch', 'Core Reserve', 'online', 'day', '1m ago', 24, true, NULL, NULL, false, NULL, NULL),
('CAM-004', 'Hill Sector Cam A', 'Hill Sector', 'online', 'day', '5m ago', 6, false, NULL, NULL, false, NULL, NULL),
('CAM-005', 'South Gate Watch', 'South Gate', 'offline', 'day', '2h ago', 0, false, NULL, NULL, false, NULL, NULL),
('CAM-006', 'Zone B Wildlife', 'Zone B', 'night', 'night', '30s ago', 19, false, NULL, NULL, false, NULL, NULL),
('CAM-008', 'Tiger Trail Cam', 'Core Reserve', 'night', 'night', '8m ago', 31, true, NULL, NULL, false, NULL, NULL);

-- Seed Species Records
INSERT INTO species_records (id, name, scientific_name, category, family, conservation_status, active_hours, avg_size, weight, danger_level, primary_zone, color_tag, emoji) VALUES
('SP-001', 'Bengal Tiger', 'Panthera tigris tigris', 'animal', 'Felidae', 'Endangered', 'Nocturnal', '2.7–3.1 m', '140–300 kg', 'Critical', 'Zone B', '#F59E0B', '🐯'),
('SP-002', 'Asian Elephant', 'Elephas maximus', 'animal', 'Elephantidae', 'Endangered', 'Cathemeral', '5.5–6.4 m', '2700–5000 kg', 'Dangerous', 'Core Reserve', '#94A3B8', '🐘'),
('SP-003', 'Indian Leopard', 'Panthera pardus fusca', 'animal', 'Felidae', 'Vulnerable', 'Nocturnal', '1.6–2.3 m', '31–77 kg', 'Dangerous', 'Zone B', '#D97706', '🐆'),
('SP-004', 'Spotted Deer (Chital)', 'Axis axis', 'animal', 'Cervidae', 'Least Concern', 'Diurnal', '1.1–1.4 m', '30–75 kg', 'Safe', 'Core Reserve', '#10B981', '🦌');

-- Seed Critical Alerts
INSERT INTO critical_alerts (id, type, severity, title, camera_id, zone, timestamp, detected_class, species, identity_status, confidence, status, description) VALUES
('ALT-001', 'IDENTITY_MISMATCH', 'critical', 'Unknown Human Detected', 'CAM-001', 'Zone A', '2026-03-28 09:47:22', 'Human', 'Human', 'NO MATCH FOUND', 97.3, 'pending', 'Unidentified individual detected at North Gate Entry.'),
('ALT-002', 'IDENTITY_MISMATCH', 'critical', 'Unauthorized Human', 'CAM-003', 'Core Reserve', '2026-03-28 08:23:15', 'Human', 'Human', 'NO MATCH FOUND', 94.8, 'escalated', 'Person detected in restricted core reserve area.'),
('ALT-003', 'UNKNOWN_SPECIES', 'high', 'Unknown Species Detected', 'CAM-008', 'Core Reserve', '2026-03-28 02:14:07', 'Unknown Species', 'Unknown Species', 'N/A', 78.2, 'pending', 'AI model detected large mammal with low confidence match.');

-- Seed Detection Logs
INSERT INTO detection_logs (id, timestamp, camera_id, zone, type, species, species_id, confidence, mode, identity_status, alert_level) VALUES
('LOG-001', '2026-03-28 09:47:22', 'CAM-001', 'Zone A', 'human', 'Human', NULL, 97.3, 'day', 'no_match', 'critical'),
('LOG-002', '2026-03-28 09:42:11', 'CAM-006', 'Zone B', 'animal', 'Bengal Tiger', 'SP-001', 93.1, 'night', 'n/a', 'low'),
('LOG-003', '2026-03-28 09:38:57', 'CAM-003', 'Core Reserve', 'animal', 'Asian Elephant', 'SP-002', 99.2, 'day', 'n/a', 'low');

-- Seed Identity Records
INSERT INTO identity_records (id, name, type, role, badge, zone, last_seen, status, match_count) VALUES
('ID-001', 'Ranger Kumar', 'authorized', 'Senior Ranger', 'FG-SR-001', 'Zone A', '2026-03-28 08:12:00', 'on_duty', 23),
('ID-002', 'Dr. Priya Sharma', 'authorized', 'Wildlife Researcher', 'FG-RES-007', 'Core Reserve', '2026-03-28 07:45:00', 'active', 18),
('ID-004', 'Unknown Subject #1', 'unknown', 'UNIDENTIFIED', NULL, 'Zone A', '2026-03-28 09:47:00', 'alert', 0);
