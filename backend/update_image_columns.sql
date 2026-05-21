-- Update image columns from VARCHAR(500) to TEXT
ALTER TABLE about_content 
ALTER COLUMN introduction_image TYPE TEXT;

ALTER TABLE about_content 
ALTER COLUMN mission_vision_image TYPE TEXT;

-- Verify column types
SELECT column_name, data_type, character_maximum_length 
FROM information_schema.columns 
WHERE table_name = 'about_content' 
AND column_name IN ('introduction_image', 'mission_vision_image');
