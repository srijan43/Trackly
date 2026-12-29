import React, { useRef, useState } from 'react';
import { avatarColor } from '../utils/avatar';
import {
  Upload, Trash2, FileText, Image, FileVideo,
  FileAudio, Archive, File, Download, Loader2, Check
} from 'lucide-react';
import { format } from 'date-fns';

// ─── helpers ─────────────────────────────────────────────────────────────────



function fileIcon(mime = '') {
  if (mime.startsWith('image/')) return Image;
  if (mime.startsWith('video/')) return FileVideo;
  if (mime.startsWith('audio/')) return FileAudio;
  if (mime.includes('zip') || mime.includes('compressed') || mime.includes('tar')) return Archive;
  if (/pdf|spreadsheet|excel|csv|word|document/.test(mime)) return FileText;
  return File;
}

function formatBytes(bytes) {
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1048576)    return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}


// ─── Component ───────────────────────────────────────────────────────────────

/**
 * @param attachments  Attachment[]   — from Redux
 * @param uploading    bool           — spinner during upload
 * @param onUpload     (File) => void
 * @param onDelete     (attachmentId) => void
 * @param onView       (attachmentId) => void — called when user opens a file
 * @param currentUser  user object
 * @param mode         "project" | "task"
 * @param members      project.members (project mode) or task.assignees (task mode)
 *                     — used to build the "who has opened" row
 */
const AttachmentsPanel = ({
  attachments = [],
  uploading = false,
  onUpload,
  onDelete,
  onView,
  currentUser,
  mode = 'project',
  members = [],
}) => {
  const fileRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleFiles = (files) => {
    if (!files?.length) return;
    Array.from(files).forEach((f) => onUpload(f));
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
  };

  const handleOpen = (attachment) => {
    // Mark viewed in background, then open Cloudinary URL in new tab
    onView(attachment._id);
    if (attachment.url) {
      window.open(attachment.url, '_blank', 'noopener');
    }
  };

  return (
    <div className="space-y-5">
      {/* ── Drop zone / upload button ────────────────────────────────────── */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => fileRef.current?.click()}
        className={`flex flex-col items-center justify-center gap-3 p-8 rounded-lg border border-dashed transition-colors cursor-pointer select-none
          ${dragOver
            ? 'border-lagoon bg-lagoon-soft '
            : 'border-line-strong bg-canvas hover:border-lagoon hover:bg-lagoon-soft'
          }`}
      >
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {uploading
          ? <Loader2 size={20} className="text-ink-2 animate-spin" />
          : <Upload size={20} className="text-ink-2" />
        }
        <div className="text-center">
          <p className="text-sm font-medium text-ink-2">
            {uploading ? 'Uploading' : 'Drop files here or click to choose'}
          </p>
          <p className="text-xs text-ink-3 mt-0.5">Any file type</p>
        </div>
      </div>

      {/* ── Empty state ──────────────────────────────────────────────────── */}
      {attachments.length === 0 && !uploading && (
        <p className="py-6 text-center text-sm text-ink-3">No files yet</p>
      )}

      {/* ── File list ────────────────────────────────────────────────────── */}
      <div className="space-y-3">
        {attachments.map((att) => {
          const FileIcon = fileIcon(att.mimetype);
          const isOwner = currentUser?._id === att.uploadedBy?._id || currentUser?._id === att.uploadedBy;
          const isDeleting = deletingId === att._id;

          // build viewer set for "seen by" row
          // project mode → all members; task mode → assignees only
          const viewedByIds = new Set((att.viewedBy || []).map((v) => v.user?._id || v.user));
          const relevantMembers = members.filter(Boolean);

          return (
            <div
              key={att._id}
              className="bg-surface border border-line rounded-lg p-4 hover:border-lagoon/30 transition-colors group"
            >
              {/* ── Row 1: icon + name + actions ─────────────────────── */}
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 bg-raised text-ink-2 rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <FileIcon size={20} />
                </div>

                <div className="flex-1 min-w-0">
                  <button
                    onClick={() => handleOpen(att)}
                    className="text-sm font-medium text-ink hover:text-lagoon-ink transition-colors text-left truncate max-w-full block"
                    title={att.originalName}
                  >
                    {att.originalName}
                  </button>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-xs text-ink-3">{formatBytes(att.size)}</span>
                    <span className="text-ink-3">·</span>
                    <span className="text-xs text-ink-3">
                      {att.createdAt ? format(new Date(att.createdAt), 'MMM d, yyyy') : '—'}
                    </span>
                    <span className="text-ink-3">·</span>
                    {/* Uploader */}
                    <div className="flex items-center gap-1">
                      <div className={`w-4 h-4 rounded-full ${avatarColor(att.uploadedBy?.username || '')} flex items-center justify-center text-[9px] font-medium`}>
                        {att.uploadedBy?.username?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span className="text-xs text-ink-3">{att.uploadedBy?.username || 'Unknown'}</span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex-shrink-0">
                  <button
                    onClick={() => handleOpen(att)}
                    title="Open file"
                    className="p-1.5 text-ink-3 hover:text-lagoon-ink hover:bg-lagoon-soft rounded-lg transition-colors"
                  >
                    <Download size={15} />
                  </button>
                  {isOwner && (
                    <button
                      onClick={() => handleDelete(att._id)}
                      disabled={isDeleting}
                      title="Delete file"
                      className="p-1.5 text-ink-3 hover:text-garnet-ink hover:bg-garnet-soft rounded-lg transition-colors disabled:opacity-50"
                    >
                      {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                    </button>
                  )}
                </div>
              </div>

              {/* ── Row 2: Seen by badges ────────────────────────────── */}
              {relevantMembers.length > 0 && (
                <div className="mt-3 pt-3 border-t border-line flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-ink-3">
                    {mode === 'task' ? 'Assignee opened' : 'Seen by'}
                  </span>
                  {relevantMembers.map((m) => {
                    const uid = m._id || m;
                    const username = m.username || '?';
                    const seen = viewedByIds.has(uid);
                    return (
                      <div
                        key={uid}
                        title={`${username} — ${seen ? 'opened' : 'not opened'}`}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                          seen
                            ? 'bg-lagoon-soft border-lagoon/30 text-lagoon-ink'
                            : 'bg-canvas border-line text-ink-3'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full ${avatarColor(username)} flex items-center justify-center text-[9px] font-medium`}>
                          {username[0]?.toUpperCase()}
                        </div>
                        {username}
                        {seen && <Check size={12} className="ml-0.5" />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AttachmentsPanel;
