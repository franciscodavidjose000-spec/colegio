import { useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface CampusMapProps {
  institutionName: string;
  addressReference: string;
  cityProvinceCountry: string;
  searchQuery: string;
}

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface ResolvedPlace {
  location: LatLngLiteral;
  displayName: string;
  formattedAddress: string;
}

function CampusMapInner({
  institutionName,
  addressReference,
  cityProvinceCountry,
  searchQuery,
}: CampusMapProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [resolved, setResolved] = useState<ResolvedPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [lookupState, setLookupState] = useState<'loading' | 'ready' | 'fallback'>('loading');

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    async function locateAddress() {
      setLookupState('loading');
      try {
        const { places } = await placesLib!.Place.searchByText({
          textQuery: searchQuery,
          fields: ['location', 'displayName', 'formattedAddress'],
          maxResultCount: 1,
        });

        let matched = places?.[0];
        if (!matched || !matched.location) {
          const fallbackRes = await placesLib!.Place.searchByText({
            textQuery: 'Soyo, Zaire, Angola',
            fields: ['location', 'displayName', 'formattedAddress'],
            maxResultCount: 1,
          });
          matched = fallbackRes.places?.[0];
        }

        if (!cancelled && matched?.location) {
          const latLng: LatLngLiteral = {
            lat: matched.location.lat(),
            lng: matched.location.lng(),
          };
          setResolved({
            location: latLng,
            displayName: institutionName,
            formattedAddress: matched.formattedAddress || `${addressReference}, ${cityProvinceCountry}`,
          });
          setLookupState('ready');
          if (map) {
            map.setCenter(latLng);
            map.setZoom(15);
          }
        } else if (!cancelled) {
          setLookupState('fallback');
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        if (!cancelled) {
          setLookupState('fallback');
        }
      }
    }

    void locateAddress();
    return () => {
      cancelled = true;
    };
  }, [placesLib, map, searchQuery, institutionName, addressReference, cityProvinceCountry]);

  return (
    <div className="relative w-full h-[380px] sm:h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      {lookupState === 'fallback' ? (
        <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-navy-50">
          <MapPin className="h-9 w-9 text-brand-orange mb-3" />
          <p className="font-display font-semibold text-navy-900">{institutionName}</p>
          <p className="text-sm text-slate-600 mt-1">
            {addressReference} · {cityProvinceCountry}
          </p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
          >
            Pesquisar no Google Maps
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      ) : (
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={resolved?.location ?? { lat: 0, lng: 0 }}
          defaultZoom={resolved ? 15 : 2}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {resolved && (
            <>
              <AdvancedMarker
                ref={markerRef}
                position={resolved.location}
                title={resolved.displayName}
                onClick={() => setInfoOpen(true)}
              >
                <Pin background="#EA580C" borderColor="#0B1F3A" glyphColor="#FFFFFF" />
              </AdvancedMarker>
              {infoOpen && marker && (
                <InfoWindow
                  anchor={marker}
                  maxWidth={260}
                  onCloseClick={() => setInfoOpen(false)}
                >
                  <div className="p-1 text-slate-900">
                    <p className="font-display font-bold text-sm text-navy-900">
                      {resolved.displayName}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">{addressReference}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{cityProvinceCountry}</p>
                  </div>
                </InfoWindow>
              )}
            </>
          )}
        </GoogleMap>
      )}
    </div>
  );
}

export function CampusMap(props: CampusMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="h-[360px] rounded-xl border border-slate-200 bg-navy-50 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="h-8 w-8 text-brand-orange mb-3" />
        <p className="font-display font-semibold text-navy-900">{props.institutionName}</p>
        <p className="text-sm text-slate-600 mt-1">
          {props.addressReference} · {props.cityProvinceCountry}
        </p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(props.searchQuery)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors"
        >
          Abrir no Google Maps
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['places', 'marker']} language="pt" region="AO">
      <CampusMapInner {...props} />
    </APIProvider>
  );
}
