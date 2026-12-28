import React, { useState } from 'react';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import { LatLng } from '../shared/types';

export interface PunePlacePreset {
  label: string;
  area: string;
  location: LatLng;
}

export const PUNE_PLACES: PunePlacePreset[] = [
  { label: 'Shivajinagar Bus Stand, Pune', area: 'Pune City', location: { lat: 18.5308, lng: 73.8475 } },
  { label: 'Pune Railway Station / Sassoon Rd', area: 'Pune City', location: { lat: 18.5289, lng: 73.8744 } },
  { label: 'Magarpatta City, Hadapsar', area: 'Hadapsar', location: { lat: 18.5158, lng: 73.9272 } },
  { label: 'Katraj Chowk / NH-48 Bypass', area: 'Katraj', location: { lat: 18.4575, lng: 73.8588 } },
  { label: 'Paud Road / Karve Statue, Kothrud', area: 'Kothrud', location: { lat: 18.5074, lng: 73.8169 } },
  { label: 'Deccan Gymkhana / FC Road, Pune', area: 'Pune City', location: { lat: 18.5167, lng: 73.8415 } },
  { label: 'Swargate Junction, Pune', area: 'Pune City', location: { lat: 18.5018, lng: 73.8636 } },
];

interface PlaceSearchBarProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onSelectPlace: (preset: PunePlacePreset) => void;
  onLocateMe: () => void;
}

export const PlaceSearchBar: React.FC<PlaceSearchBarProps> = ({
  value,
  placeholder,
  onChange,
  onSelectPlace,
  onLocateMe,
}) => {
  const [open, setOpen] = useState(false);

  const filtered = PUNE_PLACES.filter(
    (p) =>
      p.label.toLowerCase().includes(value.toLowerCase()) ||
      p.area.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-surface border border-subtle rounded-xl px-3 py-2 shadow-sm focus-within:border-active transition-colors">
        <Search className="w-4 h-4 text-active-text shrink-0" />
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full text-[13px] font-medium text-primary placeholder:text-muted focus:outline-none bg-transparent"
        />
        <button
          type="button"
          onClick={onLocateMe}
          title="Use Current Location"
          aria-label="Use Current Location"
          className="min-w-[32px] min-h-[32px] rounded-lg bg-banner text-active-text border border-banner-border hover:opacity-90 flex items-center justify-center shrink-0 transition"
        >
          <LocateFixed className="w-4 h-4" />
        </button>
      </div>

      {open && (
        <ul className="absolute left-0 right-0 mt-1.5 bg-surface border border-subtle rounded-xl shadow-lg max-h-48 overflow-y-auto z-40 divide-y divide-subtle">
          {filtered.map((preset) => (
            <li key={preset.label}>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onSelectPlace(preset);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-banner active:bg-banner flex items-start gap-2 transition"
              >
                <MapPin className="w-3.5 h-3.5 text-active-text shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-primary truncate">
                    {preset.label}
                  </div>
                  <div className="text-[10px] text-muted">{preset.area} · Pune</div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
