import { useState, useEffect, useMemo } from 'react';
import * as topojson from 'topojson-client';
import { Mercator } from '@visx/geo';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export type GeoMercatorProps = {
  width: number;
  height: number;
  events?: boolean;
};

interface FeatureShape {
  type: 'Feature';
  id: string;
  geometry: { coordinates: [number, number][][]; type: 'Polygon' };
  properties: { name: string };
}

function useWorldData() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [topology, setTopology] = useState<any>(null);

  useEffect(() => {
    import('@/assets/countries.json').then((mod) => {
      setTopology(mod.default);
    });
  }, []);

  return useMemo(() => {
    if (!topology) return null;
    return topojson.feature(topology, topology.objects.units) as {
      type: 'FeatureCollection';
      features: FeatureShape[];
    };
  }, [topology]);
}

export const Map = ({ width, height }: GeoMercatorProps) => {
  const [value, setValue] = useState<number[]>([2012]);
  const world = useWorldData();

  if (!world) {
    return <div>Loading map...</div>;
  }

  return (
    <div className="relative" style={{ width, height, overflow: 'hidden' }}>
      {width >= 10 && (
        <svg width={width} height={height} className="absolute inset-0">
          <rect x={0} y={0} width={width} height={height} rx={14} fill="#fff" />
          <Mercator<FeatureShape>
            data={world.features}
            scale={(width / 630) * 100}
            translate={[width / 2, height / 2 + 50]}
          >
            {(mercator) => (
              <g>
                {mercator.features.map(({ path }, i) => (
                  <path
                    key={`map-feature-${i}`}
                    d={path || ''}
                    fill="#001548"
                    stroke="#fff"
                    strokeWidth={0.5}
                  />
                ))}
              </g>
            )}
          </Mercator>
        </svg>
      )}
      <div className="relative z-10 mx-auto grid w-full max-w-xs gap-3 bg-blue-950 p-3 rounded-2xl">
        <div className="flex items-center justify-between gap-2 text-white">
          <Label htmlFor="slider-demo-temperature">Year</Label>
          <span className="text-sm">{value}</span>
        </div>
        <Slider
          id="slider-demo-temperature"
          value={value}
          onValueChange={setValue}
          min={2012}
          max={2025}
          step={1}
        />
      </div>
    </div>
  );
};
