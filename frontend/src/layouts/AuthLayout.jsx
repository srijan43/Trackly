import React from 'react';
import Logo from '../components/ui/Logo';
import TransitMap from '../components/TransitMap';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-surface text-ink grid lg:grid-cols-[1.15fr_1fr]">
      <section className="on-rail sticky top-0 hidden h-screen flex-col overflow-hidden bg-rail lg:flex">
        <div className="p-10"><Logo /></div>
        <TransitMap className="min-h-0 w-full flex-1" />
        <div className="p-10 max-w-xl">
          <p className="text-4xl font-medium leading-tight tracking-tight text-white">
            See where every task stands, and what it is waiting for
          </p>
          <p className="mt-4 text-base text-rail-2">
            Boards, deadlines and team chat on one line, from to do to done
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-rise">
          <div className="lg:hidden mb-10 inline-flex rounded-lg bg-rail px-4 py-3"><Logo /></div>
          <h1 className="text-3xl font-medium text-ink">{title}</h1>
          <p className="mt-2 mb-8 text-sm text-ink-2">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
};

export default AuthLayout;
