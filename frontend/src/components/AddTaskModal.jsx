import React, { useState, useEffect, useMemo } from 'react';
import Button from './ui/Button';
import Modal from './ui/Modal';
import Field from './ui/Field';
import Segmented from './ui/Segmented';
import { STAGES } from '../utils/stages';
import { useDispatch, useSelector } from 'react-redux';
import { addTaskAsync } from '../store/slices/taskSlice';
import { fetchProjects } from '../store/slices/projectSlice';
import { useParams } from 'react-router-dom';

const priorities = ['Low', 'Medium', 'High'];

const AddTaskModal = ({ isOpen, onClose, projectId: projectIdProp }) => {
  const { id: projectIdParam } = useParams();
  const knownProjectId = projectIdProp || projectIdParam || '';

  const dispatch = useDispatch();
  const { items: projects } = useSelector((state) => state.projects);
  const { user } = useSelector((state) => state.auth);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(knownProjectId);
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('To Do');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // When modal opens: ensure projects are loaded, pre-fill project if known
  useEffect(() => {
    if (isOpen) {
      dispatch(fetchProjects());
      setSelectedProjectId(knownProjectId);
      setAssigneeId('');
      setError('');
    }
  }, [isOpen, dispatch, knownProjectId]);

  // Derive members of the currently selected project
  const selectedProject = useMemo(
    () => projects.find((p) => p._id === selectedProjectId),
    [projects, selectedProjectId]
  );

  const projectMembers = useMemo(() => {
    if (!selectedProject) return [];
    // members is an array of populated user objects (from backend populate)
    return selectedProject.members || [];
  }, [selectedProject]);

  // Auto-select first member or current user when project changes
  useEffect(() => {
    if (!projectMembers.length) { setAssigneeId(''); return; }
    const meInProject = projectMembers.find((m) => m._id === user?._id);
    setAssigneeId(meInProject?._id || projectMembers[0]?._id || '');
  }, [projectMembers, user]);

  if (!isOpen) return null;

  const reset = () => {
    setTitle('');
    setDescription('');
    setSelectedProjectId(knownProjectId);
    setAssigneeId('');
    setPriority('Medium');
    setStatus('To Do');
    setDueDate('');
    setError('');
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) { setError('Add a title'); return; }
    if (!selectedProjectId) { setError('Choose a project'); return; }
    if (!dueDate) { setError('Set a due date'); return; }

    setSubmitting(true);
    try {
      await dispatch(addTaskAsync({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate,
        assignees: assigneeId ? [assigneeId] : [],
        project: selectedProjectId,
        columnId: STAGES.find((stage) => stage.status === status)?.id || 'todo',
      })).unwrap();
      reset();
      onClose();
    } catch (err) {
      setError(err || 'The task was not created. Try again');
    } finally {
      setSubmitting(false);
    }
  };

  const isProjectFixed = Boolean(knownProjectId);

  return (
    <Modal
      title="New task"
      subtitle={isProjectFixed && selectedProject ? selectedProject.name : undefined}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-5 overflow-y-auto px-6 pb-6">
          {error && (
            <p className="rounded-lg bg-garnet-soft px-4 py-3 text-sm text-garnet-ink">{error}</p>
          )}

          <Field label="Title">
            <input
              type="text"
              required
              autoFocus
              placeholder="What needs to be done"
              className="field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <Field label="Description">
            <textarea
              placeholder="Optional details"
              className="field h-24 resize-none py-2.5"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>

          {/* Only shown when the project is not already known */}
          {!isProjectFixed && (
            <Field label="Project">
              <select
                required
                className="field"
                value={selectedProjectId}
                onChange={(e) => { setSelectedProjectId(e.target.value); setAssigneeId(''); }}
              >
                <option value="">Choose a project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </Field>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Assign to">
              <select
                required
                disabled={!selectedProjectId}
                className="field"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
              >
                {!selectedProjectId && <option value="">Choose a project first</option>}
                {selectedProjectId && projectMembers.length === 0 && (
                  <option value="">No members in project</option>
                )}
                {projectMembers.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.username} ({member.email})
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Due date">
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                className="field"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="mb-1.5 block text-sm font-medium text-ink">Priority</span>
              <Segmented label="Priority" options={priorities} value={priority} onChange={setPriority} className="[&>button]:px-2" />
            </div>
            <Field label="Status">
              <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STAGES.map((stage) => (
                  <option key={stage.id} value={stage.status}>{stage.label}</option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        <div className="flex flex-shrink-0 justify-end gap-3 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" loading={submitting} disabled={!selectedProjectId || !dueDate || submitting}>
            Create task
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddTaskModal;
