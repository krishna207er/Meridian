import React from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  BudgetMode,
  MonthIndex,
  OriginCity,
  TransportModeFilter,
  TripPlannerInputs,
  TripVibe,
} from '../types/trip';
import { CityCombobox } from './CityCombobox';
import { formatInr, MONTH_NAMES } from '../services/tripCalculator';

interface PlannerControlsProps {
  origins: OriginCity[];
  inputs: TripPlannerInputs;
  durationNote?: string;
  onChangeOrigin: (originId: string) => void;
  onChangePeople: (people: number) => void;
  onChangeBudgetAmount: (amount: number) => void;
  onToggleBudgetMode: (mode: BudgetMode) => void;
  onChangeDays: (days: number) => void;
  onChangeNights: (nights: number) => void;
  onChangeTransportFilter: (mode: TransportModeFilter) => void;
  onChangeVibeFilter: (vibe: TripVibe) => void;
  onChangeTravelMonth: (month: MonthIndex) => void;
}

const TRANSPORT_OPTIONS: { id: TransportModeFilter; label: string }[] = [
  { id: 'any', label: 'Any Mode' },
  { id: 'train', label: 'Train' },
  { id: 'bus', label: 'Bus' },
  { id: 'flight', label: 'Flight' },
];

const VIBE_OPTIONS: { id: TripVibe; label: string }[] = [
  { id: 'all', label: 'All Styles' },
  { id: 'budget_backpacker', label: 'Budget / Backpacker' },
  { id: 'chill_nature', label: 'Chill / Beach / Hills' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'culture_food', label: 'Culture / Food' },
];

