-- Add introduction_image column to about_content table
ALTER TABLE about_content 
ADD COLUMN introduction_image VARCHAR(500);

-- Add mission_vision_image column to about_content table  
ALTER TABLE about_content 
ADD COLUMN mission_vision_image VARCHAR(500);
