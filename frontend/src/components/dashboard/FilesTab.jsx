import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  UploadCloud,
  File,
  FileText,
  Image,
  Code,
  Archive,
  Download,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Search,
  Filter,
  ExternalLink,
} from 'lucide-react';

export const FilesTab = () => {
  const { user, isAdmin } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const fetchFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getFiles();
      if (res.success && Array.isArray(res.data)) {
        setFiles(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch files list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleFileUpload = async (fileObj) => {
    if (!fileObj) return;
    setUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await api.uploadFile(fileObj);
      if (res.success) {
        setSuccessMsg(`File "${fileObj.name}" uploaded successfully!`);
        fetchFiles();
      }
    } catch (err) {
      setError(err.message || 'Failed to upload file');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDeleteFile = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await api.deleteFile(id);
      if (res.success) {
        setSuccessMsg(`File deleted successfully.`);
        fetchFiles();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete file');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType) => {
    if (!mimeType) return <File className="w-6 h-6 text-gray-400" />;
    if (mimeType.startsWith('image/')) return <Image className="w-6 h-6 text-emerald-400" />;
    if (mimeType.includes('pdf') || mimeType.includes('word') || mimeType.includes('document'))
      return <FileText className="w-6 h-6 text-indigo-400" />;
    if (mimeType.includes('json') || mimeType.includes('javascript') || mimeType.includes('html'))
      return <Code className="w-6 h-6 text-amber-400" />;
    return <Archive className="w-6 h-6 text-purple-400" />;
  };

  const filteredFiles = files.filter((f) =>
    (f.originalName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="tab-pane">
      {/* Upload Drag & Drop Zone */}
      <div
        className={`upload-zone ${dragActive ? 'drag-active' : ''} ${uploading ? 'uploading' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
        />
        <UploadCloud className="w-10 h-10 text-indigo-400 mb-2" />
        <h3>{uploading ? 'Uploading asset...' : 'Drag & drop files here, or click to browse'}</h3>
        <p className="text-xs text-gray-400 mt-1">Supports documents, images, code, and PDFs (Max 10MB)</p>
      </div>

      {error && (
        <div className="auth-alert error my-3">
          <AlertTriangle className="w-4 h-4 mr-2 inline" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="auth-alert success my-3">
          <CheckCircle className="w-4 h-4 mr-2 inline" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Files List Header & Filter */}
      <div className="table-actions-bar mt-4">
        <div className="search-box">
          <Search className="w-4 h-4 search-icon" />
          <input
            type="text"
            placeholder="Search uploaded files by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="text-xs text-gray-400">
          Showing <strong>{filteredFiles.length}</strong> files
        </div>
      </div>

      {/* Files Grid / List */}
      <div className="files-grid mt-4">
        {loading ? (
          <div className="table-loading">Loading assets...</div>
        ) : filteredFiles.length === 0 ? (
          <div className="empty-state">
            <File className="w-10 h-10 text-gray-500 mb-2" />
            <p>No uploaded files yet. Drop a file above to test storage!</p>
          </div>
        ) : (
          filteredFiles.map((file) => {
            const uploaderName =
              typeof file.uploadedBy === 'object' ? file.uploadedBy?.name : 'User';
            const isOwner =
              file.uploadedBy === user.id ||
              file.uploadedBy?._id === user.id ||
              file.uploadedBy === user._id ||
              file.uploadedBy?._id === user._id;

            return (
              <div key={file._id} className="file-card">
                <div className="file-card-header">
                  <div className="file-icon-box">{getFileIcon(file.mimeType)}</div>
                  <div className="file-card-info">
                    <h4 className="file-name" title={file.originalName}>
                      {file.originalName}
                    </h4>
                    <span className="file-size">{formatFileSize(file.size)}</span>
                  </div>
                </div>

                <div className="file-card-meta">
                  <span>Uploaded by {uploaderName}</span>
                  <span>{new Date(file.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="file-card-actions">
                  <a
                    href={file.storagePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-file-action btn-view"
                    title="View / Download"
                  >
                    <ExternalLink className="w-4 h-4 mr-1 inline" />
                    Open
                  </a>

                  {(isOwner || isAdmin) && (
                    <button
                      type="button"
                      className="btn-file-action btn-delete-file"
                      onClick={() => handleDeleteFile(file._id, file.originalName)}
                      title="Delete Asset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
