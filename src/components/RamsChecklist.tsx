import React from 'react';
import { Check } from 'lucide-react';
import { Screen } from '../state/types';

interface RamsPrinciple {
  num: number;
  title: string;
  whereByScreen: Record<Screen, string>;
}

const RAMS_PRINCIPLES: RamsPrinciple[] = [
  {
    num: 1,
    title: 'Innovative',
    whereByScreen: {
      home: 'Rule-based availability prediction + weighted recommendation score.',
      station: 'Arrival prediction + Jaipur 42°C heat-adjusted duration estimate.',
      pay: 'Max-spend cap control without mandatory wallet lock-in.',
      live: 'Live taper-aware power curve + heat derating telemetry.',
      receipts: 'Instant digital receipt with transparent CO₂ avoidance estimate.',
      help: 'Plain-language rules explaining how estimates are computed.',
    },
  },
  {
    num: 2,
    title: 'Useful',
    whereByScreen: {
      home: 'Solves charger uncertainty before driving with distance, ETA & reliability.',
      station: 'Shows exact compatible bays and verified amenities.',
      pay: 'Supports QR + manual ID + UPI/Fleet with zero clutter.',
      live: 'Tracks exact kWh, ₹ spent, and time left safely.',
      receipts: 'Printable receipt for personal or fleet reimbursement.',
      help: 'Direct helpline & badge guide when stuck on-site.',
    },
  },
  {
    num: 3,
    title: 'Aesthetic',
    whereByScreen: {
      home: 'Calm white/off-white surfaces, 4px grid, disciplined typography.',
      station: 'Clear visual hierarchy without floating card clutter.',
      pay: 'Structured CostBreakdown table with tabular numerals.',
      live: 'Single focal 240px forest-green progress ring.',
      receipts: 'Clean monochrome receipt layout with zero distractions.',
      help: 'Restrained borders and scannable sections.',
    },
  },
  {
    num: 4,
    title: 'Understandable',
    whereByScreen: {
      home: 'Familiar language ("View station", "Nearest | Fastest | Most reliable").',
      station: 'Plain 30-day reliability statement + clear amenity states.',
      pay: 'Step 1/2 indicator and "You pay only for energy delivered."',
      live: 'Clear "Stop charging" confirmation showing exact ₹ due.',
      receipts: 'Every line item labelled plainly in EN and Hindi.',
      help: 'Zero jargon; defines Live, Reported, Estimate clearly.',
    },
  },
  {
    num: 5,
    title: 'Unobtrusive',
    whereByScreen: {
      home: 'No ads, no pop-ups; offline errors stay as inline banners.',
      station: 'Heat & blocked bay warnings appear only when relevant.',
      pay: 'No promotional upsells or pre-checked subscriptions.',
      live: 'Modal used only for destructive "Stop charging" confirmation.',
      receipts: 'Quiet printable format.',
      help: 'Clean reference without marketing banners.',
    },
  },
  {
    num: 6,
    title: 'Honest',
    whereByScreen: {
      home: 'Every card carries Live, Reported, or Estimate source badge.',
      station: 'Unverified amenities never shown as present; prediction shows confidence.',
      pay: 'Full tariff & idle-fee policy shown upfront before payment.',
      live: 'Heat impact labelled Estimate; cost strictly equals kWh × rate.',
      receipts: 'CO₂ labelled "Estimated vs. petrol equivalent"; demo footer.',
      help: 'Explains limits of predictions openly.',
    },
  },
  {
    num: 7,
    title: 'Long-lasting',
    whereByScreen: {
      home: 'No gradients, glassmorphism, or fleeting UI trends.',
      station: 'Functional 1px borders and timeless Inter + Devanagari type.',
      pay: 'Classic tabular checkout.',
      live: 'Precision instrument feel.',
      receipts: 'Standard archival document styling.',
      help: 'Durable, accessible layout.',
    },
  },
  {
    num: 8,
    title: 'Thorough',
    whereByScreen: {
      home: 'Designed loading skeletons, empty search, and offline cached states.',
      station: 'Handles out-of-service, blocked bay, incompatible plug, and offline.',
      pay: 'Handles QR failure, manual ID, offline queue, and UPI decline.',
      live: 'Handles initiation failure, spend-cap auto-stop, and completion.',
      receipts: 'Handles empty state, active receipt, and past history.',
      help: 'Complete bilingual coverage across EN and Hindi.',
    },
  },
  {
    num: 9,
    title: 'Environmentally friendly',
    whereByScreen: {
      home: 'Lightweight inline SVG schematic map; minimal bundle size.',
      station: 'Encourages reliable public EV adoption without range anxiety.',
      pay: 'Paperless digital authorisation.',
      live: 'Tracks verified kWh delivered.',
      receipts: 'Reports CO₂ avoided honestly ("Estimated vs. petrol equivalent").',
      help: 'Low-overhead static web footprint.',
    },
  },
  {
    num: 10,
    title: 'As little design as possible',
    whereByScreen: {
      home: 'Core journey takes ~8 taps from Discover to Receipt.',
      station: 'Only essential specs shown; expandable prediction details.',
      pay: 'Two steps on one calm screen; nothing preselected.',
      live: 'No nested cards inside the 2×3 metrics grid.',
      receipts: 'Just the facts and 3 clear actions.',
      help: 'Concise, scannable guidance.',
    },
  },
];

interface RamsChecklistProps {
  currentScreen: Screen;
}

export const RamsChecklist: React.FC<RamsChecklistProps> = ({ currentScreen }) => {
  return (
    <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
      {RAMS_PRINCIPLES.map((p) => (
        <div
          key={p.num}
          className="p-2.5 rounded-control border border-border bg-bg text-caption space-y-0.5"
        >
          <div className="flex items-center gap-1.5 font-semibold text-ink">
            <Check className="w-3.5 h-3.5 text-forest shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>
              {p.num}. {p.title}
            </span>
          </div>
          <p className="text-[12px] leading-[16px] text-muted pl-5">
            {p.whereByScreen[currentScreen]}
          </p>
        </div>
      ))}
    </div>
  );
};
