import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Upload, X, ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

interface PetImageUploadProps {
  userId: string;
  onImageUploaded: (url: string) => void;
  currentImageUrl?: string;
}

const PetImageUpload = ({ userId, onImageUploaded, currentImageUrl }: PetImageUploadProps) => {
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Formato inválido', { description: 'Use JPG, PNG ou WebP.' });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Arquivo muito grande', { description: 'O tamanho máximo é 5MB.' });
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    // Upload
    setIsUploading(true);
    const ext = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${ext}`;

    try {
      const { error } = await supabase.storage
        .from('pet-images')
        .upload(fileName, file, { upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('pet-images')
        .getPublicUrl(fileName);

      onImageUploaded(urlData.publicUrl);
      toast.success('Imagem enviada!');
    } catch (error: any) {
      toast.error('Erro ao enviar imagem', { description: error.message });
      setPreview(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onImageUploaded('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {preview ? (
        <div className="relative rounded-2xl overflow-hidden border-2 border-border">
          <img src={preview} alt="Preview" className="w-full aspect-[4/3] object-cover" />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-foreground/70 text-background hover:bg-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          {isUploading && (
            <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-border hover:border-primary transition-colors flex flex-col items-center justify-center gap-3 bg-muted/30 cursor-pointer"
        >
          <div className="p-3 rounded-xl bg-primary/10">
            <ImageIcon className="h-8 w-8 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">Clique para enviar uma foto</p>
            <p className="text-sm text-muted-foreground">JPG, PNG ou WebP • Máx 5MB</p>
          </div>
        </button>
      )}
    </div>
  );
};

export default PetImageUpload;
