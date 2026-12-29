import React, { useState } from 'react';
import { UserPlus, Trash2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { removeMemberFromProjectAsync } from '../store/slices/teamSlice';
import InviteModal from './InviteModal';
import Avatar from './ui/Avatar';

const TeamSection = ({ projectId, members: projectMembers = [] }) => {
  const dispatch = useDispatch();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const handleRemoveMember = (userId) => {
    if (window.confirm('Are you sure you want to remove this member from the project?')) {
      dispatch(removeMemberFromProjectAsync({ projectId, userId }));
    }
  };

  return (
    <div className="bg-surface p-6 rounded-2xl border border-line flex flex-col h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-medium text-ink">Team</h3>
          <p className="text-xs font-medium text-ink-3 mt-1">
            {projectMembers.length} {projectMembers.length === 1 ? 'person' : 'people'}
          </p>
        </div>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto pr-2 pb-1">
        {projectMembers.map((member, index) => (
          <div key={member._id || index} className="flex items-center justify-between group">
            <div className="flex items-center gap-4">
              <Avatar name={member.username} src={member.avatar} />
              <div>
                <h4 className="text-sm font-medium text-ink">
                  {member.username}
                </h4>
                <p className="text-sm text-ink-3">
                  {member.role || 'Member'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-colors scale-90 group-hover:scale-100">
              <button
                className="p-2 text-ink-3 hover:text-garnet-ink hover:bg-garnet-soft rounded-lg transition-colors"
                title="Remove member" aria-label={`Remove ${member.username}`}
                onClick={() => handleRemoveMember(member._id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}

        {projectMembers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-16 h-16 bg-canvas rounded-full flex items-center justify-center text-ink-3 mb-4">
              <UserPlus size={32} />
            </div>
            <p className="text-sm font-medium text-ink-3">No team members yet</p>
          </div>
        )}
      </div>

      <button
        onClick={() => setIsInviteModalOpen(true)}
        className="mt-6 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-line-strong text-sm font-medium text-ink transition-colors hover:bg-raised"
      >
        <UserPlus size={16} />
        Add member
      </button>

      <InviteModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        projectId={projectId}
      />
    </div>
  );
};

export default TeamSection;
