import { ParentSize } from '@visx/responsive';
import { Map } from '@/Map';
import '@/index.css';

export const App = () => (
  <ParentSize>
    {({ width, height }) => <Map width={width} height={height} />}
  </ParentSize>
);
