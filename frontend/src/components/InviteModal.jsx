import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { inviteMemberAsync, addMemberToProjectAsync, fetchMembers } from '../store/slices/teamSlice';
import Button from './ui/Button';
import Modal from './ui/Modal';
import Field from './ui/Field';
import Avatar from './ui/Avatar';
import { useSelector } from 'react-redux';
import { useEffect } from 'react';
import API from '../utils/api';

const InviteModal = ({ isOpen, onClose, projectId }) => {
  const dispatch = useDispatch();
  const { members: allMembers, loading } = useSelector((state) => state.team);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [emailInput, setEmailInput] = useState('');
  const [emailSearchLoading, setEmailSearchLoading] = useState(false);
  const [emailSearchError, setEmailSearchError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      dispatch(fetchMembers());
      setSelectedUser(null);
      setSearchQuery('');
      setEmailInput('');
      setEmailSearchError('');
      setSuccessMsg('');
    }
  }, [dispatch, isOpen]);

  if (!isOpen) return null;

  const filteredMembers = searchQuery.trim()
    ? allMembers.filter(m =>
      m.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : [];

  const handleFindByEmail = async () => {
    if (!emailInput.trim()) return;
    setEmailSearchLoading(true);
    setEmailSearchError('');
    setSelectedUser(null);
    try {
      const res = await API.get(`/team/find-by-email?email=${encodeURIComponent(emailInput.trim())}`);
      setSelectedUser(res.data.user);
    } catch (err) {
      setEmailSearchError(err.response?.data?.message || 'User not found with that email');
    } finally {
      setEmailSearchLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser || !projectId) return;

    const result = await dispatch(addMemberToProjectAsync({ projectId, userId: selectedUser._id }));
    if (addMemberToProjectAsync.fulfilled.match(result)) {
      setSuccessMsg(`${selectedUser.username} was added to the project`);
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 1500);
    }
  };

  return (
    <Modal title="Add member" subtitle="Search by name, or look someone up by email" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-6">
          {successMsg && (
            <p className="flex items-center gap-2 rounded-lg bg-lagoon-soft px-4 py-3 text-sm text-lagoon-ink">
              <CheckCircle2 size={16} />
              {successMsg}
            </p>
          )}

          <div>
            <Field label="Name or username">
              <input
                type="text"
                placeholder="Search people"
                className="field"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setSelectedUser(null); }}
              />
            </Field>
            {searchQuery.trim() && (
              <div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-line">
                {filteredMembers.length > 0 ? filteredMembers.map(member => (
                  <button
                    key={member._id}
                    type="button"
                    onClick={() => { setSelectedUser(member); setSearchQuery(member.username); setEmailInput(''); setEmailSearchError(''); }}
                    className={`flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left transition-colors last:border-0 hover:bg-raised ${selectedUser?._id === member._id ? 'bg-raised' : ''}`}
                  >
                    <Avatar name={member.username} src={member.avatar} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{member.username}</span>
                      <span className="block truncate text-sm text-ink-3">{member.email}</span>
                    </span>
                    {selectedUser?._id === member._id && <CheckCircle2 size={16} className="text-lagoon-ink" />}
                  </button>
                )) : (
                  <p className="p-4 text-sm text-ink-3">No one found</p>
                )}
              </div>
            )}
          </div>

          <div>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Field label="Email">
                  <input
                    type="email"
                    placeholder="name@company.com"
                    className="field"
                    value={emailInput}
                    onChange={(e) => { setEmailInput(e.target.value); setEmailSearchError(''); }}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleFindByEmail())}
                  />
                </Field>
              </div>
              <Button type="button" variant="secondary" onClick={handleFindByEmail} disabled={emailSearchLoading || !emailInput.trim()}>
                {emailSearchLoading && <Loader2 size={16} className="mr-2 animate-spin" />}
                Find
              </Button>
            </div>
            {emailSearchError && <p className="mt-2 text-sm text-garnet-ink">{emailSearchError}</p>}
            {selectedUser && emailInput && !searchQuery && (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
                <Avatar name={selectedUser.username} src={selectedUser.avatar} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{selectedUser.username}</span>
                  <span className="block truncate text-sm text-ink-3">{selectedUser.email}</span>
                </span>
                <CheckCircle2 size={16} className="text-lagoon-ink" />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-shrink-0 justify-end gap-3 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!selectedUser}>Add to project</Button>
        </div>
      </form>
    </Modal>
  );
};

export default InviteModal;
