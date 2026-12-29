import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { fetchProjects } from '../../store/slices/projectSlice';
import { fetchAllTasks } from '../../store/slices/taskSlice';
import { countStages, getProjectStatus } from '../../utils/stages';
import Track from '../../components/ui/Track';
import { AvatarStack } from '../../components/ui/Avatar';
import MainLayout from '../../layouts/MainLayout';
import Button from '../../components/ui/Button';
import {
  LayoutGrid,
  List as ListIcon,
  Search,
  Plus
} from 'lucide-react';
import CreateProjectModal from '../../components/CreateProjectModal';

const formatDeadline = (deadline) => (deadline ? `Due ${format(new Date(deadline), 'd MMM')}` : 'No deadline');

const ProjectCard = ({ project, counts, viewType }) => {
  const status = getProjectStatus(project.status);
  const progress = project.progress || 0;

  if (viewType === 'grid') {
    return (
      <Link
        to={`/projects/${project._id}`}
        className="flex flex-col rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line-strong"
      >
        <span className="flex items-center gap-2 text-sm text-ink-2">
          <span className={`h-2 w-2 rounded-full ${status.mark}`} />
          {status.label}
        </span>
        <h2 className="mt-3 truncate text-xl font-medium text-ink">{project.name}</h2>
        <p className="mt-1 mb-8 h-10 text-sm text-ink-2 line-clamp-2">{project.description || 'No description'}</p>

        <div className="mt-auto">
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <span className="font-medium text-ink">{progress}% done</span>
            <span className="text-ink-3">{formatDeadline(project.deadline)}</span>
          </div>
          <Track counts={counts} />
          <div className="mt-6"><AvatarStack people={project.members} /></div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/projects/${project._id}`}
      className="flex items-center gap-6 px-6 py-4 transition-colors hover:bg-raised"
    >
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-sm font-medium text-ink">{project.name}</h2>
        <p className="truncate text-sm text-ink-3">{project.description || 'No description'}</p>
      </div>
      <div className="hidden w-40 md:block"><Track counts={counts} /></div>
      <span className="hidden w-12 text-right text-sm text-ink md:block">{progress}%</span>
      <span className="hidden w-28 text-sm text-ink-3 lg:block">{formatDeadline(project.deadline)}</span>
      <span className="flex w-24 items-center gap-2 text-sm text-ink-2">
        <span className={`h-2 w-2 rounded-full ${status.mark}`} />
        {status.label}
      </span>
    </Link>
  );
};

const Projects = () => {
  const [viewType, setViewType] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const dispatch = useDispatch();
  const { items: projects, loading } = useSelector((state) => state.projects);
  const { tasks } = useSelector((state) => state.tasks);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchAllTasks()); // stage counts for each project's track
  }, [dispatch]);

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'All Status' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getCounts = (projectId) =>
    countStages(Object.values(tasks).filter((t) => (t.project?._id || t.project) === projectId));

  return (
    <MainLayout>
      <div className="p-8 animate-rise">
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <h1 className="mr-auto text-3xl font-medium text-ink">Projects</h1>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" size={16} />
            <input
              type="text"
              aria-label="Search projects"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects"
              className="w-full pl-9 pr-3 h-10 rounded-lg border border-line-strong bg-surface text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-lagoon focus:ring-3 focus:ring-lagoon/20"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 h-10 rounded-lg border border-line-strong bg-surface text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-lagoon focus:ring-3 focus:ring-lagoon/20"
          >
            <option value="All Status">All statuses</option>
            <option>Active</option>
            <option>Completed</option>
            <option>Delayed</option>
            <option value="On Hold">On hold</option>
            <option>Review</option>
          </select>
          <div className="flex h-10 items-center rounded-lg border border-line-strong bg-surface p-1">
            {[['grid', LayoutGrid, 'Grid view'], ['list', ListIcon, 'List view']].map(([type, Icon, label]) => (
              <button
                key={type}
                aria-label={label}
                aria-pressed={viewType === type}
                onClick={() => setViewType(type)}
                className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${viewType === type ? 'bg-raised text-ink' : 'text-ink-3 hover:text-ink'}`}
              >
                <Icon size={16} />
              </button>
            ))}
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus size={16} className="mr-2" />
            New project
          </Button>
        </div>

        {loading && projects.length === 0 ? (
          <p className="py-20 text-center text-sm text-ink-3">Loading projects</p>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong px-6 py-20 text-center">
            <h2 className="text-xl font-medium text-ink">
              {projects.length === 0 ? 'No projects yet' : 'No matching projects'}
            </h2>
            <p className="mt-2 text-sm text-ink-2">
              {projects.length === 0 ? 'A project holds its tasks, team, files and chat' : 'Try a different search or status'}
            </p>
            {projects.length === 0 && (
              <Button className="mt-6" onClick={() => setIsCreateModalOpen(true)}>
                <Plus size={16} className="mr-2" />
                New project
              </Button>
            )}
          </div>
        ) : (
          <div className={viewType === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
            : 'divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface'}
          >
            {filteredProjects.map(project => (
              <ProjectCard key={project._id} project={project} counts={getCounts(project._id)} viewType={viewType} />
            ))}
          </div>
        )}
      </div>
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </MainLayout>
  );
};

export default Projects;