export const PlannerControls: React.FC<PlannerControlsProps> = ({
  origins,
  inputs,
  durationNote,
  onChangeOrigin,
  onChangePeople,
  onChangeBudgetAmount,
  onToggleBudgetMode,
  onChangeDays,
  onChangeNights,
  onChangeTransportFilter,
  onChangeVibeFilter,
  onChangeTravelMonth,
}) => {
  const totalGroupBudget =
    inputs.budgetMode === 'total'
      ? inputs.budgetAmountInr
      : inputs.budgetAmountInr * inputs.people;
  const perPersonBudget = Math.round(totalGroupBudget / inputs.people);

  return (
    <section
      id="planner"
      aria-label="Trip Parameters"
      className="no-print bg-white border border-[#E4E1DA] rounded-lg p-5 sm:p-7"
    >
      {/* Primary Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-start">
        {/* Origin City (4 cols) */}
        <div className="lg:col-span-4">
          <CityCombobox
            origins={origins}
            selectedOriginId={inputs.originId}
            onSelectOrigin={onChangeOrigin}
          />
        </div>

        {/* Group Size (2 cols) */}
        <div className="lg:col-span-2">
          <label
            htmlFor="people-count-input"
            className="block text-xs font-medium text-[#57534E] mb-1.5"
          >
            Group Size (Friends)
          </label>
          <div className="flex items-center h-11 border border-[#D6D2C9] rounded-md bg-white overflow-hidden">
            <button
              type="button"
              aria-label="Decrease group size"
              onClick={() => onChangePeople(Math.max(2, inputs.people - 1))}
              disabled={inputs.people <= 2}
              className="w-10 h-full flex items-center justify-center text-[#57534E] hover:bg-[#F3F1EC] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <input
              id="people-count-input"
              type="number"
              min={2}
              max={24}
              value={inputs.people}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed)) {
                  onChangePeople(Math.max(2, Math.min(24, parsed)));
                }
              }}
              className="w-full h-full text-center text-sm font-mono font-medium text-[#1C1917] tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Increase group size"
              onClick={() => onChangePeople(Math.min(24, inputs.people + 1))}
              disabled={inputs.people >= 24}
              className="w-10 h-full flex items-center justify-center text-[#57534E] hover:bg-[#F3F1EC] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs text-[#78716C] mt-1.5">2 to 24 travellers</p>
        </div>

        {/* Budget & Mode Toggle (3 cols) */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="budget-amount-input"
              className="text-xs font-medium text-[#57534E]"
            >
              Budget (INR ₹)
            </label>
            <div
              role="group"
              aria-label="Budget entry mode"
              className="inline-flex items-center bg-[#F3F1EC] p-0.5 rounded text-[11px] font-medium"
            >
              <button
                type="button"
                onClick={() => onToggleBudgetMode('total')}
                className={`px-2 py-0.5 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inputs.budgetMode === 'total'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Total Group
              </button>
              <button
                type="button"
                onClick={() => onToggleBudgetMode('per_person')}
                className={`px-2 py-0.5 rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inputs.budgetMode === 'per_person'
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Per Person
              </button>
            </div>
          </div>
          <div className="relative flex items-center h-11 border border-[#D6D2C9] focus-within:border-[#1B4332] rounded-md bg-white">
            <span className="pl-3.5 pr-1.5 text-sm font-mono text-[#78716C] select-none">
              ₹
            </span>
            <input
              id="budget-amount-input"
              type="number"
              min={1000}
              step={500}
              value={inputs.budgetAmountInr}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                onChangeBudgetAmount(Number.isNaN(parsed) ? 0 : Math.max(0, parsed));
              }}
              className="w-full h-full pr-3.5 text-sm font-mono font-medium text-[#1C1917] tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <p className="text-xs font-mono text-[#78716C] mt-1.5 tabular-nums">
            {inputs.budgetMode === 'total'
              ? `${formatInr(perPersonBudget)} / person`
              : `${formatInr(totalGroupBudget)} total group`}
          </p>
        </div>

        {/* Duration: Days & Nights (3 cols) */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="days-input"
                className="block text-xs font-medium text-[#57534E] mb-1.5"
              >
                Days
              </label>
              <div className="flex items-center h-11 border border-[#D6D2C9] rounded-md bg-white overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease days"
                  onClick={() => onChangeDays(inputs.days - 1)}
                  disabled={inputs.days <= 1}
                  className="w-9 h-full flex items-center justify-center text-[#57534E] hover:bg-[#F3F1EC] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <input
                  id="days-input"
                  type="number"
                  min={1}
                  max={21}
                  value={inputs.days}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) onChangeDays(parsed);
                  }}
                  className="w-full h-full text-center text-sm font-mono font-medium text-[#1C1917] tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  aria-label="Increase days"
                  onClick={() => onChangeDays(inputs.days + 1)}
                  disabled={inputs.days >= 21}
                  className="w-9 h-full flex items-center justify-center text-[#57534E] hover:bg-[#F3F1EC] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="nights-input"
                className="block text-xs font-medium text-[#57534E] mb-1.5"
              >
                Nights
              </label>
              <div className="flex items-center h-11 border border-[#D6D2C9] rounded-md bg-white overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease nights"
                  onClick={() => onChangeNights(inputs.nights - 1)}
                  disabled={inputs.nights <= 0}
                  className="w-9 h-full flex items-center justify-center text-[#57534E] hover:bg-[#F3F1EC] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <input
                  id="nights-input"
                  type="number"
                  min={0}
                  max={21}
                  value={inputs.nights}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) onChangeNights(parsed);
                  }}
                  className="w-full h-full text-center text-sm font-mono font-medium text-[#1C1917] tabular-nums focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  aria-label="Increase nights"
                  onClick={() => onChangeNights(inputs.nights + 1)}
                  disabled={inputs.nights >= 21}
                  className="w-9 h-full flex items-center justify-center text-[#57534E] hover:bg-[#F3F1EC] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
          <p className="text-xs text-[#78716C] mt-1.5 tabular-nums">
            {durationNote ?? `${inputs.days} days / ${inputs.nights} nights stay`}
          </p>
        </div>
      </div>

      {/* Hairline Divider */}
      <div className="border-t border-[#ECE9E2] my-5" />

      {/* Optional Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Preferred Transport Mode */}
        <div className="md:col-span-5">
          <span className="block text-xs font-medium text-[#57534E] mb-2">
            Preferred Transport
          </span>
          <div
            role="group"
            aria-label="Preferred transport mode"
            className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-[#F3F1EC] rounded-md"
          >
            {TRANSPORT_OPTIONS.map((opt) => {
              const active = inputs.transportFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTransportFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#1C1917] shadow-xs'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Vibe / Style */}
        <div className="md:col-span-4">
          <label
            htmlFor="vibe-select"
            className="block text-xs font-medium text-[#57534E] mb-2"
          >
            Group Vibe & Pace
          </label>
          <select
            id="vibe-select"
            value={inputs.vibeFilter}
            onChange={(e) => onChangeVibeFilter(e.target.value as TripVibe)}
            className="w-full h-10 px-3 bg-white border border-[#D6D2C9] hover:border-[#A8A29E] rounded-md text-xs sm:text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4332] cursor-pointer"
          >
            {VIBE_OPTIONS.map((vibe) => (
              <option key={vibe.id} value={vibe.id}>
                {vibe.label}
              </option>
            ))}
          </select>
        </div>

        {/* Travel Season / Month */}
        <div className="md:col-span-3">
          <label
            htmlFor="month-select"
            className="block text-xs font-medium text-[#57534E] mb-2"
          >
            Travel Month
          </label>
          <select
            id="month-select"
            value={inputs.travelMonth}
            onChange={(e) => {
              const val = e.target.value;
              onChangeTravelMonth(
                val === 'any' ? 'any' : (parseInt(val, 10) as MonthIndex)
              );
            }}
            className="w-full h-10 px-3 bg-white border border-[#D6D2C9] hover:border-[#A8A29E] rounded-md text-xs sm:text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4332] cursor-pointer"
          >
            <option value="any">Anytime (Average Rates)</option>
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};
