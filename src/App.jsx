import React, { useEffect, useState, useMemo } from "react";
import { doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { INITIAL_TEAMS, INITIAL_MATCHES, ADMIN_PINS } from "./initialData";
import { Trophy, CalendarDays, Users, Lock, Unlock, Share2, Edit3, RotateCcw } from "lucide-react";

const TOURNAMENT_DOC = doc(db, "torneos", "edicion-amigos");

export default function App() {
  const [tab, setTab] = useState("fixture");
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [matches, setMatches] = useState(INITIAL_MATCHES);
  const [loading, setLoading] = useState(true);

  // Admin state
  const [adminName, setAdminName] = useState(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Edit match modal
  const [editingMatch, setEditingMatch] = useState(null);

  // Edit team modal
  const [editingTeam, setEditingTeam] = useState(null);

  // Escuchar cambios en tiempo real desde Firebase
  useEffect(() => {
    const unsubscribe = onSnapshot(TOURNAMENT_DOC, async (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setTeams(data.teams || INITIAL_TEAMS);
        setMatches(data.matches || INITIAL_MATCHES);
      } else {
        // Primera vez: inicializa el documento en Firestore
        await setDoc(TOURNAMENT_DOC, {
          teams: INITIAL_TEAMS,
          matches: INITIAL_MATCHES,
          updatedAt: new Date().toISOString()
        });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getTeam = (id) => teams.find((t) => t.id === id) || { teamName: id, players: id };

  // Calcular tabla de posiciones automáticamente
  const standings = useMemo(() => {
    const stats = {};
    teams.forEach((t) => {
      stats[t.id] = {
        ...t,
        pj: 0,
        pg: 0,
        pp: 0,
        gf: 0,
        gc: 0,
        dif: 0,
        pts: 0
      };
    });

    matches.forEach((m) => {
      if (m.status !== "finalizado" || m.scoreA === "" || m.scoreB === "") return;
      const a = Number(m.scoreA);
      const b = Number(m.scoreB);
      if (isNaN(a) || isNaN(b)) return;

      stats[m.teamA].pj += 1;
      stats[m.teamB].pj += 1;
      stats[m.teamA].gf += a;
      stats[m.teamA].gc += b;
      stats[m.teamB].gf += b;
      stats[m.teamB].gc += a;

      if (a > b) {
        stats[m.teamA].pg += 1;
        stats[m.teamA].pts += 2;
        stats[m.teamB].pp += 1;
      } else if (b > a) {
        stats[m.teamB].pg += 1;
        stats[m.teamB].pts += 2;
        stats[m.teamA].pp += 1;
      } else {
        stats[m.teamA].pts += 1;
        stats[m.teamB].pts += 1;
      }
    });

    return Object.values(stats)
      .map((s) => ({ ...s, dif: s.gf - s.gc }))
      .sort((a, b) => b.pts - a.pts || b.dif - a.dif || b.gf - a.gf);
  }, [teams, matches]);

  // Login Admin con PIN
  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (ADMIN_PINS[pinInput]) {
      setAdminName(ADMIN_PINS[pinInput]);
      setShowPinModal(false);
      setPinInput("");
      setPinError("");
    } else {
      setPinError("PIN incorrecto");
    }
  };

  // Guardar partido en Firebase
  const handleSaveMatch = async () => {
    const updatedMatches = matches.map((m) =>
      m.id === editingMatch.id ? editingMatch : m
    );
    await updateDoc(TOURNAMENT_DOC, {
      matches: updatedMatches,
      updatedAt: new Date().toISOString()
    });
    setEditingMatch(null);
  };

  // Guardar nombre de equipo en Firebase
  const handleSaveTeam = async () => {
    const updatedTeams = teams.map((t) =>
      t.id === editingTeam.id ? editingTeam : t
    );
    await updateDoc(TOURNAMENT_DOC, {
      teams: updatedTeams,
      updatedAt: new Date().toISOString()
    });
    setEditingTeam(null);
  };

  // Compartir por WhatsApp
  const shareMatchWhatsApp = (m) => {
    const tA = getTeam(m.teamA).teamName;
    const tB = getTeam(m.teamB).teamName;
    const text = `🎾 *Torneo de Dobles - Partido #${m.id} (Cancha ${m.court})*\n${tA} ${m.scoreA} - ${m.scoreB} ${tB}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const shareTableWhatsApp = () => {
    let text = `🏆 *Tabla de Posiciones - Torneo de Dobles*\n\n`;
    standings.forEach((s, i) => {
      text += `${i + 1}. ${s.teamName} — *${s.pts} pts* (PJ:${s.pj} | Dif:${s.dif > 0 ? `+${s.dif}` : s.dif})\n`;
    });
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const rounds = [1, 2, 3, 4, 5];

  if (loading) {
    return (
      <div className="app-container" style={{ textAlign: "center", paddingTop: "80px", color: "#6c726d" }}>
        Cargando torneo en vivo...
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-title">
          <h1>Torneo de Dobles 🎾</h1>
          <p>{adminName ? `Modo edición: ${adminName}` : "Resultados en vivo · Todos contra todos"}</p>
        </div>
        <button
          className={`admin-btn ${adminName ? "active" : ""}`}
          onClick={() => (adminName ? setAdminName(null) : setShowPinModal(true))}
        >
          {adminName ? <Unlock size={14} /> : <Lock size={14} />}
          {adminName ? "Salir" : "Admin"}
        </button>
      </header>

      {/* Navegación */}
      <nav className="tabs">
        <button className={`tab-btn ${tab === "fixture" ? "active" : ""}`} onClick={() => setTab("fixture")}>
          <CalendarDays size={16} /> Fixture
        </button>
        <button className={`tab-btn ${tab === "tabla" ? "active" : ""}`} onClick={() => setTab("tabla")}>
          <Trophy size={16} /> Tabla
        </button>
        <button className={`tab-btn ${tab === "equipos" ? "active" : ""}`} onClick={() => setTab("equipos")}>
          <Users size={16} /> Equipos
        </button>
      </nav>

      {/* TAB: FIXTURE */}
      {tab === "fixture" &&
        rounds.map((r) => (
          <div key={r}>
            <div className="round-title">Tanda {r}</div>
            {matches
              .filter((m) => m.round === r)
              .map((m) => {
                const tA = getTeam(m.teamA);
                const tB = getTeam(m.teamB);
                return (
                  <div className="match-card" key={m.id}>
                    <div className="match-top">
                      <span>
                        <span className="court-pill">Cancha {m.court}</span> · Partido #{m.id}
                      </span>
                      <span className={`status-pill status-${m.status}`}>
                        {m.status === "jugando" ? "En juego" : m.status}
                      </span>
                    </div>

                    <div className="match-row">
                      <div className="team-info">
                        <div className="team-name">{tA.teamName}</div>
                        {(m.customPlayersA || tA.teamName !== tA.players) && (
                          <div className="team-players">{m.customPlayersA || tA.players}</div>
                        )}
                      </div>
                      <div className="score-box">{m.scoreA === "" ? "-" : m.scoreA}</div>
                    </div>

                    <div className="match-row">
                      <div className="team-info">
                        <div className="team-name">{tB.teamName}</div>
                        {(m.customPlayersB || tB.teamName !== tB.players) && (
                          <div className="team-players">{m.customPlayersB || tB.players}</div>
                        )}
                      </div>
                      <div className="score-box">{m.scoreB === "" ? "-" : m.scoreB}</div>
                    </div>

                    {(adminName || m.status === "finalizado") && (
                      <div className="match-actions">
                        {adminName && (
                          <button className="btn-small primary" onClick={() => setEditingMatch({ ...m })}>
                            <Edit3 size={14} /> Editar resultado
                          </button>
                        )}
                        {m.status === "finalizado" && (
                          <button className="btn-small" onClick={() => shareMatchWhatsApp(m)}>
                            <Share2 size={14} /> WhatsApp
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        ))}

      {/* TAB: TABLA */}
      {tab === "tabla" && (
        <div>
          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>Pareja</th>
                  <th>PJ</th>
                  <th>PG</th>
                  <th>Dif</th>
                  <th>Pts</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((s, idx) => (
                  <tr key={s.id}>
                    <td>
                      <span className={`pos-badge ${idx === 0 ? "pos-1" : ""}`}>{idx + 1}</span>
                      <strong>{s.teamName}</strong>
                    </td>
                    <td>{s.pj}</td>
                    <td>{s.pg}</td>
                    <td>{s.dif > 0 ? `+${s.dif}` : s.dif}</td>
                    <td className="pts-col">{s.pts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: "14px" }}>
            <button className="btn-small primary" style={{ width: "100%", padding: "12px" }} onClick={shareTableWhatsApp}>
              <Share2 size={16} /> Compartir tabla por WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* TAB: EQUIPOS */}
      {tab === "equipos" && (
        <div>
          {teams.map((t) => (
            <div className="team-card" key={t.id}>
              <div className="team-info">
                <div className="team-name">{t.teamName}</div>
                <div className="team-players">{t.players}</div>
              </div>
              {adminName && (
                <button className="btn-small" style={{ flex: "none" }} onClick={() => setEditingTeam({ ...t })}>
                  <Edit3 size={14} /> Nombre
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* MODAL PIN ADMIN */}
      {showPinModal && (
        <div className="modal-backdrop" onClick={() => setShowPinModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Acceso Administrador</h3>
            <form onSubmit={handlePinSubmit}>
              <div className="form-group">
                <label>Ingresá tu PIN (4 dígitos)</label>
                <input
                  type="password"
                  inputMode="numeric"
                  className="input-field"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••"
                  autoFocus
                />
                {pinError && <p style={{ color: "#b91c1c", fontSize: "0.78rem", marginTop: "6px" }}>{pinError}</p>}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-small" onClick={() => setShowPinModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-small primary">
                  Ingresar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR PARTIDO */}
      {editingMatch && (
        <div className="modal-backdrop" onClick={() => setEditingMatch(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Partido #{editingMatch.id}</h3>

            <div className="form-group">
              <label>Pareja A</label>
              <select
                className="input-field"
                value={editingMatch.teamA}
                onChange={(e) => setEditingMatch({ ...editingMatch, teamA: e.target.value })}
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.teamName} ({t.players})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Jugadores en este partido (opcional / reemplazo)</label>
              <input
                type="text"
                className="input-field"
                placeholder={getTeam(editingMatch.teamA).players}
                value={editingMatch.customPlayersA || ""}
                onChange={(e) =>
                  setEditingMatch({ ...editingMatch, customPlayersA: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label>Pareja B</label>
              <select
                className="input-field"
                value={editingMatch.teamB}
                onChange={(e) => setEditingMatch({ ...editingMatch, teamB: e.target.value })}
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.teamName} ({t.players})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Jugadores en este partido (opcional / reemplazo)</label>
              <input
                type="text"
                className="input-field"
                placeholder={getTeam(editingMatch.teamB).players}
                value={editingMatch.customPlayersB || ""}
                onChange={(e) =>
                  setEditingMatch({ ...editingMatch, customPlayersB: e.target.value })
                }
              />
            </div>

            <div className="score-inputs">
              <div className="form-group">
                <label>Puntos {getTeam(editingMatch.teamA).teamName}</label>
                <input
                  type="number"
                  className="input-field"
                  value={editingMatch.scoreA}
                  onChange={(e) => setEditingMatch({ ...editingMatch, scoreA: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Puntos {getTeam(editingMatch.teamB).teamName}</label>
                <input
                  type="number"
                  className="input-field"
                  value={editingMatch.scoreB}
                  onChange={(e) => setEditingMatch({ ...editingMatch, scoreB: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Cancha</label>
              <select
                className="input-field"
                value={editingMatch.court}
                onChange={(e) => setEditingMatch({ ...editingMatch, court: Number(e.target.value) })}
              >
                <option value={1}>Cancha 1</option>
                <option value={2}>Cancha 2</option>
                <option value={3}>Cancha 3</option>
              </select>
            </div>

            <div className="form-group">
              <label>Estado</label>
              <select
                className="input-field"
                value={editingMatch.status}
                onChange={(e) => setEditingMatch({ ...editingMatch, status: e.target.value })}
              >
                <option value="pendiente">Pendiente</option>
                <option value="jugando">En juego</option>
                <option value="finalizado">Finalizado</option>
              </select>
            </div>

            <div className="modal-actions">
              <button className="btn-small" onClick={() => setEditingMatch(null)}>
                Cancelar
              </button>
              <button className="btn-small primary" onClick={handleSaveMatch}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR EQUIPO */}
      {editingTeam && (
        <div className="modal-backdrop" onClick={() => setEditingTeam(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Editar equipo y jugadores</h3>
            <div className="form-group">
              <label>Nombre de equipo (ej: Los Galácticos)</label>
              <input
                type="text"
                className="input-field"
                value={editingTeam.teamName}
                onChange={(e) => setEditingTeam({ ...editingTeam, teamName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Jugadores (ej: Caro y Puni)</label>
              <input
                type="text"
                className="input-field"
                value={editingTeam.players}
                onChange={(e) => setEditingTeam({ ...editingTeam, players: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button className="btn-small" onClick={() => setEditingTeam(null)}>
                Cancelar
              </button>
              <button className="btn-small primary" onClick={handleSaveTeam}>
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}