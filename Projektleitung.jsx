import { useState, useEffect } from "react";

const ORDER = ["vorbereitungen", "ausmass", "ausfuehrungsplanung", "materialauszug"];

const LABELS = {
  vorbereitungen: "Vorbereitungen",
  ausmass: "Ausmass",
  ausfuehrungsplanung: "Ausführungsplanung",
  materialauszug: "Materialauszug"
};

function createProject(name, date) {
  return {
    id: crypto.randomUUID(),
    name,
    date,
    open: false,
    checklist: {
      vorbereitungen: [
        { name: "Wände bis Platten fertig", done: false },
        { name: "Hauptlüftung montiert", done: false },
        { name: "Boden fertig", done: false },
        { name: "Elektrotrassen montiert", done: false },
        { name: "Termin 4-5 Wochen bestätigt", done: false }
      ],
      ausmass: [{ name: "Ausmass durchgeführt", done: false }],
      ausfuehrungsplanung: [
        { name: "Ausführungsplanung erstellt", done: false },
        { name: "GZA erhalten (Freigabe)", done: false }
      ],
      materialauszug: [{ name: "Materialauszug erstellt", done: false }]
    }
  };
}

function getProgress(p) {
  let total = 0, done = 0;
  Object.values(p.checklist).forEach(s =>
    s.forEach(i => { total++; if (i.done) done++; })
  );
  return Math.round((done / total) * 100);
}

function getStatus(p) {
  const pr = getProgress(p);
  if (pr === 100) return { label: "Bereit zur Ausführung", cls: "bereit" };
  if (pr > 75)   return { label: "Materialauszug Phase",   cls: "material" };
  if (pr > 50)   return { label: "Ausführungsplanung",     cls: "planung" };
  if (pr > 25)   return { label: "Ausmass Phase",          cls: "ausmass" };
  return               { label: "Vorbereitung",            cls: "vorbereitung" };
}

function getWarning(p) {
  const now = new Date();
  const diff = (new Date(p.date) - now) / (1000 * 60 * 60 * 24);
  const { label } = getStatus(p);
  if (diff <= 28 && diff > 14) {
    if (label === "Vorbereitung")  return "⚠ Zeit fürs Ausmass";
    if (label.includes("Ausmass")) return "⚠ Ausmass erledigen";
    if (label.includes("Planung")) return "⚠ Planung abschliessen";
  }
  if (diff <= 14 && label !== "Bereit zur Ausführung") return "⚠ Kritische Phase";
  return "";
}

function getColor(pr) {
  if (pr === 100) return "#16a34a";
  if (pr > 60)    return "#ea580c";
  return "#dc2626";
}

const STATUS_STYLES = {
  vorbereitung: { background: "#f1f5f9", color: "#475569" },
  ausmass:      { background: "#eff6ff", color: "#2563eb" },
  planung:      { background: "#ffedd5", color: "#ea580c" },
  material:     { background: "#faf5ff", color: "#7c3aed" },
  bereit:       { background: "#dcfce7", color: "#16a34a" }
};

