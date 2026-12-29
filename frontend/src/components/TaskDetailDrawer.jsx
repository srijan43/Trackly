import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, Check } from 'lucide-react';
import AttachmentsPanel from './AttachmentsPanel';
import ChatBox from './ChatBox';
import {
  fetchTaskAttachments,
  uploadTaskAttachment,
  deleteTaskAttachment,
  markTaskAttachmentViewed,
} from '../store/slices/attachmentSlice';
import { updateTaskStatusAsync } from '../store/slices/taskSlice';
import { STAGES, getStage } from '../utils/stages';
import Avatar from './ui/Avatar';

const TaskDetailDrawer = ({ task, isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { byTask, uploading } = useSelector((state) => state.attachments);
  const { user: currentUser } = useSelector((state) => state.auth);
  const [activeSection, setActiveSection] = useState('details');
  const [statusOpen, setStatusOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const statusRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const h = (e) => { if (statusRef.current && !statusRef.current.contains(e.target)) setStatusOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Load attachments when drawer opens or task changes
  useEffect(() => {
    if (isOpen && task?._id) {
      dispatch(fetchTaskAttachments(task._id));
    }
  }, [isOpen, task?._id, dispatch]);

  if (!task) return null;

  const taskId = task._id || task.id;
  const taskAttachments = byTask[taskId] || [];

  // Normalize assignees (populated objects vs raw IDs)
  const assignees = (task.assignees || []).filter(Boolean).map((a) =>
    typeof a === 'object' ? a : { _id: a, username: '?' }
  );

  const formattedDate = task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : 'No due date';

  const currentStage = getStage(task.columnId);

  const handleStatusChange = async (stage) => {
    setStatusOpen(false);
    if (stage.id === currentStage.id) return;
    setUpdatingStatus(true);
    await dispatch(updateTaskStatusAsync({ taskId, status: stage.status, columnId: stage.id }));
    setUpdatingStatus(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 z-[60]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 h-full w-full max-w-xl bg-surface shadow-float z-[70] flex flex-col"
          >
            {/* ── Header ──────────────────────────────────────────────── */}
            <div className={`h-1.5 flex-shrink-0 ${currentStage.mark}`} />
            <div className="flex-shrink-0 px-6 pt-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  {task.project?.name && <p className="mb-1 truncate text-sm text-ink-3">{task.project.name}</p>}
                  <h2 className="text-2xl font-medium leading-tight text-ink">{task.title}</h2>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="-mr-2 rounded-lg p-2 text-ink-3 transition-colors hover:bg-raised hover:text-ink"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Section tabs */}
              <div className="mt-6 flex gap-6 border-b border-line">
                {[
                  { key: 'details',     label: 'Details' },
                  { key: 'attachments', label: `Files${taskAttachments.length > 0 ? ` ${taskAttachments.length}` : ''}` },
                  { key: 'chat',        label: 'Chat' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setActiveSection(key)}
                    className={`-mb-px h-10 border-b-2 text-sm font-medium transition-colors ${
                      activeSection === key ? 'border-lagoon text-ink' : 'border-transparent text-ink-3 hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Scrollable content ───────────────────────────────────── */}
            <div className="flex-1 overflow-y-auto">

              {/* DETAILS section */}
              {activeSection === 'details' && (
                <div className="px-6 py-6 space-y-8">
                  <dl className="grid grid-cols-[7rem_1fr] items-center gap-y-4 text-sm">
                    <dt className="text-ink-3">Status</dt>
                    <dd ref={statusRef} className="relative">
                      <button
                        onClick={() => setStatusOpen(o => !o)}
                        disabled={updatingStatus}
                        aria-haspopup="menu"
                        aria-expanded={statusOpen}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-opacity hover:opacity-80 disabled:opacity-60 ${currentStage.soft}`}
                      >
                        {updatingStatus ? 'Saving…' : currentStage.label}
                        <ChevronDown size={14} />
                      </button>
                      {statusOpen && (
                        <div role="menu" className="absolute left-0 top-full z-50 mt-1.5 min-w-[176px] rounded-xl border border-line bg-surface p-1 shadow-float animate-rise">
                          {STAGES.map((stage) => (
                            <button
                              key={stage.id}
                              role="menuitem"
                              onClick={() => handleStatusChange(stage)}
                              className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-ink transition-colors hover:bg-raised"
                            >
                              <span className={`h-2 w-2 rounded-full ${stage.mark}`} />
                              {stage.label}
                              {stage.id === currentStage.id && <Check size={14} className="ml-auto text-ink-3" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </dd>

                    <dt className="text-ink-3">Assigned to</dt>
                    <dd className="flex flex-wrap gap-x-4 gap-y-2 text-ink">
                      {assignees.length > 0 ? assignees.map((a) => (
                        <span key={a._id} className="inline-flex items-center gap-2">
                          <Avatar name={a.username} src={a.avatar} size="sm" />
                          {a.username}
                        </span>
                      )) : 'No one'}
                    </dd>

                    <dt className="text-ink-3">Due</dt>
                    <dd className="text-ink">{formattedDate}</dd>

                    <dt className="text-ink-3">Priority</dt>
                    <dd className="text-ink">{task.priority}</dd>
                  </dl>

                  <div>
                    <h3 className="mb-2 text-sm font-medium text-ink">Description</h3>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-ink-2">
                      {task.description || 'No description'}
                    </p>
                  </div>

                  {/* Comments placeholder */}
                  <div>
                    <h3 className="mb-2 text-sm font-medium text-ink">Comments</h3>
                    <p className="text-sm text-ink-3">Not available yet. Use the Chat tab to discuss this task</p>
                  </div>
                </div>
              )}

              {/* ATTACHMENTS section */}
              {activeSection === 'attachments' && (
                <div className="px-6 py-6">
                  <AttachmentsPanel
                    attachments={taskAttachments}
                    uploading={uploading}
                    onUpload={(file) => dispatch(uploadTaskAttachment({ taskId, file }))}
                    onDelete={(attachmentId) => dispatch(deleteTaskAttachment({ taskId, attachmentId }))}
                    onView={(attachmentId) => dispatch(markTaskAttachmentViewed({ taskId, attachmentId }))}
                    currentUser={currentUser}
                    mode="task"
                    members={assignees}
                  />
                </div>
              )}

              {/* CHAT section */}
              {activeSection === 'chat' && (
                <div className="flex flex-col" style={{ height: 'calc(100vh - 170px)' }}>
                  <ChatBox mode="task" contextId={taskId} members={assignees} />
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TaskDetailDrawer;
