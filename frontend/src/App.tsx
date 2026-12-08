import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastProvider } from './components/ui/Toast';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './layouts/AppLayout';
import { AddListing } from './pages/AddListing';
import { Landing } from './pages/Landing';
import { Marketplace } from './pages/Marketplace';
import { MyListings } from './pages/MyListings';
import { NotFound } from './pages/NotFound';
import { ProductDetails } from './pages/ProductDetails';
import { Profile } from './pages/Profile';
import { Requests } from './pages/Requests';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/listing/:id" element={<ProductDetails />} />
                <Route path="/add" element={<AddListing />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/my-listings" element={<MyListings />} />
                <Route path="/requests" element={<Requests />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AppProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
