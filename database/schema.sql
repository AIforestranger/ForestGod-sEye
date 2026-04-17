-- PostgreSQL Database Schema for Forest God's Eye
-- Contains tables for Cameras, Alerts, Detection Logs, Species, and Individuals

CREATE SCHEMA IF NOT EXISTS forest_db;
SET search_path TO forest_db, public;

-- ENUMS
CREATE TYPE camera_status AS ENUM ('online', 'offline', 'night');
CREATE TYPE camera_mode AS ENUM ('day', 'night');
CREATE TYPE alert_severity AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE identity_status AS ENUM ('matched', 'no_match', 'n/a');
CREATE TYPE species_category AS ENUM ('animal', 'bird', 'reptile', 'human', 'unknown', 'weapon');
CREATE TYPE conservation_status AS ENUM ('Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered', 'Critically Endangered');
CREATE TYPE danger_level AS ENUM ('Safe', 'Caution', 'Dangerous', 'Critical');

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
