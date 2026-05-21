-- Connect to PostgreSQL database and run these commands:
-- Host: localhost:5432
-- Database: benhvien
-- Username: postgres
-- Password: 240505

-- Add introduction_image column to about_content table
ALTER TABLE about_content 
ADD COLUMN introduction_image VARCHAR(500);

-- Add mission_vision_image column to about_content table  
ALTER TABLE about_content 
ADD COLUMN mission_vision_image VARCHAR(500);

-- Verify columns were added
SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'about_content' 
AND column_name IN ('introduction_image', 'mission_vision_image');
