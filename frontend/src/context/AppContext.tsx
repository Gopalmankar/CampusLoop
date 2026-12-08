import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import { listingService } from '../services/listingService';
import { requestService } from '../services/requestService';
import { userService } from '../services/userService';
import type {
  Category,
  CreateListingInput,
  ExchangeRequest,
  Listing,
  User,
} from '../types';

interface AppState {
  listings: Listing[];
  requests: ExchangeRequest[];
  users: User[];
  categories: Category[];
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
}

type AppAction =
  | {
      type: 'INIT_SUCCESS';
      payload: {
        listings: Listing[];
        requests: ExchangeRequest[];
        users: User[];
        categories: Category[];
        currentUser: User;
      };
    }
  | { type: 'INIT_LOADING' }
  | { type: 'INIT_ERROR'; payload: string }
  | {
      type: 'SYNC_DATA';
      payload: { listings: Listing[]; requests: ExchangeRequest[] };
    };

const initialState: AppState = {
  listings: [],
  requests: [],
  users: [],
  categories: [],
  currentUser: null,
  isLoading: true,
  error: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'INIT_SUCCESS':
      return {
        ...state,
        ...action.payload,
        isLoading: false,
        error: null,
      };

    case 'INIT_LOADING':
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case 'INIT_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };

    case 'SYNC_DATA':
      return {
        ...state,
        listings: action.payload.listings,
        requests: action.payload.requests,
      };

    default:
      return state;
  }
}

interface AppContextValue extends AppState {
  addListing: (input: CreateListingInput) => Promise<Listing>;
  markListingAsExchanged: (listingId: string) => Promise<void>;
  deleteListing: (listingId: string) => Promise<void>;
  createExchangeRequest: (listingId: string, message: string) => Promise<void>;
  respondToRequest: (
    requestId: string,
    decision: 'accepted' | 'declined'
  ) => Promise<void>;
  cancelExchangeRequest: (requestId: string) => Promise<void>;
  retryLoad: () => Promise<void>;
  getUserById: (userId: string) => User | undefined;
  getCategoryById: (categoryId: string) => Category | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const loadInitialData = useCallback(async () => {
    dispatch({ type: 'INIT_LOADING' });
    try {
      const [listings, requests, users, categories, currentUser] =
        await Promise.all([
          listingService.getListings(),
          requestService.getRequests(),
          userService.getUsers(),
          listingService.getCategories(),
          userService.getCurrentUser(),
        ]);

      dispatch({
        type: 'INIT_SUCCESS',
        payload: { listings, requests, users, categories, currentUser },
      });
    } catch (err) {
      dispatch({
        type: 'INIT_ERROR',
        payload:
          err instanceof Error
            ? err.message
            : 'Unable to load CampusLoop data from the server.',
      });
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  const syncFromServer = useCallback(async () => {
    const [listings, requests] = await Promise.all([
      listingService.getListings(),
      requestService.getRequests(),
    ]);
    dispatch({ type: 'SYNC_DATA', payload: { listings, requests } });
  }, []);

  const addListing = useCallback(
    async (input: CreateListingInput): Promise<Listing> => {
      if (!state.currentUser) {
        throw new Error('Current user profile is not loaded yet.');
      }
      const created = await listingService.createListing(
        input,
        state.currentUser.id
      );
      await syncFromServer();
      return created;
    },
    [state.currentUser, syncFromServer]
  );

  const markListingAsExchanged = useCallback(
    async (listingId: string) => {
      await listingService.updateListingStatus(listingId, 'exchanged');
      await syncFromServer();
    },
    [syncFromServer]
  );

  const deleteListing = useCallback(
    async (listingId: string) => {
      await listingService.deleteListing(listingId);
      await syncFromServer();
    },
    [syncFromServer]
  );

  const createExchangeRequest = useCallback(
    async (listingId: string, message: string) => {
      if (!state.currentUser) {
        throw new Error('Current user profile is not loaded yet.');
      }
      const listing = state.listings.find((l) => l.id === listingId);
      if (!listing) {
        throw new Error('Listing not found.');
      }
      await requestService.createRequest({
        listingId,
        requesterId: state.currentUser.id,
        ownerId: listing.sellerId,
        message,
      });
      await syncFromServer();
    },
    [state.currentUser, state.listings, syncFromServer]
  );

  const respondToRequest = useCallback(
    async (requestId: string, decision: 'accepted' | 'declined') => {
      await requestService.updateRequestStatus(requestId, decision);
      await syncFromServer();
    },
    [syncFromServer]
  );

  const cancelExchangeRequest = useCallback(
    async (requestId: string) => {
      await requestService.cancelRequest(requestId);
      await syncFromServer();
    },
    [syncFromServer]
  );

  const getUserById = useCallback(
    (userId: string) => state.users.find((u) => u.id === userId),
    [state.users]
  );

  const getCategoryById = useCallback(
    (categoryId: string) => state.categories.find((c) => c.id === categoryId),
    [state.categories]
  );

  return (
    <AppContext.Provider
      value={{
        ...state,
        addListing,
        markListingAsExchanged,
        deleteListing,
        createExchangeRequest,
        respondToRequest,
        cancelExchangeRequest,
        retryLoad: loadInitialData,
        getUserById,
        getCategoryById,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
