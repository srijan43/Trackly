import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMembers } from '../../store/slices/teamSlice';
import { fetchProjects } from '../../store/slices/projectSlice';
import MainLayout from '../../layouts/MainLayout';
import Button from '../../components/ui/Button';
import InviteModal from '../../components/InviteModal';
import CreateProjectModal from '../../components/CreateProjectModal';
import AIEvaluationModal from '../../components/AIEvaluationModal';
import { fetchAIEvaluation } from '../../store/slices/teamSlice';
import { ChevronLeft, Plus, UserPlus } from 'lucide-react';
import Avatar, { AvatarStack } from '../../components/ui/Avatar';

const TeamManagement = () => {
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { items: projects } = useSelector((state) => state.projects);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isCreateProjectModalOpen, setIsCreateProjectModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [selectedAIUser, setSelectedAIUser] = useState(null);

  const handleGenerateAIReport = (user) => {
    setSelectedAIUser(user);
    dispatch(fetchAIEvaluation(user._id));
    setIsAIModalOpen(true);
  };

  useEffect(() => {
    dispatch(fetchMembers());
    dispatch(fetchProjects());
  }, [dispatch]);

  return (
    <MainLayout>
      <div className="p-8 animate-rise">
        {!selectedProject ? (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-medium text-ink">Teams</h1>
              <p className="mt-1 text-sm text-ink-2">Each project has its own team. Pick one to manage it</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {projects.map((project) => (
                <button
                  key={project._id}
                  onClick={() => setSelectedProject(project)}
                  className="flex flex-col rounded-2xl border border-line bg-surface p-6 text-left transition-colors hover:border-line-strong"
                >
                  <span className="w-full truncate text-xl font-medium text-ink">{project.name}</span>
                  <span className="mt-1 mb-8 text-sm text-ink-3">
                    {project.members?.length || 0} {project.members?.length === 1 ? 'person' : 'people'}
                  </span>
                  <AvatarStack people={project.members} max={6} />
                </button>
              ))}

              <button
                onClick={() => setIsCreateProjectModalOpen(true)}
                className="flex min-h-40 items-center justify-center gap-2 rounded-2xl border border-dashed border-line-strong text-sm font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
              >
                <Plus size={16} />
                New project
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              onClick={() => setSelectedProject(null)}
              className="mb-3 inline-flex items-center gap-1 text-sm text-ink-2 transition-colors hover:text-ink"
            >
              <ChevronLeft size={16} />
              Teams
            </button>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-3xl font-medium text-ink">{selectedProject.name}</h1>
              <Button onClick={() => setIsInviteModalOpen(true)}>
                <UserPlus size={16} className="mr-2" />
                Add member
              </Button>
            </div>

            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {(selectedProject.members || []).map((member) => (
                <li key={member._id} className="flex items-center gap-4 px-6 py-4">
                  <Avatar name={member.username} src={member.avatar} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{member.username}</p>
                    <p className="truncate text-sm text-ink-3">{member.email}</p>
                  </div>
                  {currentUser?.role === 'Admin' && (
                    <Button variant="secondary" size="sm" onClick={() => handleGenerateAIReport(member)}>
                      Productivity report
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <InviteModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        projectId={selectedProject?._id}
      />

      <CreateProjectModal
        isOpen={isCreateProjectModalOpen}
        onClose={() => setIsCreateProjectModalOpen(false)}
      />

      <AIEvaluationModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        user={selectedAIUser}
      />
    </MainLayout>
  );
};

export default TeamManagement;
