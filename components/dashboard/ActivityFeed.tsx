import Link from 'next/link';

import { Check, Clock, Flag, Pencil, ThumbsDown, XCircle } from '@/components/ui/icons';
import type { ActivityEvent } from '@/lib/activity';
import { describeActivityGroup, groupActivity } from '@/lib/activity-groups';
import { formatRelativeTime } from '@/lib/relativeTime';

function EventIcon({ event }: { event: ActivityEvent }) {
  if (event.kind === 'AnalysisFinished') {
    if (event.status === 'Failed') return <XCircle aria-hidden="true" size={14} className="text-[--color-error]" />;
    if (event.status === 'Queued' || event.status === 'Processing') return <Clock aria-hidden="true" size={14} />;
    return <Check aria-hidden="true" size={14} />;
  }
  if (event.kind === 'DecisionRecorded') {
    if (event.action === 'Reject') return <ThumbsDown aria-hidden="true" size={14} className="text-[--color-error]" />;
    if (event.action === 'Modify' || event.action === 'Override') return <Pencil aria-hidden="true" size={14} />;
    return <Check aria-hidden="true" size={14} />;
  }
  return <Flag aria-hidden="true" size={14} />;
}

/**
 * "Recent activity" (Figma `03 — Dashboard`): analysis runs, designer
 * decisions and developer flags across every handoff, newest first.
 * Back-to-back events of the same kind on the same handoff share one row
 * ("Rejected 7 findings"), shown at the newest event's time.
 */
export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  const groups = groupActivity(events);
  return (
    <section className="overflow-hidden rounded-[12px] border border-[--color-border] bg-white">
      <h2 className="m-0 border-b border-[--color-border] p-4 text-[14px] font-medium leading-5 text-[--color-text-primary]">
        Recent activity
      </h2>
      {events.length === 0 ? (
        <p className="m-0 px-4 py-3 text-[14px] leading-5 text-[--color-text-secondary]">No activity yet.</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {groups.map((group, index) => (
            <li
              key={`${group.latest.kind}-${group.latest.id}`}
              className={`flex items-start gap-3 px-4 py-3 ${index < groups.length - 1 ? 'border-b border-[--color-border]' : ''}`}
            >
              <span className="pt-0.5 text-[--color-text-secondary]">
                <EventIcon event={group.latest} />
              </span>
              <span className="flex min-w-0 flex-1 items-center justify-between gap-4">
                <span className="truncate text-[14px] leading-5 text-[--color-text-body]">
                  {describeActivityGroup(group)} ·{' '}
                  <Link href={`/handoffs/${group.latest.handoffId}`} className="text-[--color-primary] hover:underline">
                    {group.latest.handoffName}
                  </Link>
                </span>
                <span className="shrink-0 text-[12px] leading-4 text-[--color-text-secondary]">
                  {formatRelativeTime(group.latest.at)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
