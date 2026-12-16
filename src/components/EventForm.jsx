import { useState } from "react";

const blank = { title: "", description: "", date: "", time: "12:00", location: "", capacity: "10", category: "Այլ" };

export default function EventForm({ initial = blank, onSubmit, onCancel, submitLabel = "Պահպանել" }) {
  const [form, setForm] = useState({ ...blank, ...initial, capacity: String(initial.capacity ?? blank.capacity) });
  const [errors, setErrors] = useState({});

  function change(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: "" }));
  }

  function validate() {
    const next = {};
    ["title", "description", "date", "time", "location"].forEach(key => {
      if (!String(form[key]).trim()) next[key] = "Այս դաշտը պարտադիր է։";
    });
    if (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) <= 0) {
      next.capacity = "Տեղերի քանակը պետք է լինի դրական ամբողջ թիվ։";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function submit(e) {
    e.preventDefault();
    if (validate()) onSubmit({ ...form, capacity: Number(form.capacity) });
  }

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <label className="full">Միջոցառման անվանում
        <input name="title" value={form.title} onChange={change} placeholder="Օրինակ՝ Տեխնոլոգիական հանդիպում" />
        {errors.title && <small className="field-error">{errors.title}</small>}
      </label>
      <label className="full">Նկարագրություն
        <textarea name="description" rows="3" value={form.description} onChange={change} />
        {errors.description && <small className="field-error">{errors.description}</small>}
      </label>
      <label>Ամսաթիվ
        <input type="date" name="date" value={form.date} onChange={change} />
        {errors.date && <small className="field-error">{errors.date}</small>}
      </label>
      <label>Ժամ
        <input type="time" name="time" value={form.time} onChange={change} />
        {errors.time && <small className="field-error">{errors.time}</small>}
      </label>
      <label>Վայր
        <input name="location" value={form.location} onChange={change} />
        {errors.location && <small className="field-error">{errors.location}</small>}
      </label>
      <label>Տեղերի սահմանաչափ
        <input type="number" min="1" step="1" name="capacity" value={form.capacity} onChange={change} />
        {errors.capacity && <small className="field-error">{errors.capacity}</small>}
      </label>
      <label className="full">Կատեգորիա
        <select name="category" value={form.category} onChange={change}>
          {["Ուսուցում", "Հանդիպում", "Վարպետության դաս", "Մշակույթ", "Այլ"].map(x => <option key={x}>{x}</option>)}
        </select>
      </label>
      <div className="form-actions full">
        <button className="button primary" type="submit">{submitLabel}</button>
        <button className="button ghost" type="button" onClick={onCancel}>Չեղարկել</button>
      </div>
    </form>
  );
}
