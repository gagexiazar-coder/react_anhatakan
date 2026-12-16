import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useEvents } from "../context/EventsContext";
import { getAvailableSeats } from "../utils/eventRules";
import EventForm from "../components/EventForm";
import Modal from "../components/Modal";

export default function EventsPage() {
  const { events, registrations, loading, error, reload } = useEvents();
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => events
    .filter(e => `${e.title} ${e.location} ${e.category}`.toLowerCase().includes(query.toLowerCase()))
    .filter(e => dateFilter === "all" || (dateFilter === "upcoming" ? e.date >= new Date().toISOString().slice(0, 10) : e.date < new Date().toISOString().slice(0, 10)))
    .sort((a, b) => a.date.localeCompare(b.date)), [events, query, dateFilter]);

  async function save(data) {
    try {
      if (editing) await api.updateEvent(editing.id, data);
      else await api.createEvent(data);
      setShowForm(false); setEditing(null); setNotice("Միջոցառումը հաջողությամբ պահպանվեց։"); await reload();
    } catch (e) { setNotice(`Սխալ՝ ${e.message}`); }
  }

  async function remove(event) {
    if (!window.confirm(`Ջնջե՞լ «${event.title}» միջոցառումը։`)) return;
    try {
      const related = registrations.filter(r => r.eventId === event.id);
      await Promise.all(related.map(r => api.deleteRegistration(r.id)));
      await api.deleteEvent(event.id);
      setNotice("Միջոցառումը ջնջվեց։"); await reload();
    } catch (e) { setNotice(`Սխալ՝ ${e.message}`); }
  }

  if (loading) return <div className="state-card">Տվյալները բեռնվում են…</div>;
  if (error) return <div className="state-card error"><h2>Բեռնման սխալ</h2><p>{error}</p><button className="button primary" onClick={reload}>Կրկին փորձել</button></div>;

  return (
    <>
      <section className="hero">
        <div><span className="eyebrow">ԿԱԶՄԱԿԵՐՊԻՐ · ՄԱՍՆԱԿՑԻՐ · ՀԱՋՈՂԻՐ</span><h1>Միջոցառումների<br/><em>կազմակերպիչ</em></h1><p>Կառավարիր միջոցառումները և հետևիր մասնակիցների գրանցումներին մեկ հարթակում։</p></div>
        <div className="hero-stat"><strong>{events.length}</strong><span>Միջոցառում</span><strong>{registrations.filter(r => r.status === "active").length}</strong><span>Ակտիվ գրանցում</span></div>
      </section>
      <div className="section-heading"><div><span className="eyebrow">ՔՈ ՕՐԱՑՈՒՅՑԸ</span><h2>Բոլոր միջոցառումները</h2></div><button className="button primary" onClick={() => { setEditing(null); setShowForm(true); }}>＋ Ավելացնել միջոցառում</button></div>
      {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}
      <div className="filters">
        <input aria-label="Որոնել միջոցառում" placeholder="Որոնել անունով, վայրով կամ կատեգորիայով…" value={query} onChange={e => setQuery(e.target.value)} />
        <select aria-label="Զտել ըստ ամսաթվի" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
          <option value="all">Բոլոր ամսաթվերը</option><option value="upcoming">Առաջիկա</option><option value="past">Անցած</option>
        </select>
      </div>
      {filtered.length === 0 ? <div className="empty-state"><div className="empty-icon">⌕</div><h3>Միջոցառում չի գտնվել</h3><p>Փոխիր որոնման բառը կամ ավելացրու նոր միջոցառում։</p></div> :
        <div className="event-grid">
          {filtered.map(event => {
            const free = getAvailableSeats(event, registrations);
            return <article className="event-card" key={event.id}>
              <div className="card-top"><span className="tag">{event.category}</span><span className={free ? "seat-badge" : "seat-badge full-badge"}>{free} ազատ տեղ</span></div>
              <div className="date-block"><strong>{new Date(`${event.date}T00:00:00`).toLocaleDateString("hy-AM", { day: "2-digit" })}</strong><span>{new Date(`${event.date}T00:00:00`).toLocaleDateString("hy-AM", { month: "short" })}</span></div>
              <h3><Link to={`/events/${event.id}`}>{event.title}</Link></h3>
              <p className="muted">{event.description.slice(0, 112)}{event.description.length > 112 ? "…" : ""}</p>
              <div className="event-meta"><span>◷ {event.time}</span><span>⌖ {event.location}</span></div>
              <div className="card-actions"><Link className="text-link" to={`/events/${event.id}`}>Մանրամասներ →</Link><div><button className="small-action" onClick={() => { setEditing(event); setShowForm(true); }}>Խմբագրել</button><button className="small-action danger-text" onClick={() => remove(event)}>Ջնջել</button></div></div>
            </article>;
          })}
        </div>}
      {showForm && <Modal title={editing ? "Խմբագրել միջոցառումը" : "Նոր միջոցառում"} onClose={() => { setShowForm(false); setEditing(null); }}><EventForm initial={editing || undefined} onSubmit={save} onCancel={() => { setShowForm(false); setEditing(null); }} /></Modal>}
    </>
  );
}
