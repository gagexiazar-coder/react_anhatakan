import { createContext, useContext, useMemo } from "react";
import { api } from "../api";
import { useFetch } from "../hooks/useFetch";

const EventsContext = createContext(null);

export function EventsProvider({ children }) {
  const eventsState = useFetch(api.getEvents, []);
  const registrationsState = useFetch(api.getRegistrations, []);

  const value = useMemo(() => ({
    events: eventsState.data,
    registrations: registrationsState.data,
    loading: eventsState.loading || registrationsState.loading,
    error: eventsState.error || registrationsState.error,
    reload: async () => Promise.all([eventsState.reload(), registrationsState.reload()])
  }), [eventsState.data, eventsState.loading, eventsState.error, eventsState.reload,
       registrationsState.data, registrationsState.loading, registrationsState.error, registrationsState.reload]);

  return <EventsContext.Provider value={value}>{children}</EventsContext.Provider>;
}

export function useEvents() {
  const context = useContext(EventsContext);
  if (!context) throw new Error("useEvents-ը պետք է օգտագործվի EventsProvider-ի ներսում։");
  return context;
}
