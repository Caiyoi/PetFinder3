
-- Create storage bucket for pet images
INSERT INTO storage.buckets (id, name, public)
VALUES ('pet-images', 'pet-images', true);

-- Allow authenticated users to upload pet images
CREATE POLICY "Authenticated users can upload pet images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'pet-images');

-- Allow everyone to view pet images
CREATE POLICY "Anyone can view pet images"
ON storage.objects
FOR SELECT
USING (bucket_id = 'pet-images');

-- Allow users to delete their own pet images
CREATE POLICY "Users can delete own pet images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'pet-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow users to update their own pet images
CREATE POLICY "Users can update own pet images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'pet-images' AND auth.uid()::text = (storage.foldername(name))[1]);
