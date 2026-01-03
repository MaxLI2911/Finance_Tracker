ALTER TABLE tags
ADD CONSTRAINT uq_tags_user_name UNIQUE (user_id, name);