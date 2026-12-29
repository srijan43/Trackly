import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-8 text-center">
      <svg width="240" height="32" viewBox="0 0 240 32" fill="none" aria-hidden="true" className="mb-10">
        <path d="M0 16h80" stroke="var(--lagoon)" strokeWidth="8" />
        <path d="M84 16h60" stroke="var(--marigold)" strokeWidth="8" />
        <path d="M148 16h60" stroke="var(--garnet)" strokeWidth="8" />
        <path d="M212 2v28" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <h1 className="text-3xl font-medium text-ink">This line ends here</h1>
      <p className="mt-3 mb-8 max-w-sm text-sm text-ink-2">The page was moved or never existed</p>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => navigate(-1)}>Go back</Button>
        <Link to="/dashboard"><Button>Open overview</Button></Link>
      </div>
    </div>
  );
};

export default NotFound;
