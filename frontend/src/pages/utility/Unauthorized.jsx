import React from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import Button from '../../components/ui/Button';

const Unauthorized = () => {
  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-8 text-center">
      <span className="mb-8 flex h-14 w-14 items-center justify-center rounded-full bg-garnet-soft text-garnet-ink">
        <Lock size={24} strokeWidth={1.75} />
      </span>
      <h1 className="text-3xl font-medium text-ink">Admins only</h1>
      <p className="mt-3 mb-8 max-w-sm text-sm text-ink-2">Your account cannot open this page. An admin can change your role</p>
      <Link to="/dashboard"><Button>Open overview</Button></Link>
    </div>
  );
};

export default Unauthorized;