const S = {
  page: { fontFamily: "'IBM Plex Sans', Arial, sans-serif", background: "#f5f4f0", minHeight: "100vh", padding: "28px 20px", color: "#1a1917" },
  h1: { fontSize: 26, fontWeight: 800, letterSpacing: -0.5, marginBottom: 20, display: "flex", alignItems: "center", gap: 10 },
  pill: { fontSize: 11, fontWeight: 600, background: "#1a1917", color: "white", padding: "2px 8px", borderRadius: 99, letterSpacing: 0.5, fontFamily: "monospace" },
  inputBar: { display: "flex", gap: 8, marginBottom: 24, background: "#fff", border: "1.5px solid #c8c5ba", borderRadius: 10, padding: 10 },
  textInput: { flex: 1, border: "1.5px solid #e2e0d8", borderRadius: 6, padding: "8px 12px", fontFamily: "inherit", fontSize: 14, background: "#f5f4f0", color: "#1a1917", outline: "none" },
  dateInput: { border: "1.5px solid #e2e0d8", borderRadius: 6, padding: "8px 10px", fontFamily: "monospace", fontSize: 13, background: "#f5f4f0", color: "#1a1917", outline: "none" },
  addBtn: { background: "#1a1917", color: "white", border: "none", borderRadius: 6, padding: "8px 16px", fontFamily: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" },
  card: { background: "#fff", border: "1.5px solid #e2e0d8", borderRadius: 10, marginBottom: 12, overflow: "hidden" },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", cursor: "pointer", userSelect: "none" },
  projectName: { fontSize: 16, fontWeight: 700, letterSpacing: -0.2 },
  projectMeta: { display: "flex", alignItems: "center", gap: 8, marginTop: 3 },
  metaDateInput: { border: "none", background: "transparent", fontFamily: "monospace", fontSize: 12, color: "#6b6860", cursor: "pointer", padding: 0, outline: "none" },
  cardRight: { display: "flex", alignItems: "center", gap: 10 },
  statusBadge: { fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 99, whiteSpace: "nowrap", fontFamily: "monospace" },
  warnBadge: { fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 99, background: "#fee2e2", color: "#dc2626", fontFamily: "monospace" },
  deleteBtn: { background: "transparent", border: "none", cursor: "pointer", padding: 4, opacity: 0.35, fontSize: 14, lineHeight: 1, color: "#1a1917" },
  progressWrap: { padding: "0 16px 12px" },
  progressTrack: { height: 6, background: "#e2e0d8", borderRadius: 99, overflow: "hidden", marginBottom: 4 },
  progressLabel: { display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6b6860", fontFamily: "monospace" },
  divider: { height: 1, background: "#e2e0d8", margin: "0 16px" },
  checklistGrid: { padding: "14px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  sectionTitle: { fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, color: "#6b6860", marginBottom: 8, fontFamily: "monospace" },
  emptyState: { textAlign: "center", padding: "40px 20px", color: "#6b6860", fontSize: 14 }
};

function CheckItem({ item, locked, onToggle }) {
  return (
    <div
      onClick={locked ? undefined : onToggle}
      title={locked ? "Vorherige Phase zuerst abschliessen" : ""}
      style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", fontSize: 13, color: item.done ? "#6b6860" : locked ? "#aaa" : "#1a1917", textDecoration: item.done ? "line-through" : "none", cursor: locked ? "not-allowed" : "pointer", opacity: locked ? 0.45 : 1 }}
    >
      <div style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${item.done ? "#16a34a" : locked ? "#ddd" : "#c8c5ba"}`, background: item.done ? "#16a34a" : locked ? "#eee" : "white", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "white", fontWeight: 700 }}>
        {item.done ? "✓" : locked ? "🔒" : ""}
      </div>
      <span>{item.name}</span>
    </div>
  );
}

function ProjectCard({ p, onToggle, onDelete, onDateChange, onItemToggle }) {
  const pr = getProgress(p);
  const { label, cls } = getStatus(p);
  const warn = getWarning(p);
  const totalItems = Object.values(p.checklist).flat().length;
  const doneItems = Object.values(p.checklist).flat().filter(i => i.done).length;

  return (
    <div style={S.card}>
      <div style={S.cardHeader} onClick={onToggle}>
        <div>
          <div style={S.projectName}>{p.name}</div>
          <div style={S.projectMeta}>
            <span style={{ color: "#6b6860", fontSize: 12 }}>📅</span>
            <input type="date" value={p.date ? p.date.toString().slice(0, 10) : ""} style={S.metaDateInput} onClick={e => e.stopPropagation()} onChange={e => onDateChange(e.target.value)} />
          </div>
        </div>
        <div style={S.cardRight}>
          {warn && <span style={S.warnBadge}>{warn}</span>}
          <span style={{ ...S.statusBadge, ...STATUS_STYLES[cls] }}>{label}</span>
          <button style={S.deleteBtn} onClick={e => { e.stopPropagation(); onDelete(); }} title="Löschen">✕</button>
          <span style={{ fontSize: 12, color: "#6b6860", transition: "transform 0.2s", transform: p.open ? "rotate(180deg)" : "rotate(0deg)", display: "inline-block" }}>▾</span>
        </div>
      </div>

      <div style={S.progressWrap}>
        <div style={S.progressTrack}>
          <div style={{ width: `${pr}%`, height: "100%", background: getColor(pr), borderRadius: 99, transition: "width 0.4s ease" }} />
        </div>
        <div style={S.progressLabel}>
          <span>{pr}% abgeschlossen</span>
          <span>{doneItems} / {totalItems} Punkte</span>
        </div>
      </div>

      {p.open && (
        <>
          <div style={S.divider} />
          <div style={S.checklistGrid}>
            {ORDER.map((section, idx) => {
              const prevDone = ORDER.slice(0, idx).every(s => p.checklist[s].every(x => x.done));
              const locked = idx > 0 && !prevDone;
              return (
                <div key={section}>
                  <div style={S.sectionTitle}>{LABELS[section]}</div>
                  {p.checklist[section].map((item, i) => (
                    <CheckItem key={i} item={item} locked={locked} onToggle={() => onItemToggle(section, i)} />
                  ))}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("projects_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        setProjects(parsed.map(p => ({ ...p, date: typeof p.date === "string" ? p.date.slice(0, 10) : new Date(p.date).toISOString().slice(0, 10) })));
      }
    } catch (e) { setProjects([]); }
  }, []);

  useEffect(() => {
    localStorage.setItem("projects_v2", JSON.stringify(projects));
  }, [projects]);

  function addProject() {
    if (!name || !date) return;
    setProjects(prev => [...prev, createProject(name, date)]);
    setName(""); setDate("");
  }

  function deleteProject(id) { setProjects(prev => prev.filter(p => p.id !== id)); }
  function toggleOpen(id) { setProjects(prev => prev.map(p => p.id === id ? { ...p, open: !p.open } : p)); }
  function updateDate(id, newDate) { setProjects(prev => prev.map(p => p.id === id ? { ...p, date: newDate } : p)); }

  function toggleItem(id, section, index) {
    setProjects(prev => prev.map(p => {
      if (p.id !== id) return p;
      const idx = ORDER.indexOf(section);
      for (let i = 0; i < idx; i++) {
        if (!p.checklist[ORDER[i]].every(x => x.done)) return p;
      }
      const updated = { ...p, checklist: { ...p.checklist } };
      updated.checklist[section] = updated.checklist[section].map((item, i) => i === index ? { ...item, done: !item.done } : item);
      return updated;
    }));
  }

  const sorted = [...projects].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div style={S.page}>
      <h1 style={S.h1}>Projektleitung <span style={S.pill}>{projects.length} Projekte</span></h1>
      <div style={S.inputBar}>
        <input type="text" placeholder="Projektname" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && addProject()} style={S.textInput} />
        <input type="date" value={date} onChange={e => setDate(e.target.value)} style={S.dateInput} />
        <button onClick={addProject} style={S.addBtn}>+ Projekt</button>
      </div>
      {sorted.length === 0 ? (
        <div style={S.emptyState}><div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>Noch keine Projekte.</div>
      ) : (
        sorted.map(p => (
          <ProjectCard key={p.id} p={p} onToggle={() => toggleOpen(p.id)} onDelete={() => deleteProject(p.id)} onDateChange={newDate => updateDate(p.id, newDate)} onItemToggle={(section, i) => toggleItem(p.id, section, i)} />
        ))
      )}
    </div>
  );
}
