import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BedDouble,
  Bus,
  Check,
  CheckCircle2,
  Plane,
  TrainFront,
} from 'lucide-react';
import {
  StayTierId,
  TransportCategory,
  TripEvaluation,
  TripPlannerInputs,
} from '../types/trip';
import { formatDurationHours, formatInr } from '../services/tripCalculator';
import { DestinationPlate } from './DestinationPlate';

interface TripCostStudioProps {
  evaluation: TripEvaluation;
  inputs: TripPlannerInputs;
  onSelectTransportOption: (optionId: string) => void;
  onSelectStayTier: (tierId: StayTierId) => void;
}

function TransportIcon({ category }: { category: TransportCategory }) {
  switch (category) {
    case 'train':
      return <TrainFront className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />;
    case 'bus':
      return <Bus className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />;
    case 'flight':
      return <Plane className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />;
  }
}

export const TripCostStudio: React.FC<TripCostStudioProps> = ({
  evaluation,
  inputs,
  onSelectTransportOption,
  onSelectStayTier,
}) => {
  const {
    destination,
    origin,
    surfaceDistanceKm,
    transportOptions,
    selectedTransport,
    stayOptions,
    selectedStay,
    dailyExpensesTotalInr,
    dailyExpensesPerPersonInr,
    totalTripCostInr,
    costPerPersonInr,
    totalGroupBudgetInr,
    budgetDeltaInr,
    budgetStatus,
    breakdownPercents,
  } = evaluation;

  const stayTierList = [stayOptions.hostel, stayOptions.standard, stayOptions.villa];

  return (
    <section
      id="breakdown"
      aria-label="Detailed Trip Cost Breakdown"
      className="no-print bg-white border border-[#E4E1DA] rounded-lg overflow-hidden"
    >
      {/* Editorial Destination Header Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-[#ECE9E2]">
        <div className="lg:col-span-5">
          <DestinationPlate
            destination={destination}
            className="w-full h-64 lg:h-full min-h-[260px]"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#78716C] tabular-nums">
              <span>{origin.name} → {destination.name}</span>
              <span aria-hidden="true">·</span>
              <span>{surfaceDistanceKm} km surface distance</span>
              <span aria-hidden="true">·</span>
              <span>{inputs.days} days / {inputs.nights} nights</span>
              <span aria-hidden="true">·</span>
              <span>{inputs.people} friends</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1917] tracking-tight mt-2">
              {destination.name}, {destination.state}
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mt-3 max-w-2xl">
              {destination.editorialNote} {destination.whyForFriends}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#57534E] mt-4">
              <span className="font-medium text-[#1C1917]">Highlights:</span>
              {destination.highlights.map((item, idx) => (
                <React.Fragment key={item}>
                  {idx > 0 && <span aria-hidden="true" className="text-[#A8A29E]">·</span>}
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* 4-Metric Ledger Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[#ECE9E2]">
            <div>
              <p className="text-xs text-[#78716C]">Total Group Cost</p>
              <p className="font-mono text-xl font-medium text-[#1C1917] tabular-nums mt-0.5">
                {formatInr(totalTripCostInr)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Cost Per Person</p>
              <p className="font-mono text-xl font-medium text-[#1C1917] tabular-nums mt-0.5">
                {formatInr(costPerPersonInr)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Travel Time (One-Way)</p>
              <p className="font-mono text-xl font-medium text-[#1C1917] tabular-nums mt-0.5">
                {formatDurationHours(selectedTransport.oneWayHours)}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#78716C]">Budget Status</p>
              <p
                className={`text-sm font-medium mt-1.5 flex items-center gap-1.5 tabular-nums ${
                  budgetStatus === 'comfortable'
                    ? 'text-[#166534]'
                    : budgetStatus === 'tight'
                      ? 'text-[#92400E]'
                      : 'text-[#991B1B]'
                }`}
              >
                {budgetStatus === 'comfortable' && (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{formatInr(budgetDeltaInr)} spare</span>
                  </>
                )}
                {budgetStatus === 'tight' && (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{formatInr(budgetDeltaInr)} spare</span>
                  </>
                )}
                {budgetStatus === 'over' && (
                  <>
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{formatInr(Math.abs(budgetDeltaInr))} over</span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Breakdown Body: Transport + Stay + Full Budget Summary */}
      <div className="p-6 sm:p-8 space-y-10">
        {/* 01. Transport Cost Breakdown */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#1C1917]">
                01. Round-Trip Transport Breakdown
              </h3>
              <p className="text-xs text-[#78716C] mt-0.5">
                Compare train classes, intercity coaches, and flights from {origin.name}. Select any available option to recalculate totals.
              </p>
            </div>
            <span className="text-xs font-mono text-[#57534E] tabular-nums whitespace-nowrap shrink-0">
              Railhead: {destination.nearestRailhead}
            </span>
          </div>

          <div className="overflow-x-auto border border-[#ECE9E2] rounded-md">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECE9E2] bg-[#FAF9F6] text-xs font-medium text-[#57534E]">
                  <th className="py-3 px-4">Mode & Class</th>
                  <th className="py-3 px-4">Route & Last-Mile Note</th>
                  <th className="py-3 px-4 text-right">One-Way Time</th>
                  <th className="py-3 px-4 text-right">Per Person (RT)</th>
                  <th className="py-3 px-4 text-right">Group Total (RT)</th>
                  <th className="py-3 px-4 text-right">Budget Fit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE9E2] text-sm">
                {transportOptions.map((option) => {
                  const isSelected = option.id === selectedTransport.id;
                  return (
                    <tr
                      key={option.id}
                      onClick={() => {
                        if (option.available) onSelectTransportOption(option.id);
                      }}
                      className={`transition-colors ${
                        !option.available
                          ? 'bg-[#FAF9F6]/60 text-[#A8A29E] cursor-not-allowed'
                          : isSelected
                            ? 'bg-[#1B4332]/[0.06] cursor-pointer'
                            : 'hover:bg-[#FAF9F6] cursor-pointer'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-[#1B4332] bg-[#1B4332] text-white'
                                : 'border-[#D6D2C9] bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-2.5 h-2.5" aria-hidden="true" />}
                          </span>
                          <TransportIcon category={option.category} />
                          <span
                            className={`font-medium whitespace-nowrap ${
                              option.available ? 'text-[#1C1917]' : 'text-[#A8A29E]'
                            }`}
                          >
                            {option.classLabel}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#57534E]">
                        {option.available
                          ? option.transferNote ?? option.providerNote
                          : option.unavailableReason}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        {option.available ? formatDurationHours(option.oneWayHours) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {option.available ? formatInr(option.roundTripPerPersonInr) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium tabular-nums whitespace-nowrap">
                        {option.available ? formatInr(option.roundTripGroupInr) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right text-xs whitespace-nowrap">
                        {!option.available ? (
                          <span className="text-[#A8A29E]">Unavailable</span>
                        ) : option.fitsRemainingBudget ? (
                          <span className="text-[#166534] font-medium">Fits budget</span>
                        ) : (
                          <span className="text-[#991B1B] font-medium">Exceeds budget</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 02. Stay & Smart Room Sharing */}
        <div className="pt-8 border-t border-[#ECE9E2]">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#1C1917]">
                02. Stay & Smart Room Sharing ({inputs.nights}{' '}
                {inputs.nights === 1 ? 'Night' : 'Nights'})
              </h3>
              <p className="text-xs text-[#78716C] mt-0.5">
                Automatically calculates beds, twin/triple rooms, or group villas for {inputs.people} friends · {selectedStay.seasonNote}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stayTierList.map((tier) => {
              const tierMeta = destination.stayTiers[tier.tierId];
              const isSelected = tier.tierId === selectedStay.tierId;
              return (
                <button
                  key={tier.tierId}
                  type="button"
                  onClick={() => onSelectStayTier(tier.tierId)}
                  aria-pressed={isSelected}
                  className={`text-left p-5 rounded-md border transition-colors cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] ${
                    isSelected
                      ? 'border-[#1B4332] bg-[#1B4332]/[0.04] ring-1 ring-[#1B4332]'
                      : 'border-[#E4E1DA] bg-white hover:border-[#B8B2A6]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1917]">
                        <BedDouble className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                        <span>{tier.tierLabel}</span>
                      </span>
                      {isSelected && (
                        <span className="text-xs font-medium text-[#1B4332]">Selected</span>
                      )}
                    </div>
                    <p className="text-xs text-[#57534E] leading-relaxed mt-2">
                      {tierMeta.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ECE9E2] space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#57534E]">
                      <span>Allocation</span>
                      <span className="font-mono font-medium text-[#1C1917] tabular-nums">
                        {tier.unitsNeeded} {tier.unitLabel}
                        {tier.unitsNeeded > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#57534E]">
                      <span>Sharing Rule</span>
                      <span className="text-[#1C1917]">{tier.guestsPerUnitLabel}</span>
                    </div>
                    <div className="flex justify-between text-[#57534E]">
                      <span>Nightly Rate / {tier.unitLabel}</span>
                      <span className="font-mono tabular-nums text-[#1C1917]">
                        {formatInr(tier.nightlyRatePerUnitInr)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t border-[#ECE9E2] text-sm font-medium text-[#1C1917]">
                      <span>Total ({inputs.nights}n)</span>
                      <span className="font-mono tabular-nums">
                        {formatInr(tier.totalNightsCostInr)}{' '}
                        <span className="text-xs font-normal text-[#78716C]">
                          ({formatInr(tier.perPersonStayInr)}/pp)
                        </span>
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 03. Full Trip Budget Summary & Visual Proportion Bar */}
        <div className="pt-8 border-t border-[#ECE9E2]">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#1C1917]">
                03. Complete Group Budget Summary
              </h3>
              <p className="text-xs text-[#78716C] mt-0.5">
                Combines round-trip {selectedTransport.classLabel}, {inputs.nights} nights at{' '}
                {selectedStay.tierLabel}, and daily food & local transit across {inputs.days} days.
              </p>
            </div>
            <div className="text-xs font-mono text-[#57534E] tabular-nums">
              Target Budget: {formatInr(totalGroupBudgetInr)}
            </div>
          </div>

          {/* Stacked Proportion Bar */}
          <div className="space-y-3">
            <div
              className="w-full h-3.5 rounded-sm overflow-hidden flex bg-[#ECE9E2]"
              role="img"
              aria-label={`Cost split: Transport ${breakdownPercents.transport}%, Stay ${breakdownPercents.stay}%, Food and local travel ${breakdownPercents.daily}%`}
            >
              <div
                style={{ width: `${breakdownPercents.transport}%` }}
                className="bg-[#1B4332] h-full transition-all duration-200"
                title={`Transport: ${breakdownPercents.transport}%`}
              />
              <div
                style={{ width: `${breakdownPercents.stay}%` }}
                className="bg-[#6B7F74] h-full transition-all duration-200"
                title={`Stay: ${breakdownPercents.stay}%`}
              />
              <div
                style={{ width: `${breakdownPercents.daily}%` }}
                className="bg-[#B8B0A0] h-full transition-all duration-200"
                title={`Daily Food & Local Transit: ${breakdownPercents.daily}%`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="flex items-start justify-between p-3.5 border border-[#ECE9E2] rounded-md">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#1B4332] shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#1C1917]">
                      Transport ({breakdownPercents.transport}%)
                    </p>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      {formatInr(selectedTransport.roundTripPerPersonInr)} / person
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-medium text-[#1C1917] tabular-nums">
                  {formatInr(selectedTransport.roundTripGroupInr)}
                </span>
              </div>

              <div className="flex items-start justify-between p-3.5 border border-[#ECE9E2] rounded-md">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#6B7F74] shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#1C1917]">
                      Stay ({breakdownPercents.stay}%)
                    </p>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      {formatInr(selectedStay.perPersonStayInr)} / person
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-medium text-[#1C1917] tabular-nums">
                  {formatInr(selectedStay.totalNightsCostInr)}
                </span>
              </div>

              <div className="flex items-start justify-between p-3.5 border border-[#ECE9E2] rounded-md">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#B8B0A0] shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#1C1917]">
                      Food & Local ({breakdownPercents.daily}%)
                    </p>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      {formatInr(dailyExpensesPerPersonInr)} / person ({inputs.days}d)
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-medium text-[#1C1917] tabular-nums">
                  {formatInr(dailyExpensesTotalInr)}
                </span>
              </div>
            </div>
          </div>

          {/* Budget Verdict Banner (clean all-around border, no thick left stripe) */}
          <div
            className={`mt-5 p-4 rounded-md border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              budgetStatus === 'comfortable'
                ? 'bg-[#F2F7F4] border-[#C5DEC9] text-[#14532D]'
                : budgetStatus === 'tight'
                  ? 'bg-[#FEF9EE] border-[#EED6A4] text-[#78350F]'
                  : 'bg-[#FDF2F2] border-[#EFC2C2] text-[#7F1D1D]'
            }`}
          >
            <div className="flex items-start sm:items-center gap-2.5">
              {budgetStatus === 'comfortable' && (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              )}
              {budgetStatus === 'tight' && (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              )}
              {budgetStatus === 'over' && (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              )}
              <p className="text-sm font-medium">
                {budgetStatus === 'comfortable' &&
                  `This itinerary fits your ${formatInr(totalGroupBudgetInr)} group budget with ${formatInr(
                    budgetDeltaInr
                  )} (${formatInr(Math.round(budgetDeltaInr / inputs.people))}/person) remaining as buffer.`}
                {budgetStatus === 'tight' &&
                  `Tight budget fit: ${formatInr(budgetDeltaInr)} (${formatInr(
                    Math.round(budgetDeltaInr / inputs.people)
                  )}/person) remaining. Watch peak weekend surcharges.`}
                {budgetStatus === 'over' &&
                  `Budget overrun of ${formatInr(Math.abs(budgetDeltaInr))} (${formatInr(
                    Math.round(Math.abs(budgetDeltaInr) / inputs.people)
                  )}/person over). Try switching to Sleeper/Bus or Hostel Dorms above.`}
              </p>
            </div>
            <div className="font-mono text-sm font-semibold tabular-nums whitespace-nowrap shrink-0">
              {formatInr(totalTripCostInr)} total
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
