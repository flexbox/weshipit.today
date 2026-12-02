'use client';

import { Button } from '@weshipit/ui/button/button';
import { type MouseEvent, useState } from 'react';
import { DeleteLeadButton } from './delete-lead-button';
import {
  dateFormat,
  FollowupBadge,
  followupStatus,
  MarkRepliedForm,
  NewsletterBadge,
} from './lead-format';
import { LeadSheet } from './lead-sheet';
import type { LeadWithDraft } from './leads-table';

/** Clicks on these keep their own behavior instead of opening the sheet. */
const INTERACTIVE = 'a, button, input, select, textarea, label, form';

/**
 * Clicking a row opens its lead sheet. The email cell is the row's button,
 * so keyboard users reach the sheet too. "Envoyer « Merci ! »" opens the
 * sheet as well: the email is always read, and maybe edited, before it goes.
 *
 * Below sm, each row stacks (email, then follow-up, date and delete), so no
 * action hides past a scroll edge. Prénom, Origine and UTM show from xl up.
 */
export function LeadsRows({
  leads,
  returnTo,
}: {
  leads: LeadWithDraft[];
  returnTo: string;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  // Kept after closing, so the sheet still has content while it slides out.
  const selected = leads.find((lead) => lead.id === selectedId) ?? null;

  const show = (id: string) => {
    setSelectedId(id);
    setOpen(true);
  };
  const onRowClick = (event: MouseEvent<HTMLTableRowElement>, id: string) => {
    if ((event.target as HTMLElement).closest(INTERACTIVE)) return;
    // Selecting text in a row is not a click on it.
    if (window.getSelection()?.toString()) return;
    show(id);
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm max-sm:block">
          <thead className="text-slate-500 max-sm:hidden dark:text-slate-400">
            <tr>
              <th className="py-2 pr-4 font-medium">Email</th>
              <th className="py-2 pr-4 font-medium max-xl:hidden">Prénom</th>
              <th className="py-2 pr-4 font-medium max-xl:hidden">Origine</th>
              <th className="py-2 pr-4 font-medium max-xl:hidden">UTM</th>
              <th className="py-2 pr-4 font-medium">Newsletter</th>
              <th className="py-2 pr-4 font-medium">Suivi</th>
              <th className="py-2 pr-4 font-medium">Date</th>
              <th className="py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="text-slate-800 max-sm:block dark:text-slate-200">
            {leads.map((lead) => {
              const status = followupStatus(lead);
              const isSelected = open && lead.id === selectedId;
              return (
                <tr
                  key={lead.id}
                  onClick={(event) => onRowClick(event, lead.id)}
                  data-selected={isSelected || undefined}
                  className="group cursor-pointer transition-colors duration-150 hover:bg-slate-950/[0.04] data-selected:bg-blue-50 max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:gap-x-3 max-sm:gap-y-2 max-sm:py-3 dark:hover:bg-white/[0.06] dark:data-selected:bg-blue-400/10"
                >
                  <td className="py-2 pr-4 max-sm:w-full max-sm:p-0">
                    <button
                      type="button"
                      onClick={() => show(lead.id)}
                      aria-haspopup="dialog"
                      className="cursor-pointer text-left break-all underline decoration-slate-300 underline-offset-2 group-hover:decoration-current focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:decoration-slate-600"
                    >
                      {lead.email}
                    </button>
                  </td>
                  <td className="py-2 pr-4 max-xl:hidden">
                    {lead.first_name ?? '—'}
                  </td>
                  <td className="py-2 pr-4 max-xl:hidden">
                    {lead.lead_magnets?.title ?? lead.source}
                  </td>
                  <td className="py-2 pr-4 max-xl:hidden">
                    {lead.utm_source ?? '—'}
                  </td>
                  <td className="py-2 pr-4 max-sm:hidden">
                    <NewsletterBadge lead={lead} />
                  </td>
                  <td className="py-2 pr-4 max-sm:p-0">
                    <div className="flex items-center gap-2 whitespace-nowrap max-sm:flex-wrap">
                      <FollowupBadge lead={lead} />
                      {status === 'to_contact' && !lead.unsubscribed_at && (
                        <Button
                          as="button"
                          size="sm"
                          variant="outline"
                          aria-haspopup="dialog"
                          onClick={() => show(lead.id)}
                        >
                          Envoyer « Merci ! »
                        </Button>
                      )}
                      {status === 'sent' && (
                        <MarkRepliedForm id={lead.id} returnTo={returnTo} />
                      )}
                    </div>
                  </td>
                  <td className="py-2 pr-4 tabular-nums max-sm:p-0 max-sm:text-slate-500 dark:max-sm:text-slate-400">
                    {dateFormat.format(new Date(lead.created_at))}
                  </td>
                  <td className="py-2 text-right max-sm:ml-auto max-sm:p-0">
                    <DeleteLeadButton
                      email={lead.email}
                      id={lead.id}
                      returnTo={returnTo}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <LeadSheet
        lead={selected}
        open={open && selected !== null}
        onClose={() => setOpen(false)}
        returnTo={returnTo}
      />
    </>
  );
}
