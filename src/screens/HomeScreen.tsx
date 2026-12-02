import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Navigation, Search, SearchX, X } from 'lucide-react';
import { useAppContext } from '../state/AppContext';
import {
  selectFilteredStations,
  selectRecommendedStation,
  selectStationById,
} from '../state/selectors';
import { buildGoogleMapsDirectionsUrl } from '../logic/distanceEta';
import { connectivityService } from '../services/connectivityService';
import { useT } from '../i18n/useT';
import { TopBar } from '../components/TopBar';
import { MapView } from '../components/MapView';
import { StationCard } from '../components/StationCard';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { Banner } from '../components/ui/Banner';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { StatusBadge } from '../components/ui/StatusBadge';

export const HomeScreen: React.FC = () => {
  const { state, dispatch, navigateTo } = useAppContext();
  const { t, fmt, lang } = useT();

  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [acknowledgedOffline, setAcknowledgedOffline] = useState(false);
  const [dragStartY, setDragStartY] = useState<number | null>(null);
  const [recenterTrigger, setRecenterTrigger] = useState(0);
  const [locating, setLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const filteredStations = selectFilteredStations(state);
  const recommendation = selectRecommendedStation(filteredStations);

  const activePinStation =
    selectStationById(state.selectedStationId, state.userLocation) ??
    recommendation?.station ??
    filteredStations[0];
  const isShowingBestRec =
    recommendation && activePinStation && activePinStation.id === recommendation.station.id;

  const isSearching = state.filters.query.trim().length > 0 || state.filters.shadedOnly;

  const handleSelectSort = (sort: 'nearest' | 'fastest' | 'reliable') => {
    dispatch({ type: 'SET_SORT', sort });
    const nextSorted = selectFilteredStations({
      ...state,
      filters: { ...state.filters, sort },
    });
    if (nextSorted[0]) {
      dispatch({ type: 'SELECT_STATION', stationId: nextSorted[0].id });
    }
    setSheetExpanded(true);
  };

  const handleOpenStation = (stationId: string) => {
    dispatch({ type: 'SELECT_STATION', stationId });
    navigateTo('station', stationId, true);
  };

  const handleRetryOnline = async () => {
    setRetrying(true);
    const res = await connectivityService.checkConnection(false);
    setRetrying(false);
    if (res.online) {
      dispatch({ type: 'SET_NETWORK', network: 'online' });
      setAcknowledgedOffline(false);
    }
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice(t.home.locationUnsupported);
      setRecenterTrigger((n) => n + 1);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        dispatch({
          type: 'SET_USER_LOCATION',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Your current location',
          labelHi: 'आपका वर्तमान स्थान',
          isLiveGps: true,
        });
        setLocationNotice(t.home.locationUpdated);
        setRecenterTrigger((n) => n + 1);
      },
      () => {
        setLocating(false);
        setLocationNotice(t.home.locationDenied);
        setRecenterTrigger((n) => n + 1);
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 },
    );
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setDragStartY(e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartY === null) return;
    const delta = e.clientY - dragStartY;
    if (delta < -24) setSheetExpanded(true);
    if (delta > 24) setSheetExpanded(false);
    setDragStartY(null);
  };

  const showFullList = sheetExpanded || isSearching;

  const featuredStation = activePinStation;
  const featuredName = featuredStation
    ? lang === 'hi'
      ? featuredStation.nameHi
      : featuredStation.name
    : '';

  const reasonLine = featuredStation
    ? [
        `${featuredStation.distanceKm} ${t.time.km}`,
        `${featuredStation.maxKW} kW`,
        fmt(t.home.reliabilityShort, { pct: featuredStation.reliabilityPct }),
        ...(featuredStation.amenities.shade.state === 'confirmed' ? [t.home.shadedTag] : []),
      ].join(' · ')
    : '';

  const sortSummaryText =
    state.filters.sort === 'nearest'
      ? t.home.sortedByNearest
      : state.filters.sort === 'fastest'
        ? t.home.sortedByFastest
        : t.home.sortedByReliable;

  return (
    <div className="flex flex-col flex-1 min-h-0 relative">
      <TopBar />

      {/* Full-height map under top bar */}
      <main className="relative flex-1 min-h-0 overflow-hidden">
        <MapView
          stations={filteredStations}
          selectedStationId={state.selectedStationId}
          userLocation={state.userLocation}
          network={state.network}
          batteryPercent={state.vehicle.batteryPercent}
          rangeKm={state.vehicle.rangeKm}
          recenterTrigger={recenterTrigger}
          locating={locating}
          locationNotice={locationNotice}
          onSelectStation={(id) => dispatch({ type: 'SELECT_STATION', stationId: id })}
          onRequestLocation={handleRequestLocation}
          onClearLocationNotice={() => setLocationNotice(null)}
        />

        {/* Floating search bar (white, 12px radius, 1px border) */}
        <div className="absolute top-4 left-6 right-6 z-10">
          <div className="flex items-center h-[48px] bg-bg border border-border rounded-card px-3.5 shadow-sheet">
            <Search className="w-5 h-5 text-muted shrink-0 mr-2.5" strokeWidth={1.5} aria-hidden="true" />
            <input
              type="search"
              value={state.filters.query}
              onChange={(e) => dispatch({ type: 'SET_QUERY', query: e.target.value })}
              placeholder={t.home.searchPlaceholder}
              aria-label={t.home.searchPlaceholder}
              className="w-full bg-transparent text-body text-ink placeholder:text-muted focus:outline-none"
            />
            {state.filters.query && (
              <button
                type="button"
                aria-label={t.home.clearSearch}
                onClick={() => dispatch({ type: 'SET_QUERY', query: '' })}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center text-muted hover:text-ink -mr-1.5"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        {/* Bottom Sheet (peek ~220px, expands to full list) */}
        <section
          aria-label={t.home.nearbyStations}
          className={[
            'absolute left-0 right-0 bottom-0 z-20 bg-bg rounded-t-card border-t border-border shadow-sheet flex flex-col transition-[max-height] duration-ui ease-out',
            showFullList ? 'max-h-[84%]' : 'h-[224px]',
          ].join(' ')}
        >
          {/* Drag handle */}
          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            className="pt-2.5 pb-1 px-6 flex flex-col items-center cursor-grab active:cursor-grabbing shrink-0"
          >
            <div className="w-9 h-1 rounded-full bg-border" aria-hidden="true" />
          </div>

          <div className="px-6 pb-4 overflow-y-auto flex-1 space-y-3">
            {state.network === 'offline' && !acknowledgedOffline && (
              <Banner
                tone="warning"
                title={t.home.offlineTitle}
                actions={
                  <>
                    <Button variant="primary" loading={retrying} onClick={handleRetryOnline}>
                      {t.home.retry}
                    </Button>
                    <Button variant="secondary" onClick={() => setAcknowledgedOffline(true)}>
                      {t.home.useSavedList}
                    </Button>
                  </>
                }
              >
                <p>{fmt(t.home.offlineBody, { min: state.cachedAgeMin })}</p>
              </Banner>
            )}

            {state.stationsLoading ? (
              <div className="space-y-2.5" aria-label="Loading stations">
                <Skeleton className="h-24 w-full rounded-card" />
                <Skeleton className="h-9 w-full rounded-control" />
              </div>
            ) : filteredStations.length === 0 ? (
              <EmptyState
                icon={<SearchX className="w-7 h-7" strokeWidth={1.5} />}
                title={fmt(t.home.noResultsTitle, {
                  query: state.filters.query || t.home.shadedFilterChip,
                })}
                body={t.home.noResultsBody}
                actionLabel={state.filters.query ? t.home.clearSearch : t.home.clearFilters}
                onAction={() => dispatch({ type: 'CLEAR_FILTERS' })}
              />
            ) : (
              <>
                {/* Peek primary card: Best for you now / Selected station */}
                {featuredStation && !showFullList && (
                  <div className="space-y-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        {isShowingBestRec ? (
                          <span className="text-[11px] font-semibold text-forest uppercase tracking-wide">
                            {t.home.bestForYou}
                          </span>
                        ) : (
                          <StatusBadge status={featuredStation.status} compact />
                        )}
                        {!isSearching && (
                          <button
                            type="button"
                            onClick={() => setSheetExpanded(true)}
                            className="inline-flex items-center gap-1 text-caption font-medium text-forest shrink-0"
                          >
                            <span>{t.home.seeAllStations}</span>
                            <ChevronUp className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <h1 className="text-h2 text-ink truncate">{featuredName}</h1>
                      <p className="text-caption text-muted tabular-nums truncate">
                        {featuredStation.etaMin} {t.time.min} ·{' '}
                        {fmt(t.home.chargersFree, {
                          free: featuredStation.freeChargers,
                          total: featuredStation.totalChargers,
                        })}{' '}
                        · {reasonLine}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <Button
                          variant="primary"
                          fullWidth
                          onClick={() => handleOpenStation(featuredStation.id)}
                        >
                          {t.home.viewStation}
                        </Button>
                      </div>
                      <a
                        href={buildGoogleMapsDirectionsUrl({
                          destLat: featuredStation.lat,
                          destLng: featuredStation.lng,
                          originLat: state.userLocation.isLiveGps
                            ? state.userLocation.lat
                            : undefined,
                          originLng: state.userLocation.isLiveGps
                            ? state.userLocation.lng
                            : undefined,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t.home.getDirections}
                        title={t.home.getDirections}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3.5 rounded-control border border-border bg-bg text-caption font-medium text-ink hover:bg-surface shrink-0"
                      >
                        <Navigation className="w-4 h-4 text-forest" strokeWidth={1.5} aria-hidden="true" />
                        <span>{t.home.getDirections}</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Three small filter chips: Nearest, Fastest, Most reliable */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Chip
                      active={state.filters.sort === 'nearest'}
                      onClick={() => handleSelectSort('nearest')}
                      className="whitespace-nowrap"
                    >
                      {t.home.sortNearest}
                    </Chip>
                    <Chip
                      active={state.filters.sort === 'fastest'}
                      onClick={() => handleSelectSort('fastest')}
                      className="whitespace-nowrap"
                    >
                      {t.home.sortFastest}
                    </Chip>
                    <Chip
                      active={state.filters.sort === 'reliable'}
                      onClick={() => handleSelectSort('reliable')}
                      className="whitespace-nowrap"
                    >
                      {t.home.sortReliable}
                    </Chip>
                  </div>

                  {showFullList && !isSearching && (
                    <button
                      type="button"
                      onClick={() => setSheetExpanded(false)}
                      className="inline-flex items-center gap-1 text-caption font-medium text-forest shrink-0 min-h-[36px] px-1"
                    >
                      <span>{t.home.showLess}</span>
                      <ChevronDown className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Expanded full station list */}
                {showFullList && (
                  <div className="space-y-2.5 pt-1">
                    <p className="text-caption text-muted">{sortSummaryText}</p>
                    {filteredStations.map((st) => (
                      <StationCard
                        key={st.id}
                        station={st}
                        selected={st.id === state.selectedStationId}
                        onOpen={handleOpenStation}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
