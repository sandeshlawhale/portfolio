"use client";
import {
  createContext,
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useState,
} from "react";

interface AppContextType {
  isOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;
  resetAmongUsCount: () => void;
  amongUsCount: number;
  setAmongUsCount: Dispatch<SetStateAction<number>>;
  increaseAmongUsCount: () => void;
  isPageLoading: boolean;
  loadingProgress: number;
  dataLoaded: boolean;
  setLoadingProgress: (progress: number) => void;
  setDataLoaded: (loaded: boolean) => void;
  finishPageLoading: () => void;
  /** Hold page entrances (and the smooth scroller) while a page transition covers the screen. */
  startPageLoading: () => void;
}

const defaultContext: AppContextType = {
  isOpen: false,
  openPalette: () => true,
  closePalette: () => false,
  resetAmongUsCount: () => { },
  amongUsCount: 0,
  setAmongUsCount: () => { },
  increaseAmongUsCount: () => { },
  isPageLoading: true,
  loadingProgress: 0,
  dataLoaded: false,
  setLoadingProgress: () => { },
  setDataLoaded: () => { },
  finishPageLoading: () => { },
  startPageLoading: () => { },
};

const AppContext = createContext<AppContextType>(defaultContext);

export const AppContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  // states for command pallatte
  const [isOpen, setIsOpen] = useState(false);

  // function to set amoung us
  const [amongUsCount, setAmongUsCount] = useState(0);
  // Every sixth click sends a crewmate in; the easter egg takes six off the count when it does
  const increaseAmongUsCount = () => setAmongUsCount((prev) => prev + 1);
  const resetAmongUsCount = () => {
    setAmongUsCount((prev) => Math.max(0, prev - 6));
  };

  // to open the command line in page
  const openPalette = () => setIsOpen(true);
  const closePalette = () => setIsOpen(false);

  // Loading state management
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [dataLoaded, setDataLoaded] = useState(false);

  const finishPageLoading = useCallback(() => setIsPageLoading(false), []);
  const startPageLoading = useCallback(() => setIsPageLoading(true), []);

  const value: AppContextType = {
    isOpen,
    openPalette,
    closePalette,
    amongUsCount,
    setAmongUsCount,
    increaseAmongUsCount,
    resetAmongUsCount,
    isPageLoading,
    loadingProgress,
    dataLoaded,
    setLoadingProgress,
    setDataLoaded,
    finishPageLoading,
    startPageLoading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);
