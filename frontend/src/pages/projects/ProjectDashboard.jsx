import React, { useState, useEffect, useRef } from 'react';
import MainLayout from '../../layouts/MainLayout';
import ProjectOverview from '../../components/ProjectOverview';
import WeeklyChart from '../../components/WeeklyChart';
import MetricStrip from '../../components/MetricStrip';
import { PROJECT_STATUSES, getProjectStatus } from '../../utils/stages';
import { getWeeklyData } from '../../utils/weekly';
import TeamSection from '../../components/TeamSection';
import ActivityTimeline from '../../components/ActivityTimeline';
import AttachmentsPanel from '../../components/AttachmentsPanel';
import ChatBox from '../../components/ChatBox';
import Button from '../../components/ui/Button';
import ProjectTasks from '../../components/ProjectTasks';
import ProjectBoard from '../../components/ProjectBoard';
import AddTaskModal from '../../components/AddTaskModal';
import { Plus, ChevronLeft, ChevronDown, Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjectById, clearCurrentProject, updateProjectAsync } from '../../store/slices/projectSlice';
import { fetchTasks } from '../../store/slices/taskSlice';
import {
  fetchProjectAttachments,
  uploadProjectAttachment,
  deleteProjectAttachment,
  markProjectAttachmentViewed,
} from '../../store/slices/attachmentSlice';

