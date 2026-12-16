import { BrowserRouter } from 'react-router-dom';
import { getRouterBasename } from '../utils/assets';
import { AppRoutes } from './AppRoutes';

export function App() {
  return (
    <BrowserRouter basename={getRouterBasename()}>
      <AppRoutes />
    </BrowserRouter>
  );
}
