-- Enforce profile photo limits at the storage layer, not only in the browser.
-- Server-side bucket limits apply even when a user calls the storage API directly
-- with their own session.

update storage.buckets
set
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'profile-photos';
