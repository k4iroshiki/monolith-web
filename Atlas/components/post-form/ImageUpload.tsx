'use client';

import { useRef, useState } from 'react';
import { Upload, X, ImageIcon, Loader2 } from 'lucide-react';
import { uploadImageBrowser } from '../../lib/api/client-browser';
import styles from './ImageUpload.module.css';

interface ImageUploadProps {
  value: string;           // URL yang tersimpan di form state
  onChange: (url: string) => void;
  onError?: (msg: string) => void;
}

export function ImageUpload({ value, onChange, onError }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  async function handleFile(file: File) {
    // Validasi tipe dan ukuran (sama dengan Server: max 5MB)
    if (!file.type.match(/^image\/(jpeg|jpg|png|webp|gif)/)) {
      onError?.('Only JPG, PNG, WebP, and GIF files are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onError?.('File size must be under 5MB.');
      return;
    }

    // Tampilkan preview lokal dulu sebelum upload selesai
    const objectUrl = URL.createObjectURL(file);
    setLocalPreview(objectUrl);
    setIsUploading(true);
    onError?.('');

    try {
      const { url } = await uploadImageBrowser(file);
      onChange(url);
    } catch (err) {
      setLocalPreview(null);
      onError?.(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function handleRemove() {
    onChange('');
    setLocalPreview(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  const displayUrl = localPreview ?? value;

  return (
    <div className={styles.wrapper}>
      {displayUrl ? (
        /* ── Preview state ─────────────────────────────────────── */
        <div className={styles.preview}>
          <img src={displayUrl} alt="Cover preview" className={styles.previewImg} />
          {isUploading && (
            <div className={styles.uploadingOverlay}>
              <Loader2 size={24} className={styles.spinner} />
              <span className="font-mono text-xs text-white">Uploading…</span>
            </div>
          )}
          {!isUploading && (
            <button
              type="button"
              className={styles.removeBtn}
              onClick={handleRemove}
              title="Remove image"
            >
              <X size={14} />
            </button>
          )}
        </div>
      ) : (
        /* ── Drop zone ─────────────────────────────────────────── */
        <div
          className={`${styles.dropzone} ${isDragging ? styles.dropzoneDragging : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          aria-label="Upload cover image"
        >
          <ImageIcon size={32} className={styles.dropzoneIcon} />
          <p className={`${styles.dropzoneText} font-body`}>
            Drag & drop or <span className={styles.dropzoneLink}>browse</span>
          </p>
          <p className={`${styles.dropzoneHint} font-mono`}>
            JPG, PNG, WebP · max 5MB
          </p>
          <Upload size={14} className={styles.dropzoneUploadIcon} />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
        className={styles.hiddenInput}
        onChange={handleInputChange}
      />
    </div>
  );
}
