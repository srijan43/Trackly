import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import API from '../utils/api';
import { STAGES, countStages, getProjectStatus } from '../utils/stages';
import Track from './ui/Track';
import { AvatarStack } from './ui/Avatar';

const ProjectOverview = ({ projectId } = {}) => {
  const { items: projects, currentProject } = useSelector((state) => state.projects);
  // If a specific projectId is provided (e.g. from ProjectDashboard), use that project;
  // otherwise fall back to the first Active project (used on GlobalDashboard).
  const activeProject = projectId
    ? (currentProject?._id === projectId ? currentProject : projects.find(p => p._id === projectId))
    : projects.find(p => p.status === 'Active') || projects[0];

  // Fetched directly, so the panel is right whichever tasks the page has loaded
  const [fetched, setFetched] = useState({ projectId: null, tasks: null });
  const tasks = fetched.projectId === activeProject?._id ? fetched.tasks : null;

  useEffect(() => {
    const id = activeProject?._id;
    if (!id) return;
    let current = true;
    API.get(`/tasks/project/${id}`)
      .then((res) => current && setFetched({ projectId: id, tasks: res.data.tasks || [] }))
      .catch(() => current && setFetched({ projectId: id, tasks: [] }));
    return () => { current = false; };
  }, [activeProject?._id]);

  if (!activeProject) {
    return (
      <section className="on-rail rounded-2xl bg-rail p-8 text-rail-ink">
        <h2 className="text-2xl font-medium">No active projects</h2>
        <p className="mt-2 mb-10 text-sm text-rail-2">Create a project and its progress shows up here</p>
        <Track counts={countStages([])} size="lg" />
      </section>
    );
  }

  const loaded = tasks !== null;
  const counts = countStages(tasks || []);
  const total = tasks?.length || 0;
  const progress = loaded
    ? (total > 0 ? Math.round((counts.done / total) * 100) : 0)
    : (activeProject.progress || 0);
  const status = getProjectStatus(activeProject.status);

  return (
    <section className="on-rail rounded-2xl bg-rail p-8 text-rail-ink">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm text-rail-2">
            <span className={`h-2 w-2 rounded-full ${status.mark}`} />
            {status.label}
          </p>
          <h2 className="mt-2 text-2xl font-medium">{activeProject.name}</h2>
          {activeProject.description && (
            <p className="mt-1 max-w-lg text-sm text-rail-2 line-clamp-2">{activeProject.description}</p>
          )}
        </div>
        <AvatarStack people={activeProject.members} ring="ring-rail" />
      </div>

      <div className="mt-10 mb-4 flex items-end justify-between gap-4">
        <p className="text-5xl font-medium leading-none tracking-tight">
          {progress}%<span className="ml-3 text-base tracking-normal text-rail-2">done</span>
        </p>
        <p className="text-sm text-rail-2">
          {activeProject.deadline ? `Due ${format(new Date(activeProject.deadline), 'd MMM yyyy')}` : 'No deadline set'}
        </p>
      </div>

      <Track counts={counts} size="lg" />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {[...STAGES].reverse().map((stage) => (
            <li key={stage.id} className="flex items-center gap-2 text-rail-2">
              <span className={`h-2 w-2 rounded-full ${stage.mark}`} />
              {stage.label}
              <span className="font-medium text-white">{loaded ? counts[stage.id] : '–'}</span>
            </li>
          ))}
        </ul>
        {!projectId && (
          <Link to={`/projects/${activeProject._id}`} className="group inline-flex items-center gap-1.5 text-sm font-medium text-white">
            Open project
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </section>
  );
};

export default ProjectOverview;
