-- Update surveys table to support multiple rating fields
ALTER TABLE surveys 
DROP COLUMN rating,
DROP COLUMN comment;

-- Add new rating columns
ALTER TABLE surveys 
ADD COLUMN overall_rating INT NULL,
ADD COLUMN product_quality INT NULL,
ADD COLUMN delivery_speed INT NULL,
ADD COLUMN customer_service INT NULL,
ADD COLUMN comments TEXT NULL;

-- Update existing records if any exist (set default values for testing)
UPDATE surveys 
SET overall_rating = 5,
    product_quality = 5,
    delivery_speed = 5,
    customer_service = 5,
    comments = 'Migrated survey'
WHERE is_submitted = TRUE;

-- Add constraints for rating values
ALTER TABLE surveys 
ADD CONSTRAINT chk_overall_rating CHECK (overall_rating IS NULL OR (overall_rating >= 1 AND overall_rating <= 5)),
ADD CONSTRAINT chk_product_quality CHECK (product_quality IS NULL OR (product_quality >= 1 AND product_quality <= 5)),
ADD CONSTRAINT chk_delivery_speed CHECK (delivery_speed IS NULL OR (delivery_speed >= 1 AND delivery_speed <= 5)),
ADD CONSTRAINT chk_customer_service CHECK (customer_service IS NULL OR (customer_service >= 1 AND customer_service <= 5)); 