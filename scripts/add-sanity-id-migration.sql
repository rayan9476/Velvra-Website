ALTER TABLE products ADD COLUMN sanity_id VARCHAR(64) NULL, ADD UNIQUE KEY uq_products_sanity_id (sanity_id);
