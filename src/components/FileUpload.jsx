import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Upload, File, Image, Trash2, Download, X, Loader } from 'lucide-react';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function FileIcon({ type }) {
  if (type?.startsWith('image/')) return <Image className="w-5 h-5 text-blue-400" />;
  return <File className="w-5 h-5 text-gold" />;
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function FileUpload() {
  const { user } = useAuth();
  const { addNotification } = useData();
  const [uploads, setUploads] = useState([]); // Track active uploads
  const [gallery, setGallery] = useState([]); // Track uploaded files
  const [error, setError] = useState('');

  const onDrop = useCallback(async (acceptedFiles, rejectedFiles) => {
    setError('');
    if (rejectedFiles.length > 0) {
      setError('Some files were rejected. Max file size is 10MB.');
    }

    for (const file of acceptedFiles) {
      const uploadId = `${Date.now()}_${file.name}`;
      const storageRef = ref(storage, `users/${user.uid}/files/${uploadId}`);

      // Add to uploads list
      setUploads(prev => [...prev, { id: uploadId, name: file.name, size: file.size, type: file.type, progress: 0 }]);

      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          setUploads(prev => prev.map(u => u.id === uploadId ? { ...u, progress: pct } : u));
        },
        (err) => {
          console.error(err);
          setUploads(prev => prev.filter(u => u.id !== uploadId));
          setError(`Failed to upload ${file.name}.`);
        },
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setUploads(prev => prev.filter(u => u.id !== uploadId));
          setGallery(prev => [...prev, {
            id: uploadId,
            name: file.name,
            size: file.size,
            type: file.type,
            url,
            storagePath: `users/${user.uid}/files/${uploadId}`,
            uploadedAt: new Date().toISOString(),
          }]);
          await addNotification(`📎 File uploaded: "${file.name}"`, 'success');
        }
      );
    }
  }, [user, addNotification]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_FILE_SIZE,
    multiple: true,
  });

  const handleDelete = async (item) => {
    try {
      const fileRef = ref(storage, item.storagePath);
      await deleteObject(fileRef);
      setGallery(prev => prev.filter(f => f.id !== item.id));
      await addNotification(`🗑️ File deleted: "${item.name}"`, 'info');
    } catch (e) {
      setError('Failed to delete file.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">File Upload</h1>
        <p className="text-dark-muted text-sm mt-1">Upload and manage your files and media in Firebase Storage</p>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-500/30 text-red-200 text-sm rounded-lg p-3 flex items-center justify-between">
          {error}
          <button onClick={() => setError('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`glass-card border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
          isDragActive ? 'border-gold bg-gold/5' : 'border-gold/20 hover:border-gold/50 hover:bg-gold/5'
        }`}
      >
        <input {...getInputProps()} />
        <Upload className={`w-10 h-10 mx-auto mb-3 ${isDragActive ? 'text-gold' : 'text-dark-muted'}`} />
        <p className="text-white font-semibold">
          {isDragActive ? 'Drop files here...' : 'Drag & drop files here'}
        </p>
        <p className="text-dark-muted text-sm mt-1">or click to browse (max 10MB per file)</p>
      </div>

      {/* Active Uploads */}
      {uploads.length > 0 && (
        <div className="glass-card border border-gold/15 p-4 space-y-3">
          <p className="text-xs text-dark-muted uppercase tracking-wider font-semibold mb-2">Uploading...</p>
          {uploads.map(u => (
            <div key={u.id} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-sm text-white truncate max-w-xs">{u.name}</span>
                <span className="text-xs text-gold">{u.progress}%</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-1.5">
                <div
                  className="bg-gold h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${u.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Gallery */}
      <div>
        <p className="text-xs text-dark-muted uppercase tracking-wider font-semibold mb-3">
          Uploaded Files ({gallery.length})
        </p>
        {gallery.length === 0 ? (
          <div className="glass-card border border-gold/10 rounded-xl p-8 text-center">
            <File className="w-8 h-8 text-dark-muted mx-auto mb-2" />
            <p className="text-dark-muted text-sm">No files uploaded yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gallery.map(item => (
              <div key={item.id} className="glass-card border border-gold/10 rounded-xl p-4 group hover:border-gold/30 transition-all duration-200">
                {item.type?.startsWith('image/') ? (
                  <div className="w-full h-32 rounded-lg overflow-hidden mb-3 bg-black/30">
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-full h-32 rounded-lg bg-white/5 flex items-center justify-center mb-3">
                    <File className="w-10 h-10 text-gold" />
                  </div>
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm text-white font-medium truncate">{item.name}</p>
                    <p className="text-xs text-dark-muted">{formatBytes(item.size)}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded hover:bg-gold/10 text-dark-muted hover:text-gold transition-colors"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-1.5 rounded hover:bg-red-900/30 text-dark-muted hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

