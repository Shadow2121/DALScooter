-- BigQuery Table Schema for DalScooter Analytics
-- Run these commands in BigQuery Console or using bq CLI

-- Create dataset if not exists
CREATE SCHEMA IF NOT EXISTS `dalscooter-analytics-467621.dalscooter_data_warehouse`
OPTIONS (
  description = "Data warehouse for DalScooter analytics and visualization"
);

-- Bikes table
CREATE OR REPLACE TABLE `dalscooter-analytics-467621.dalscooter_data_warehouse.bikes` (
  bike_id STRING NOT NULL,
  model STRING,
  battery_level FLOAT64,
  location_lat FLOAT64,
  location_lng FLOAT64,
  status STRING,
  last_maintenance_date DATE,
  total_distance_km FLOAT64
);

-- Users table
CREATE OR REPLACE TABLE `dalscooter-analytics-467621.dalscooter_data_warehouse.users` (
  user_id STRING NOT NULL,
  username STRING,
  email STRING,
  phone_number STRING,
  registration_date DATE,
  subscription_type STRING,
  total_rides INT64,
  total_spent FLOAT64
);

-- Bookings table
CREATE OR REPLACE TABLE `dalscooter-analytics-467621.dalscooter_data_warehouse.bookings` (
  booking_id STRING NOT NULL,
  user_id STRING,
  bike_id STRING,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  start_location_lat FLOAT64,
  start_location_lng FLOAT64,
  end_location_lat FLOAT64,
  end_location_lng FLOAT64,
  distance_km FLOAT64,
  cost FLOAT64,
  status STRING
);

-- Feedback table
CREATE OR REPLACE TABLE `dalscooter-analytics-467621.dalscooter_data_warehouse.feedback` (
  feedback_id STRING NOT NULL,
  user_id STRING,
  booking_id STRING,
  rating INT64,
  comment STRING,
  feedback_date DATE,
  sentiment_score FLOAT64,
  sentiment_magnitude FLOAT64
);
