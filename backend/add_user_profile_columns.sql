-- Add profile columns to users table
-- Connect to PostgreSQL database and run these commands:
-- Host: localhost:5432
-- Database: benhvien
-- Username: postgres
-- Password: 240505

-- Add birth_date column
ALTER TABLE users 
ADD COLUMN birth_date DATE;

-- Add address column
ALTER TABLE users 
ADD COLUMN address VARCHAR(500);

-- Add phone_number column
ALTER TABLE users 
ADD COLUMN phone_number VARCHAR(20);

-- Verify columns were added
SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'users' 
AND column_name IN ('birth_date', 'address', 'phone_number');
