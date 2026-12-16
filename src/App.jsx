import { NavLink, Route, Routes, Navigate } from "react-router-dom";
import EventsPage from "./pages/EventsPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import ParticipantsPage from "./pages/ParticipantsPage";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">E</span><span>Event<span className="brand-light">ly</span></span></div>
        <nav aria-label="Հիմնական նավարկում">
          <NavLink to="/events" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Միջոցառումներ</NavLink>
        </nav>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/events" replace />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/events/:id/participants" element={<ParticipantsPage />} />
          <Route path="*" element={<div className="empty-state"><h2>Էջը չի գտնվել</h2><a className="button" href="/events">Վերադառնալ</a></div>} />
        </Routes>
      </main>
      <footer>Evently · Միջոցառումների կազմակերպման համակարգ</footer>
    </div>
  );
}
