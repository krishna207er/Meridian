import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { TripEvaluation } from '../types/trip';
import { formatDurationHours, formatInr } from '../services/tripCalculator';
import { DestinationPlate } from './DestinationPlate';

interface DestinationCardProps {
  evaluation: TripEvaluation;
  isSelected: boolean;
  onSelect: () => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  evaluation,
  isSelected,
  onSelect,
}) => {
  const {
    destination,
    surfaceDistanceKm,
    selectedTransport,
    selectedStay,
    costPerPersonInr,
    totalTripCostInr,
    budgetDeltaInr,
    budgetStatus,
    seasonFit,
  } = evaluation;

  const peopleCount = Math.max(1, Math.round(totalTripCostInr / Math.max(1, costPerPersonInr)));
  const perPersonDelta = Math.round(Math.abs(budgetDeltaInr) / peopleCount);

  return (
    <article
      className={`group flex flex-col bg-white rounded-lg overflow-hidden transition-colors duration-150 ${
        isSelected
          ? 'border border-[#1B4332] ring-1 ring-[#1B4332]'
          : 'border border-[#E4E1DA] hover:border-[#B8B2A6]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={isSelected}
        className="flex flex-col flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
      >
        <DestinationPlate
          destination={destination}
          className="w-full aspect-[4/3] border-b border-[#ECE9E2]"
        />

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            {/* Clean unboxed metadata kicker with typographic separators */}
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#78716C] tabular-nums">
              <span>{destination.archetype}</span>
              <span aria-hidden="true">·</span>
              <span>{destination.state}</span>
              <span aria-hidden="true">·</span>
              <span>{surfaceDistanceKm} km</span>
              <span aria-hidden="true">·</span>
              <span>{formatDurationHours(selectedTransport.oneWayHours)}</span>
            </div>

            <div className="flex items-baseline justify-between gap-2 mt-1.5">
              <h3 className="font-serif text-xl font-medium text-[#1C1917] tracking-tight">
                {destination.name}
              </h3>
              {destination.isUnderratedGem && (
                <span className="text-xs italic text-[#3F6251] whitespace-nowrap shrink-0">
                  Lesser-known gem
                </span>
              )}
            </div>

            <p className="text-sm text-[#57534E] leading-relaxed mt-2 line-clamp-2">
              {destination.whyForFriends}
            </p>
          </div>

          <div className="pt-3.5 border-t border-[#ECE9E2] space-y-2.5">
            {/* Transport & Stay micro-summary */}
            <div className="flex items-center justify-between text-xs text-[#57534E] gap-2">
              <span className="truncate">
                {selectedTransport.classLabel} · {selectedStay.unitsNeeded}{' '}
                {selectedStay.unitLabel}
                {selectedStay.unitsNeeded > 1 ? 's' : ''}
              </span>
              <span className="text-[#78716C] whitespace-nowrap shrink-0">
                {seasonFit}
              </span>
            </div>

            {/* Cost & Budget Fit */}
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <span className="font-mono text-lg font-medium text-[#1C1917] tabular-nums">
                  {formatInr(costPerPersonInr)}
                </span>
                <span className="text-xs text-[#78716C] ml-1">/ person</span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums whitespace-nowrap shrink-0 ${
                  budgetStatus === 'comfortable'
                    ? 'text-[#166534]'
                    : budgetStatus === 'tight'
                      ? 'text-[#92400E]'
                      : 'text-[#991B1B]'
                }`}
              >
                {budgetStatus === 'comfortable' && (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Fits · {formatInr(perPersonDelta)}/pp left</span>
                  </>
                )}
                {budgetStatus === 'tight' && (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tight · {formatInr(perPersonDelta)}/pp left</span>
                  </>
                )}
                {budgetStatus === 'over' && (
                  <>
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Over by {formatInr(perPersonDelta)}/pp</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </button>
    </article>
  );
};
