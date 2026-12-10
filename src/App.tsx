import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BudgetMode,
  MonthIndex,
  SortOption,
  StayTierId,
  TransportModeFilter,
  TripPlannerInputs,
  TripVibe,
} from './types/trip';
import { travelDataProvider } from './services/travelDataProvider';
import {
  evaluateTrip,
  formatInr,
  sortEvaluations,
  validateDaysNights,
} from './services/tripCalculator';
import { TopBar } from './components/TopBar';
import { PlannerControls } from './components/PlannerControls';
import { DestinationCard } from './components/DestinationCard';
import { TripCostStudio } from './components/TripCostStudio';
import { ShareableTripCard } from './components/ShareableTripCard';

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'best_fit', label: 'Best Fit' },
  { id: 'cheapest', label: 'Cheapest' },
  { id: 'shortest_travel', label: 'Shortest Travel' },
  { id: 'underrated', label: 'Underrated Gem' },
];

function getInitialStateFromUrl(): {
  inputs: TripPlannerInputs;
  destinationId?: string;
  transportOverride?: string;
  stayOverride?: StayTierId;
} {
  const params = new URLSearchParams(window.location.search);
  const origins = travelDataProvider.getOrigins();
  const rawOrigin = params.get('from');
  const originId = origins.some((o) => o.id === rawOrigin) ? rawOrigin! : 'hyderabad';

  const rawPeople = parseInt(params.get('people') ?? '', 10);
  const people = !Number.isNaN(rawPeople) ? Math.max(2, Math.min(24, rawPeople)) : 6;

  const rawBudget = parseInt(params.get('budget') ?? '', 10);
  const budgetAmountInr = !Number.isNaN(rawBudget) && rawBudget >= 1000 ? rawBudget : 54000;

  const budgetMode: BudgetMode =
    params.get('mode') === 'per_person' ? 'per_person' : 'total';

  const rawDays = parseInt(params.get('days') ?? '', 10);
  const rawNights = parseInt(params.get('nights') ?? '', 10);
  const validated = validateDaysNights(
    !Number.isNaN(rawDays) ? rawDays : 4,
    !Number.isNaN(rawNights) ? rawNights : 3,
    'days'
  );

  const rawMonth = params.get('month');
  const parsedMonth = rawMonth !== null ? parseInt(rawMonth, 10) : NaN;
  const travelMonth: MonthIndex =
    !Number.isNaN(parsedMonth) && parsedMonth >= 0 && parsedMonth <= 11
      ? (parsedMonth as MonthIndex)
      : 'any';

  const rawStay = params.get('stay');
  const stayOverride: StayTierId | undefined =
    rawStay === 'hostel' || rawStay === 'standard' || rawStay === 'villa'
      ? rawStay
      : undefined;

  return {
    inputs: {
      originId,
      people,
      budgetAmountInr,
      budgetMode,
      days: validated.days,
      nights: validated.nights,
      transportFilter: 'any',
      vibeFilter: 'all',
      travelMonth,
    },
    destinationId: params.get('to') ?? undefined,
    transportOverride: params.get('tr') ?? undefined,
    stayOverride,
  };
}

