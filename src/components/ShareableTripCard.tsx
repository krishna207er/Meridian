import React, { useState } from 'react';
import { Check, Copy, Link2, Printer } from 'lucide-react';
import { TripEvaluation, TripPlannerInputs } from '../types/trip';
import { formatDurationHours, formatInr, MONTH_NAMES } from '../services/tripCalculator';

interface ShareableTripCardProps {
  evaluation: TripEvaluation;
  inputs: TripPlannerInputs;
  onPrint: () => void;
}

export const ShareableTripCard: React.FC<ShareableTripCardProps> = ({
  evaluation,
  inputs,
  onPrint,
}) => {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const {
    origin,
    destination,
    surfaceDistanceKm,
    selectedTransport,
    selectedStay,
    dailyExpensesTotalInr,
    totalTripCostInr,
    costPerPersonInr,
    totalGroupBudgetInr,
    budgetDeltaInr,
    seasonFit,
  } = evaluation;

  const monthText =
    inputs.travelMonth === 'any' ? 'Flexible Dates' : MONTH_NAMES[inputs.travelMonth];

  const handleCopySummaryText = async () => {
    const lines = [
      `MERIDIAN GROUP TRIP BRIEF`,
      `Route: ${origin.name} -> ${destination.name}, ${destination.state} (${surfaceDistanceKm} km)`,
      `Group: ${inputs.people} friends · ${inputs.days} Days / ${inputs.nights} Nights · ${monthText}`,
      ``,
      `1. Transport: ${selectedTransport.classLabel} (~${formatDurationHours(
        selectedTransport.oneWayHours
      )} one-way)`,
      `   Round-trip: ${formatInr(selectedTransport.roundTripPerPersonInr)}/person · ${formatInr(
        selectedTransport.roundTripGroupInr
      )} group`,
      `2. Stay: ${selectedStay.tierLabel} (${selectedStay.unitsNeeded} ${
        selectedStay.unitLabel
      }${selectedStay.unitsNeeded > 1 ? 's' : ''} × ${inputs.nights} nights)`,
      `   Stay cost: ${formatInr(selectedStay.perPersonStayInr)}/person · ${formatInr(
        selectedStay.totalNightsCostInr
      )} group`,
      `3. Daily Food & Local Transit (${inputs.days}d): ${formatInr(
        dailyExpensesTotalInr
      )} group`,
      ``,
      `TOTAL ESTIMATE: ${formatInr(totalTripCostInr)} (${formatInr(costPerPersonInr)} / person)`,
      `Target Budget: ${formatInr(totalGroupBudgetInr)} (${
        budgetDeltaInr >= 0
          ? `${formatInr(budgetDeltaInr)} under budget`
          : `${formatInr(Math.abs(budgetDeltaInr))} over budget`
      })`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2200);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  const handleCopyShareLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('from', inputs.originId);
    url.searchParams.set('to', destination.id);
    url.searchParams.set('people', String(inputs.people));
    url.searchParams.set('budget', String(inputs.budgetAmountInr));
    url.searchParams.set('mode', inputs.budgetMode);
    url.searchParams.set('days', String(inputs.days));
    url.searchParams.set('nights', String(inputs.nights));
    url.searchParams.set('tr', selectedTransport.id);
    url.searchParams.set('stay', selectedStay.tierId);
    if (inputs.travelMonth !== 'any') {
      url.searchParams.set('month', String(inputs.travelMonth));
    } else {
      url.searchParams.delete('month');
    }

    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <section
      id="summary"
      aria-label="Shareable and Printable Trip Summary"
      className="print-only-card bg-white border border-[#E4E1DA] rounded-lg p-6 sm:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#ECE9E2]">
        <div>
          <p className="text-xs font-mono text-[#78716C] tracking-wide">
            MERIDIAN TRIP DOSSIER · {monthText.toUpperCase()}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] mt-1">
            {origin.name} to {destination.name}
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            {inputs.people} friends · {inputs.days} days / {inputs.nights} nights · {seasonFit}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopySummaryText}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F3F1EC] hover:bg-[#E7E3DA] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedText ? (
              <Check className="w-3.5 h-3.5 text-[#166534]" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedText ? 'Copied Summary' : 'Copy Group Text'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F3F1EC] hover:bg-[#E7E3DA] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-[#166534]" aria-hidden="true" />
            ) : (
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{copiedLink ? 'Link Copied' : 'Copy Share Link'}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Summary Definition Ledger */}
      <dl className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-b border-[#ECE9E2]">
        <div>
          <dt className="text-xs font-medium text-[#78716C]">Transport Plan</dt>
          <dd className="mt-1.5 text-sm font-medium text-[#1C1917]">
            {selectedTransport.classLabel}
          </dd>
          <dd className="text-xs text-[#57534E] mt-0.5">
            {formatDurationHours(selectedTransport.oneWayHours)} one-way ·{' '}
            {selectedTransport.transferNote}
          </dd>
          <dd className="font-mono text-sm font-medium text-[#1C1917] tabular-nums mt-2">
            {formatInr(selectedTransport.roundTripGroupInr)}{' '}
            <span className="text-xs font-normal text-[#78716C]">
              ({formatInr(selectedTransport.roundTripPerPersonInr)}/pp)
            </span>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#78716C]">Accommodation Plan</dt>
          <dd className="mt-1.5 text-sm font-medium text-[#1C1917]">
            {selectedStay.tierLabel}
          </dd>
          <dd className="text-xs text-[#57534E] mt-0.5">
            {selectedStay.unitsNeeded} {selectedStay.unitLabel}
            {selectedStay.unitsNeeded > 1 ? 's' : ''} × {inputs.nights} nights ·{' '}
            {selectedStay.guestsPerUnitLabel}
          </dd>
          <dd className="font-mono text-sm font-medium text-[#1C1917] tabular-nums mt-2">
            {formatInr(selectedStay.totalNightsCostInr)}{' '}
            <span className="text-xs font-normal text-[#78716C]">
              ({formatInr(selectedStay.perPersonStayInr)}/pp)
            </span>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-[#78716C]">
            Daily Food & Local Transit
          </dt>
          <dd className="mt-1.5 text-sm font-medium text-[#1C1917]">
            {inputs.days} Days On-Ground Buffer
          </dd>
          <dd className="text-xs text-[#57534E] mt-0.5">
            Covers meals, scooter/cab splits, and entry passes
          </dd>
          <dd className="font-mono text-sm font-medium text-[#1C1917] tabular-nums mt-2">
            {formatInr(dailyExpensesTotalInr)}{' '}
            <span className="text-xs font-normal text-[#78716C]">
              ({formatInr(Math.round(dailyExpensesTotalInr / inputs.people))}/pp)
            </span>
          </dd>
        </div>
      </dl>

      {/* Final Split Footer */}
      <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#78716C]">
            Estimated Split Across {inputs.people} Friends
          </p>
          <p className="font-mono text-2xl font-medium text-[#1C1917] tabular-nums mt-0.5">
            {formatInr(costPerPersonInr)}{' '}
            <span className="text-sm font-sans font-normal text-[#57534E]">
              per person · {formatInr(totalTripCostInr)} total
            </span>
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs text-[#78716C]">
            Against {formatInr(totalGroupBudgetInr)} target
          </p>
          <p
            className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
              budgetDeltaInr >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
            }`}
          >
            {budgetDeltaInr >= 0
              ? `${formatInr(budgetDeltaInr)} remaining buffer`
              : `${formatInr(Math.abs(budgetDeltaInr))} over target budget`}
          </p>
        </div>
      </div>
    </section>
  );
};
