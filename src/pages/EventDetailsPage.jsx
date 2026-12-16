import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useEvents } from "../context/EventsContext";
import { canRegister, getActiveCount, getAvailableSeats } from "../utils/eventRules";

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { registrations, reload } = useEvents();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { setEvent(await api.getEvent(id)); }
    catch (e) { setError(e.message || "Միջոցառումը չի գտնվել։"); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [id]);

  async function register(e) {
    e.preventDefault();
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Մուտքագրիր անուն-ազգանունը։";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Մուտքագրիր վավեր էլ․ փոստ։";
    setErrors(next);
    if (Object.keys(next).length) return;
    if (!canRegister(event, registrations)) { setMessage("Ցավոք, բոլոր տեղերը զբաղված են։"); return; }
    try {
      await api.createRegistration({ eventId: id, ...form, status: "active", createdAt: new Date().toISOString() });
      setForm({ fullName: "", email: "" }); setMessage("Գրանցումը հաջողությամբ կատարվեց։"); await reload();
    } catch (err) { setMessage(`Գրանցումը չհաջողվեց․ ${err.message}`); }
  }

  if (loading) return <div className="state-card">Միջոցառումը բեռնվում է…</div>;
  if (error || !event) return <div className="state-card error"><h2>Միջոցառումը հասանելի չէ</h2><p>{error}</p><Link className="button" to="/events">Վերադառնալ</Link></div>;

  const free = getAvailableSeats(event, registrations);
  return <div className="details-layout">
    <section>
      <Link className="back-link" to="/events">← Բոլոր միջոցառումները</Link>
      <div className="detail-hero"><span className="tag">{event.category}</span><h1>{event.title}</h1><p>{event.description}</p>
        <div className="detail-meta"><span>▣ {new Date(`${event.date}T00:00:00`).toLocaleDateString("hy-AM", { year: "numeric", month: "long", day: "numeric" })}</span><span>◷ {event.time}</span><span>⌖ {event.location}</span></div>
      </div>
      <div className="info-panel"><h2>Միջոցառման մասին</h2><p>Մասնակիցների սահմանաչափը՝ <b>{event.capacity}</b></p><p>Ակտիվ գրանցումներ՝ <b>{getActiveCount(registrations, id)}</b></p><p>Ազատ տեղեր՝ <b className={free ? "success-text" : "danger-text"}>{free}</b></p><Link className="text-link" to={`/events/${id}/participants`}>Դիտել մասնակիցների ցանկը →</Link></div>
    </section>
    <aside className="registration-card"><span className="eyebrow">ՄԱՍՆԱԿՑՈՒԹՅՈՒՆ</span><h2>Գրանցվել միջոցառմանը</h2><div className="availability"><strong>{free}</strong><span>ազատ տեղ՝ {event.capacity}-ից</span></div>
      {message && <div className="notice">{message}</div>}
      {free > 0 ? <form onSubmit={register} className="stack-form" noValidate>
        <label>Անուն, ազգանուն<input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} placeholder="Օրինակ՝ Անի Սարգսյան" />{errors.fullName && <small className="field-error">{errors.fullName}</small>}</label>
        <label>Էլ․ փոստ<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" />{errors.email && <small className="field-error">{errors.email}</small>}</label>
        <button className="button primary wide">Գրանցվել հիմա →</button>
      </form> : <div className="full-message">Բոլոր տեղերը զբաղված են։ Նոր գրանցում չի ընդունվում։</div>}
    </aside>
  </div>;
}