export default function App() {
  const initial = useMemo(() => getInitialStateFromUrl(), []);
  const origins = useMemo(() => travelDataProvider.getOrigins(), []);
  const destinations = useMemo(() => travelDataProvider.getDestinations(), []);

  const [inputs, setInputs] = useState<TripPlannerInputs>(initial.inputs);
  const [durationNote, setDurationNote] = useState<string | undefined>(undefined);
  const [sortBy, setSortBy] = useState<SortOption>('best_fit');
  const [withinBudgetOnly, setWithinBudgetOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>(
    initial.destinationId ?? ''
  );
  const [transportOverride, setTransportOverride] = useState<string | undefined>(
    initial.transportOverride
  );
  const [stayOverride, setStayOverride] = useState<StayTierId | undefined>(
    initial.stayOverride
  );

  const breakdownSectionRef = useRef<HTMLDivElement>(null);

  const currentOrigin = useMemo(
    () => origins.find((o) => o.id === inputs.originId) ?? origins[0],
    [origins, inputs.originId]
  );

  // Evaluate all Indian destinations against current inputs
  const allEvaluations = useMemo(() => {
    const filteredDests = destinations.filter(
      (dest) => dest.id !== currentOrigin.id && dest.name.toLowerCase() !== currentOrigin.name.toLowerCase()
    );
    return filteredDests.map((dest) => evaluateTrip(currentOrigin, dest, inputs));
  }, [destinations, currentOrigin, inputs]);

  const sortedAndFilteredEvaluations = useMemo(() => {
    let list = allEvaluations;

    if (withinBudgetOnly) {
      list = list.filter((ev) => ev.budgetStatus !== 'over');
    }

    if (inputs.vibeFilter !== 'all') {
      const matchingVibe = list.filter((ev) =>
        ev.destination.vibes.includes(inputs.vibeFilter as Exclude<TripVibe, 'all'>)
      );
      if (matchingVibe.length > 0) {
        list = matchingVibe;
      }
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (ev) =>
          ev.destination.name.toLowerCase().includes(q) ||
          ev.destination.state.toLowerCase().includes(q) ||
          ev.destination.archetype.toLowerCase().includes(q)
      );
    }

    return sortEvaluations(list, sortBy);
  }, [allEvaluations, withinBudgetOnly, inputs.vibeFilter, searchQuery, sortBy]);

  // Keep selectedDestinationId pointing to a valid item
  useEffect(() => {
    if (
      !selectedDestinationId ||
      !allEvaluations.some((ev) => ev.destination.id === selectedDestinationId)
    ) {
      const first =
        sortedAndFilteredEvaluations[0]?.destination.id ??
        allEvaluations[0]?.destination.id ??
        '';
      setSelectedDestinationId(first);
    }
  }, [selectedDestinationId, sortedAndFilteredEvaluations, allEvaluations]);

  // Active destination evaluation incorporating user's manual transport / stay tier overrides
  const activeEvaluation = useMemo(() => {
    const targetDest =
      destinations.find((d) => d.id === selectedDestinationId) ??
      sortedAndFilteredEvaluations[0]?.destination ??
      destinations[0];

    return evaluateTrip(currentOrigin, targetDest, inputs, {
      transportOptionId: transportOverride,
      stayTierId: stayOverride,
    });
  }, [
    destinations,
    selectedDestinationId,
    sortedAndFilteredEvaluations,
    currentOrigin,
    inputs,
    transportOverride,
    stayOverride,
  ]);

  const withinBudgetCount = useMemo(
    () => allEvaluations.filter((ev) => ev.budgetStatus !== 'over').length,
    [allEvaluations]
  );

  const handleToggleBudgetMode = (nextMode: BudgetMode) => {
    if (nextMode === inputs.budgetMode) return;
    setInputs((prev) => {
      const converted =
        nextMode === 'per_person'
          ? Math.round(prev.budgetAmountInr / prev.people / 100) * 100
          : Math.round(prev.budgetAmountInr * prev.people);
      return {
        ...prev,
        budgetMode: nextMode,
        budgetAmountInr: Math.max(1000, converted),
      };
    });
  };

  const handleChangePeople = (nextPeople: number) => {
    setInputs((prev) => ({ ...prev, people: nextPeople }));
  };

  const handleChangeDays = (nextDays: number) => {
    setInputs((prev) => {
      const res = validateDaysNights(nextDays, prev.nights, 'days');
      setDurationNote(res.validationNote);
      return { ...prev, days: res.days, nights: res.nights };
    });
  };

  const handleChangeNights = (nextNights: number) => {
    setInputs((prev) => {
      const res = validateDaysNights(prev.days, nextNights, 'nights');
      setDurationNote(res.validationNote);
      return { ...prev, days: res.days, nights: res.nights };
    });
  };

  const handleSelectDestination = (destId: string) => {
    setSelectedDestinationId(destId);
    setTransportOverride(undefined);
    setStayOverride(undefined);
    if (breakdownSectionRef.current) {
      breakdownSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1C1917]">
      <TopBar onPrint={handlePrint} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12">
        {/* Editorial Header */}
        <section className="no-print max-w-3xl space-y-3">
          <p className="text-xs font-mono text-[#57534E] tracking-wide">
            INDIA GROUP TRAVEL & BUDGET STUDIO
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#1C1917] leading-[1.12]">
            Plan an unhurried trip with friends, priced from doorstep to stay.
          </h1>
          <p className="text-base text-[#57534E] leading-relaxed max-w-2xl">
            Compare coastal towns, Himalayan valleys, heritage ruins, and quiet regional getaways across India with live rail, coach, flight, and shared-room cost math.
          </p>
        </section>

        {/* Planner Controls */}
        <PlannerControls
          origins={origins}
          inputs={inputs}
          durationNote={durationNote}
          onChangeOrigin={(originId) => {
            setInputs((prev) => ({ ...prev, originId }));
            setTransportOverride(undefined);
          }}
          onChangePeople={handleChangePeople}
          onChangeBudgetAmount={(budgetAmountInr) =>
            setInputs((prev) => ({ ...prev, budgetAmountInr }))
          }
          onToggleBudgetMode={handleToggleBudgetMode}
          onChangeDays={handleChangeDays}
          onChangeNights={handleChangeNights}
          onChangeTransportFilter={(transportFilter: TransportModeFilter) => {
            setInputs((prev) => ({ ...prev, transportFilter }));
            setTransportOverride(undefined);
          }}
          onChangeVibeFilter={(vibeFilter: TripVibe) => {
            setInputs((prev) => ({ ...prev, vibeFilter }));
            setStayOverride(undefined);
          }}
          onChangeTravelMonth={(travelMonth: MonthIndex) =>
            setInputs((prev) => ({ ...prev, travelMonth }))
          }
        />

        {/* Destination Recommendations */}
        <section id="destinations" aria-label="Recommended Indian Destinations" className="no-print space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E4E1DA] pb-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
                Suggested Destinations from {currentOrigin.name}
              </h2>
              <p className="text-sm text-[#57534E] mt-1 tabular-nums">
                {withinBudgetCount} of {allEvaluations.length} destinations fit within{' '}
                {formatInr(
                  inputs.budgetMode === 'total'
                    ? inputs.budgetAmountInr
                    : inputs.budgetAmountInr * inputs.people
                )}{' '}
                for {inputs.people} friends ({inputs.days}d / {inputs.nights}n).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Filter search */}
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter place or state..."
                aria-label="Filter destinations"
                className="h-9 px-3 bg-white border border-[#D6D2C9] rounded-md text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#1B4332] w-44"
              />

              {/* Within budget toggle */}
              <button
                type="button"
                onClick={() => setWithinBudgetOnly((prev) => !prev)}
                aria-pressed={withinBudgetOnly}
                className={`h-9 px-3 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  withinBudgetOnly
                    ? 'bg-[#1B4332] text-white border-[#1B4332]'
                    : 'bg-white text-[#57534E] border-[#D6D2C9] hover:text-[#1C1917]'
                }`}
              >
                Within Budget Only ({withinBudgetCount})
              </button>

              {/* Sort segmented control */}
              <div
                role="group"
                aria-label="Sort destinations"
                className="inline-flex items-center gap-1 p-1 bg-[#ECE9E2] rounded-md"
              >
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      sortBy === opt.id
                        ? 'bg-white text-[#1C1917] shadow-xs'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {sortedAndFilteredEvaluations.length === 0 ? (
            <div className="bg-white border border-[#E4E1DA] rounded-lg p-10 text-center space-y-3">
              <p className="font-serif text-xl text-[#1C1917]">
                No destinations match this strict filter
              </p>
              <p className="text-sm text-[#57534E] max-w-md mx-auto">
                Try increasing your budget slightly, shortening nights, or clearing the budget-only filter to view nearby alternatives.
              </p>
              <button
                type="button"
                onClick={() => {
                  setWithinBudgetOnly(false);
                  setSearchQuery('');
                  setInputs((prev) => ({ ...prev, vibeFilter: 'all' }));
                }}
                className="inline-flex items-center px-4 py-2 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
              >
                Show All Destinations
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedAndFilteredEvaluations.map((ev) => (
                <DestinationCard
                  key={ev.destination.id}
                  evaluation={ev}
                  isSelected={ev.destination.id === activeEvaluation.destination.id}
                  onSelect={() => handleSelectDestination(ev.destination.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Deep Trip Cost Studio */}
        <div ref={breakdownSectionRef} className="scroll-mt-20">
          <TripCostStudio
            evaluation={activeEvaluation}
            inputs={inputs}
            onSelectTransportOption={(optionId) => setTransportOverride(optionId)}
            onSelectStayTier={(tierId) => setStayOverride(tierId)}
          />
        </div>

        {/* Shareable & Printable Summary Card */}
        <ShareableTripCard
          evaluation={activeEvaluation}
          inputs={inputs}
          onPrint={handlePrint}
        />
      </main>

      <footer className="no-print border-t border-[#E4E1DA] bg-[#F8F7F4] py-8 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#78716C]">
          <span>
            Meridian · Group Trip Planning across India
          </span>
          <span>
            Estimates use curated Indian Railways, intercity coach, aviation, and regional stay tariffs.
          </span>
        </div>
      </footer>
    </div>
  );
}
