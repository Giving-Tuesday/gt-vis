import { useState, useEffect, useMemo } from 'react';
import * as topojson from 'topojson-client';
import { Mercator } from '@visx/geo';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { countries } from '@/lib/data';
import * as motion from 'motion/react-client';
import { Button } from './components/ui/button';
import { Play, Pause } from 'lucide-react';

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

const MIN_YEAR = 2012;
const MAX_YEAR = 2026;

export const Map = ({ width, height }: GeoMercatorProps) => {
  const [value, setValue] = useState<number[]>([MIN_YEAR]);
  const [play, setPlay] = useState<boolean>(true);
  const world = useWorldData();

  useEffect(() => {
    if (!play) return;
    const timeout = setTimeout(() => {
      setValue((y) => (y[0] >= MAX_YEAR ? [MIN_YEAR] : [y[0] + 1]));
    }, 800);
    return () => clearTimeout(timeout);
  }, [value, play]);

  if (!world) {
    return <div>Loading map...</div>;
  }

  const handlePlay = () => {
    if (!play) {
      setValue([MIN_YEAR]);
    }
    setPlay((prev) => !prev);
  };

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
            {(mercator) => {
              const projection = mercator.path.projection();

              return (
                <g>
                  {/* Countries */}
                  {mercator.features.map(({ path }, i) => (
                    <path
                      key={`map-feature-${i}`}
                      d={path || ''}
                      fill="#001548"
                      stroke="#fff"
                      strokeWidth={0.5}
                    />
                  ))}

                  {/* Circles */}
                  {countries.map((d, index) => {
                    // @ts-expect-error projection
                    const coords = projection([d.longitude, d.latitude]);
                    if (!coords) return null;
                    const display = d.year < value[0];
                    if (!display) return null;
                    return (
                      <motion.circle
                        key={d.name}
                        cx={coords[0]}
                        cy={coords[1]}
                        r={5}
                        fill="red"
                        opacity={0.7}
                        initial={{ r: 0, opacity: 0 }}
                        animate={{ r: 5, opacity: 0.7 }}
                        transition={{ duration: 0.4, delay: index * 0.01 }}
                      />
                    );
                  })}
                </g>
              );
            }}
          </Mercator>
        </svg>
      )}
      <div className="absolute bottom-8 left-1/2 z-10 mx-auto flex flex-row items-end w-full max-w-xs -translate-x-1/2 gap-3 rounded-xl bg-blue-950 p-2 pb-3">
        <Button
          variant="outline"
          size="icon"
          aria-label="Submit"
          onClick={handlePlay}
        >
          {play ? <Pause /> : <Play />}
        </Button>
        <div className="flex flex-col gap-3 flex-1">
          <div className="flex items-center justify-between gap-2 text-white">
            <Label htmlFor="slider-demo-temperature">Year</Label>
            <span className="text-sm">{value}</span>
          </div>
          <Slider
            id="slider-demo-temperature"
            value={value}
            onValueChange={setValue}
            min={MIN_YEAR}
            max={MAX_YEAR}
            step={1}
            disabled={play}
          />
        </div>
      </div>
    </div>
  );
};
