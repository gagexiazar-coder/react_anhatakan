import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useEvents } from "../context/EventsContext";

export default function ParticipantsPage() {
  const { id } = useParams();
  const { events, registrations, loading, error, reload } = useEvents();
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const event = events.find(e => e.id === id);
  const participants = useMemo(() => registrations.filter(r => r.eventId === id && r.status === "active")
    .filter(r => `${r.fullName} ${r.email}`.toLowerCase().includes(query.toLowerCase())), [registrations, id, query]);

  async function cancel(registration) {
    if (!window.confirm(`Չեղարկե՞լ ${registration.fullName}-ի գրանցումը։`)) return;
    try {
      await api.updateRegistration(registration.id, { status: "cancelled" });
      setMessage("Գրանցումը չեղարկվեց, տեղը կրկին ազատ է։");
      await reload();
    } catch (e) { setMessage(`Սխալ՝ ${e.message}`); }
  }

  if (loading) return <div className="state-card">Տվյալները բեռնվում են…</div>;
  if (error) return <div className="state-card error">{error}</div>;
  if (!event) return <div className="state-card">Միջոցառումը չի գտնվել։ <Link to="/events">Վերադառնալ</Link></div>;

  return <section>
    <Link className="back-link" to={`/events/${id}`}>← Միջոցառման մանրամասներ</Link>
    <div className="section-heading"><div><span className="eyebrow">ԳՐԱՆՑՈՒՄՆԵՐ</span><h1>{event.title}</h1><p className="muted">Մասնակիցների ցանկ · {participants.length} ակտիվ գրանցում</p></div></div>
    {message && <div className="notice">{message}</div>}
    <div className="filters"><input aria-label="Որոնել մասնակից" placeholder="Որոնել անունով կամ էլ․ փոստով…" value={query} onChange={e => setQuery(e.target.value)} /></div>
    {participants.length === 0 ? <div className="empty-state"><h3>Մասնակից չի գտնվել</h3><p>Այս որոնմամբ ակտիվ գրանցում չկա։</p></div> :
      <div className="table-wrap"><table><thead><tr><th>Մասնակից</th><th>Էլ․ փոստ</th><th>Գրանցման ամսաթիվ</th><th>Կարգավիճակ</th><th>Գործողություն</th></tr></thead><tbody>
        {participants.map(p => <tr key={p.id}><td>{p.fullName}</td><td>{p.email}</td><td>{new Date(p.createdAt).toLocaleDateString("hy-AM")}</td><td><span className="status-pill">Ակտիվ</span></td><td><button className="small-action danger-text" onClick={() => cancel(p)}>Չեղարկել</button></td></tr>)}
      </tbody></table></div>}
  </section>;
}
