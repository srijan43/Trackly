import React from 'react';
import { useSelector } from 'react-redux';
import Modal from './ui/Modal';

const getScoreMark = (score) => {
  if (score >= 80) return 'bg-lagoon';
  if (score >= 60) return 'bg-marigold';
  return 'bg-garnet';
};

const AIEvaluationModal = ({ isOpen, onClose, user }) => {
  const { aiEvaluation, aiEvaluationLoading } = useSelector((state) => state.team);

  if (!isOpen) return null;

  return (
    <Modal title="AI productivity report" subtitle={user?.username} onClose={onClose}>
      <div className="overflow-y-auto px-6 pb-6">
        {aiEvaluationLoading ? (
          <div className="flex h-56 flex-col items-center justify-center gap-4 text-sm text-ink-2">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-lagoon border-t-transparent" />
            Reading task history
          </div>
        ) : aiEvaluation ? (
          <>
            <p className="text-5xl font-medium leading-none tracking-tight">
              {aiEvaluation.productivityScore}
              <span className="ml-2 text-base tracking-normal text-ink-3">out of 100</span>
            </p>
            <div className="mt-4 h-1.5 rounded-full bg-raised">
              <div
                className={`h-full rounded-full ${getScoreMark(aiEvaluation.productivityScore)}`}
                style={{ width: `${aiEvaluation.productivityScore}%` }}
              />
            </div>

            <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
              <div className="flex gap-6 py-3">
                <dt className="w-36 flex-shrink-0 text-ink-3">Work style</dt>
                <dd className="font-medium">{aiEvaluation.workStyle}</dd>
              </div>
              <div className="flex gap-6 py-3">
                <dt className="w-36 flex-shrink-0 text-ink-3">Suggested action</dt>
                <dd className="font-medium">{aiEvaluation.incrementImpact}</dd>
              </div>
            </dl>

            <h3 className="mt-6 text-sm font-medium">Summary for the manager</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{aiEvaluation.summary}</p>

            {aiEvaluation.lastEvaluatedAt && (
              <p className="mt-6 text-xs text-ink-3">
                Generated {new Date(aiEvaluation.lastEvaluatedAt).toLocaleString()}
              </p>
            )}
          </>
        ) : (
          <p className="py-16 text-center text-sm text-ink-2">The report could not be created. Close this and try again</p>
        )}
      </div>
    </Modal>
  );
};

export default AIEvaluationModal;