const ProjectDashboard = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentProject: project, error: projectError } = useSelector((state) => state.projects);
  const { tasks: allTasks } = useSelector((state) => state.tasks);
  const { byProject, uploading } = useSelector((state) => state.attachments);
  const { user: currentUser } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('Overview');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const statusRef = useRef(null);

  const taskList = Object.values(allTasks).filter(
    t => (t.project === id || t.project?._id === id)
  );
  const completedCount = taskList.filter(
    t => String(t.columnId) === 'done' || String(t.status).toLowerCase() === 'done'
  ).length;
  const activeMembersCount = project?.members?.length || 0;

  const projectAttachments = byProject[id] || [];

  const currentStatusConfig = getProjectStatus(project?.status);

  // Close status dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (statusRef.current && !statusRef.current.contains(e.target)) setStatusOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleStatusChange = async (newStatus) => {
    if (!project || newStatus === project.status) { setStatusOpen(false); return; }
    setUpdatingStatus(true);
    setStatusOpen(false);
    await dispatch(updateProjectAsync({ projectId: id, status: newStatus }));
    setUpdatingStatus(false);
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchProjectById(id));
      dispatch(fetchTasks(id));
    }
    return () => dispatch(clearCurrentProject());
  }, [dispatch, id]);

  // Load attachments when Files tab is activated
  useEffect(() => {
    if (activeTab === 'Files' && id) {
      dispatch(fetchProjectAttachments(id));
    }
  }, [activeTab, id, dispatch]);

  const tabs = ['Overview', 'Tasks', 'Board', 'Team', 'Chat', 'Files', 'Settings'];

  return (
    <MainLayout>
      <div className="p-8 space-y-6 animate-rise">
        <div>
          <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink transition-colors">
            <ChevronLeft size={16} />
            Projects
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
            <h1 className="text-3xl font-medium text-ink">{project?.name || projectError || 'Loading project'}</h1>

            {/* ── Status dropdown ─────────────────────── */}
            {project && (
              <div ref={statusRef} className="relative">
                <button
                  onClick={() => setStatusOpen((o) => !o)}
                  disabled={updatingStatus}
                  aria-haspopup="menu"
                  aria-expanded={statusOpen}
                  className="inline-flex h-8 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink transition-colors hover:bg-raised disabled:opacity-60"
                >
                  <span className={`h-2 w-2 rounded-full ${currentStatusConfig.mark}`} />
                  {updatingStatus ? 'Saving…' : currentStatusConfig.label}
                  <ChevronDown size={14} className="text-ink-3" />
                </button>

                {statusOpen && (
                  <div role="menu" className="absolute left-0 top-full z-30 mt-1.5 min-w-[176px] rounded-xl border border-line bg-surface p-1 shadow-float animate-rise">
                    {PROJECT_STATUSES.map((s) => (
                      <button
                        key={s.value}
                        role="menuitem"
                        onClick={() => handleStatusChange(s.value)}
                        className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-ink transition-colors hover:bg-raised"
                      >
                        <span className={`h-2 w-2 rounded-full ${s.mark}`} />
                        {s.label}
                        {s.value === project.status && <Check size={14} className="ml-auto text-ink-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* The Tasks and Board tabs have their own button */}
            {project && !['Tasks', 'Board'].includes(activeTab) && (
              <Button className="ml-auto" onClick={() => setIsAddModalOpen(true)}>
                <Plus size={16} className="mr-2" />
                New task
              </Button>
            )}
          </div>
        </div>

        {project && (
          <>
        <div role="tablist" className="flex gap-6 overflow-x-auto overflow-y-hidden border-b border-line">
          {tabs.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className={`-mb-px h-10 flex-shrink-0 border-b-2 text-sm font-medium transition-colors ${
                activeTab === tab ? 'border-lagoon text-ink' : 'border-transparent text-ink-3 hover:text-ink'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
            <div className="xl:col-span-2 space-y-6 min-w-0">
              <ProjectOverview projectId={id} />
              <MetricStrip
                metrics={[
                  { label: 'Tasks', value: taskList.length },
                  { label: 'Done', value: completedCount },
                  { label: 'People', value: activeMembersCount },
                ]}
              />
              <WeeklyChart data={getWeeklyData(taskList)} />
            </div>

            <div className="space-y-6">
              <TeamSection projectId={id} members={project.members} />
              <ActivityTimeline />
            </div>
          </div>
        )}

        {activeTab === 'Team' && (
          <div>
            <TeamSection projectId={id} members={project?.members} />
          </div>
        )}

        {activeTab === 'Tasks' && (
          <div>
            <ProjectTasks projectId={id} />
          </div>
        )}

        {activeTab === 'Board' && (
          <div>
            <ProjectBoard projectId={id} />
          </div>
        )}

        {activeTab === 'Chat' && (
          <div>
            <div className="bg-surface rounded-2xl border border-line overflow-hidden" style={{ height: 'calc(100vh - 280px)' }}>
              <div className="flex h-16 items-center border-b border-line px-6">
                <h2 className="text-base font-medium text-ink">Chat</h2>
                <p className="ml-3 text-sm text-ink-3">
                  {project.members?.length || 0} {project.members?.length === 1 ? 'person' : 'people'}
                </p>
              </div>
              <div className="flex flex-col" style={{ height: 'calc(100% - 64px)' }}>
                <ChatBox mode="project" contextId={id} members={project?.members || []} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Files' && (
          <div>
            <div className="bg-surface rounded-2xl border border-line p-6">
              <h2 className="mb-6 text-base font-medium text-ink">
                Files <span className="ml-2 text-sm font-normal text-ink-3">{projectAttachments.length}</span>
              </h2>
              <AttachmentsPanel
                attachments={projectAttachments}
                uploading={uploading}
                onUpload={(file) => dispatch(uploadProjectAttachment({ projectId: id, file }))}
                onDelete={(attachmentId) => dispatch(deleteProjectAttachment({ projectId: id, attachmentId }))}
                onView={(attachmentId) => dispatch(markProjectAttachmentViewed({ projectId: id, attachmentId }))}
                currentUser={currentUser}
                mode="project"
                members={project?.members || []}
              />
            </div>
          </div>
        )}

        {activeTab === 'Settings' && (
          <div className="rounded-2xl border border-dashed border-line-strong px-6 py-20 text-center">
            <h2 className="text-xl font-medium text-ink">Project settings are not available yet</h2>
            <p className="mt-2 text-sm text-ink-2">You can change the project status from the menu next to its name</p>
          </div>
        )}
          </>
        )}
      </div>
      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </MainLayout>
  );
};

export default ProjectDashboard;
