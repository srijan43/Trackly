import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createProjectAsync } from '../store/slices/projectSlice';
import { X, UserPlus, Loader2 } from 'lucide-react';
import Button from './ui/Button';
import Modal from './ui/Modal';
import Field from './ui/Field';
import Avatar from './ui/Avatar';
import API from '../utils/api';

const EMPTY_FORM = { name: '', description: '', deadline: '', status: 'Active' };

const CreateProjectModal = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Member search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const searchTimer = useRef(null);
  const searchInputRef = useRef(null);

  // Reset when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormData(EMPTY_FORM);
      setSelectedMembers([]);
      setSearchQuery('');
      setSearchResults([]);
      setError('');
    }
  }, [isOpen]);

  // Debounced member search
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await API.get(`/team/search?query=${encodeURIComponent(searchQuery)}`);
        // Exclude already-selected, and current user (they're owner, auto-added)
        const filtered = (res.data.members || []).filter(
          (u) => u._id !== currentUser?._id && !selectedMembers.find((m) => m._id === u._id)
        );
        setSearchResults(filtered);
      } catch (_) {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(searchTimer.current);
  }, [searchQuery, selectedMembers, currentUser]);

  if (!isOpen) return null;

  const addMember = (user) => {
    setSelectedMembers((prev) => [...prev, user]);
    setSearchQuery('');
    setSearchResults([]);
    searchInputRef.current?.focus();
  };

  const removeMember = (userId) => {
    setSelectedMembers((prev) => prev.filter((m) => m._id !== userId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setError('');
    setLoading(true);
    try {
      await dispatch(createProjectAsync({
        ...formData,
        // Pass additional member IDs — backend will add them after creation
        additionalMembers: selectedMembers.map((m) => m._id),
      })).unwrap();
      onClose();
    } catch (err) {
      setError(err || 'The project was not created. Try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="New project" subtitle="It gets its own board, files and chat" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-6">
          {error && (
            <p className="rounded-lg bg-garnet-soft px-4 py-3 text-sm text-garnet-ink">{error}</p>
          )}

          <Field label="Name">
            <input
              type="text"
              required
              autoFocus
              placeholder="Project name"
              className="field"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </Field>

          <Field label="Description">
            <textarea
              placeholder="What this project should achieve"
              className="field h-24 resize-none py-2.5"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Deadline">
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                className="field"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              />
            </Field>
            <Field label="Status">
              <select
                className="field"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="On Hold">On hold</option>
                <option value="Review">Review</option>
              </select>
            </Field>
          </div>

          {/* ─── MEMBER SEARCH ─── */}
          <div className="space-y-3">
            <Field label="Team members">
              <span className="relative block">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search by username or email"
                  className="field pr-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searching && (
                  <Loader2 className="absolute right-3 top-3 animate-spin text-ink-3" size={16} />
                )}
              </span>
            </Field>

            {searchResults.length > 0 && (
              <div className="overflow-hidden rounded-xl border border-line">
                {searchResults.slice(0, 5).map((u) => (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => addMember(u)}
                    className="flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left transition-colors last:border-0 hover:bg-raised"
                  >
                    <Avatar name={u.username} src={u.avatar} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{u.username}</span>
                      <span className="block truncate text-sm text-ink-3">{u.email}</span>
                    </span>
                    <UserPlus size={16} className="text-ink-3" />
                  </button>
                ))}
              </div>
            )}

            {searchQuery && !searching && searchResults.length === 0 && (
              <p className="text-sm text-ink-3">No one found for "{searchQuery}"</p>
            )}

            {selectedMembers.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedMembers.map((m) => (
                  <span key={m._id} className="flex h-8 items-center gap-2 rounded-full bg-raised pl-1 pr-2 text-sm text-ink">
                    <Avatar name={m.username} src={m.avatar} size="sm" />
                    {m.username}
                    <button
                      type="button"
                      onClick={() => removeMember(m._id)}
                      aria-label={`Remove ${m.username}`}
                      className="text-ink-3 transition-colors hover:text-garnet-ink"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-shrink-0 justify-end gap-3 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" loading={loading}>Create project</Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateProjectModal;
