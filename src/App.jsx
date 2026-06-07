import { useState } from "react";

const DROPDOWNS = [
  { id: "environment", label: "Environment", icon: "", options: ["Wildlife", "Beach", "Skiing", "Street", "General"] },
  { id: "weather", label: "Weather", icon: "", options: ["Sun", "Shade", "Atmospheric"] },
  { id: "photoType", label: "Photo Type", icon: "", options: ["Reflections", "Silhouette", "Doco-Story", "Landscapes", "Action Freeze", "Minimalist", "Compression", "Fast Reactive", "Backlit", "Abstract", "Ultra Detailed"] },
  { id: "subject", label: "Motion", icon: "", options: ["Stationary", "Movement", "Camera Movement"] },
  { id: "lens", label: "Lens", icon: "", options: ["27mm", "16–80mm", "55–200mm", "150–600mm"] },
  { id: "timeOfDay", label: "Time of Day", icon: "", options: ["Dusk", "Golden Hour", "Midday", "Night"] },
];

// Photo type descriptions shown as hints in the UI
const PHOTO_TYPE_HINTS = {
  "Reflections": "Soft pastel colours. Look for puddles, neon, umbrellas, headlights.",
  "Silhouette": "Protect highlights. Expose for the background, not the subject.",
  "Doco-Story": "Capture layered scenes, human interactions, life unfolding.",
  "Landscapes": "Maximise focal depth. Foreground, midground, background.",
  "Action Freeze": "Freeze motion. Catch decisive moments.",
  "Minimalist": "Isolate single subject. Clean backgrounds, negative space.",
  "Compression": "Stack foreground and background. Compress distance, layer compositions.",
  "Fast Reactive": "Quick gestures, cyclists, movement, decisive moments.",
  "Backlit": "Expose for highlights.",
  "Abstract": "Move camera during exposure.",
  "Ultra Detailed": "Focus on eyes, texture, pattern, geometry.",
};

const OUTPUT_FIELDS = [
  { id: "aperture",        label: "Aperture",         icon: "◎" },
  { id: "iso",             label: "ISO",               icon: "▣" },
  { id: "shutterSpeed",    label: "Shutter Speed",     icon: "⏱" },
  { id: "autofocusType",   label: "Autofocus Type",    icon: "⊕" },
  { id: "focusArea",       label: "Focus Area",        icon: "⊞" },
  { id: "shutterMode",     label: "Shutter Mode",      icon: "◈" },
  { id: "exposure",        label: "Exposure",          icon: "◐" },
  { id: "whiteBalance",    label: "White Balance",     icon: "◑" },
];

const FILM_SIMS = {
  "Provia/Standard":   "Balanced, accurate colours. Versatile everyday simulation — good starting point for any subject.",
  "Velvia/Vivid":      "Punchy, saturated colours with deep contrast. Ideal for landscapes, nature, and vivid sunsets.",
  "Astia/Soft":        "Gentle contrast with soft, flattering skin tones. Best for portraits and people.",
  "Classic Chrome":    "Muted, desaturated tones with a faded documentary feel. Great for street and travel.",
  "Classic Neg":       "Higher contrast with unique colour rendering. Strong, filmic look for storytelling shots.",
  "Eterna/Cinema":     "Low contrast, wide dynamic range. Cinematic look — good for atmospheric and moody scenes.",
  "Acros":             "Rich black and white with fine grain and smooth gradation. Best mono simulation on the X-T2.",
  "Monochrome":        "Straightforward black and white conversion. More neutral than Acros.",
};

// ─── RULE ENGINE ────────────────────────────────────────────────────────────
function getSettings(s) {
  const { environment: env, weather, photoType, subject: motion, lens, timeOfDay } = s;

  // ── APERTURE ──
  let aperture;
  if (photoType === "Silhouette") aperture = "f/8–f/11";
  else if (photoType === "Minimalist") aperture = "f/8–f/16";
  else if (photoType === "Reflections") aperture = "f/4–f/8";
  else if (photoType === "Backlit") aperture = "f/2.8–f/4";
  else if (photoType === "Abstract") aperture = "f/2–f/2.8";
  else if (photoType === "Landscapes") aperture = "f/8–f/16";
  else if (photoType === "Compression") aperture = "f/5.6–f/8";
  else if (photoType === "Ultra Detailed") aperture = "f/2.8–f/5.6";
  else if (photoType === "Doco-Story") aperture = "f/4–f/8";
  else if (photoType === "Action Freeze" || photoType === "Fast Reactive") {
    if (lens === "150–600mm") aperture = "f/5.6–f/6.3";
    else if (lens === "55–200mm") aperture = "f/4.8–f/5.6";
    else aperture = "f/4–f/5.6";
  }
  else if (env === "Wildlife" && lens === "150–600mm") aperture = "f/5.6–f/6.3";
  else if (env === "Wildlife" && lens === "55–200mm") aperture = "f/4.8–f/5.6";
  else if (env === "Wildlife") aperture = "f/4–f/5.6";
  else if (env === "Beach") aperture = "f/8–f/11";
  else if (env === "Skiing" && lens === "55–200mm") aperture = "f/5.6–f/8";
  else if (env === "Skiing") aperture = "f/6.3–f/8";
  else if (env === "Street" && lens === "16–80mm") aperture = "f/4–f/8";
  else if (env === "Street") aperture = "f/5.6–f/8";
  else if (lens === "16–80mm") aperture = "f/4–f/8";
  else if (lens === "55–200mm") aperture = "f/4.8–f/6.4";
  else aperture = "f/5.6–f/8";

  // ── ISO ──
  let iso;
  if (weather === "Sun") {
    if (photoType === "Silhouette") iso = "ISO 100–200";
    else if (env === "Beach" || env === "Skiing") iso = "ISO 100–200";
    else iso = "ISO 200–400";
  } else if (weather === "Shade") {
    iso = (motion === "Stationary") ? "ISO 400–800" : "ISO 800–1600";
  } else { // Atmospheric
    iso = (motion === "Stationary") ? "ISO 800–1600" : "ISO 1600–3200";
  }
  if (timeOfDay === "Night") iso = "ISO 3200–6400";
  else if (timeOfDay === "Dusk") {
    if (iso === "ISO 100–200" || iso === "ISO 200–400") iso = "ISO 800–1600";
    else if (iso === "ISO 400–800") iso = "ISO 1600–3200";
  } else if (timeOfDay === "Golden Hour") {
    if (iso === "ISO 100–200") iso = "ISO 200–400";
  }

  // ── SHUTTER SPEED ──
  let shutterSpeed;
  if (photoType === "Abstract" || motion === "Camera Movement") {
    shutterSpeed = "1/15s–1/2s (ICM)";
  } else if (photoType === "Silhouette") {
    shutterSpeed = motion !== "Stationary" ? "1/1000s–1/2000s" : "1/250s–1/500s";
  } else if (photoType === "Reflections") {
    shutterSpeed = "1/60s–1/250s";
  } else if (photoType === "Backlit") {
    shutterSpeed = motion !== "Stationary" ? "1/500s–1/1000s" : "1/125s–1/500s";
  } else if (photoType === "Minimalist") {
    shutterSpeed = motion !== "Stationary" ? "1/500s" : "1/60s–1/125s";
  } else if (photoType === "Landscapes") {
    shutterSpeed = "1/60s–1/250s";
  } else if (photoType === "Action Freeze") {
    shutterSpeed = lens === "150–600mm" ? "1/2000s–1/4000s" : "1/1000s–1/2000s";
  } else if (photoType === "Fast Reactive") {
    shutterSpeed = "1/500s–1/1000s";
  } else if (photoType === "Compression") {
    shutterSpeed = motion !== "Stationary" ? "1/500s–1/1000s" : "1/125s–1/500s";
  } else if (photoType === "Ultra Detailed") {
    shutterSpeed = "1/125s–1/500s";
  } else if (photoType === "Doco-Story") {
    shutterSpeed = "1/60s–1/250s";
  } else if (motion === "Movement") {
    shutterSpeed = "1/30s–1/125s (pan)";
  } else if (motion !== "Stationary") {
    if (env === "Wildlife" && lens === "150–600mm") shutterSpeed = "1/1000s–1/2000s";
    else if (env === "Skiing" && (lens === "150–600mm" || lens === "55–200mm")) shutterSpeed = "1/1000s–1/2000s";
    else if (env === "Street") shutterSpeed = "1/250s–1/500s";
    else shutterSpeed = "1/500s–1/1000s";
  } else {
    if (weather === "Sun") shutterSpeed = "1/250s–1/500s";
    else if (weather === "Shade") shutterSpeed = "1/60s–1/125s";
    else shutterSpeed = "1/30s–1/125s";
  }
  if (timeOfDay === "Night" && motion === "Stationary" && photoType !== "Abstract" && motion !== "Camera Movement") shutterSpeed = "1s–30s (tripod)";
  else if (timeOfDay === "Dusk" && motion === "Stationary" && photoType !== "Abstract") shutterSpeed = "1/15s–1/60s";

  // ── AUTOFOCUS TYPE ──
  let autofocusType;
  if (photoType === "Abstract" || motion === "Camera Movement") {
    autofocusType = "MF (Manual Focus)";
  } else if (photoType === "Action Freeze" || photoType === "Fast Reactive") {
    autofocusType = "AF-C (Continuous) + Boost AF";
  } else if (motion === "Movement") {
    autofocusType = "AF-C (Continuous)";
  } else if (photoType === "Reflections" || photoType === "Minimalist" || photoType === "Landscapes" || photoType === "Ultra Detailed") {
    autofocusType = "AF-S (Single)";
  } else if (lens === "150–600mm" || lens === "55–200mm") {
    autofocusType = motion !== "Stationary" ? "AF-C (Continuous) + Boost AF" : "AF-S (Single) / AF-C";
  } else {
    autofocusType = motion !== "Stationary" ? "AF-C (Continuous)" : "AF-S (Single)";
  }

  // ── FOCUS AREA ──
  let focusArea;
  if (photoType === "Abstract" || motion === "Camera Movement") {
    focusArea = "N/A (MF)";
  } else if (photoType === "Action Freeze" || photoType === "Fast Reactive") {
    focusArea = "Zone / Wide+Tracking";
  } else if (photoType === "Ultra Detailed") {
    focusArea = "Single Point (precise)";
  } else if (photoType === "Minimalist" || photoType === "Reflections") {
    focusArea = "Single Point";
  } else if (photoType === "Landscapes") {
    focusArea = "Single Point (hyperfocal)";
  } else if (photoType === "Compression") {
    focusArea = lens === "150–600mm" ? "Zone / Wide+Tracking" : "Single Point / Zone";
  } else if (motion === "Movement") {
    focusArea = "Zone";
  } else if (motion !== "Stationary" && env === "Wildlife") {
    focusArea = "Zone / Wide+Tracking";
  } else {
    focusArea = "Single Point / Zone";
  }

  // ── SHUTTER MODE ──
  let shutterMode;
  if (photoType === "Abstract" || motion === "Camera Movement") {
    shutterMode = "Electronic (silent)";
  } else if (photoType === "Action Freeze" || photoType === "Fast Reactive") {
    shutterMode = "Mechanical (CH burst)";
  } else if (photoType === "Doco-Story" || env === "Street") {
    shutterMode = "Electronic (silent)";
  } else if ((env === "Wildlife" || env === "Skiing") && motion !== "Stationary") {
    shutterMode = "Mechanical (CH burst)";
  } else if (photoType === "Minimalist" || photoType === "Landscapes" || photoType === "Ultra Detailed") {
    shutterMode = "Electronic (silent)";
  } else if (motion !== "Stationary") {
    shutterMode = "Mechanical";
  } else {
    shutterMode = "Electronic / Mechanical";
  }

  // ── EXPOSURE ──
  let exposure;
  if (photoType === "Silhouette") exposure = "-1.5 to -2 EV";
  else if (photoType === "Backlit") exposure = "+0.7 to +1.3 EV";
  else if (photoType === "Minimalist") exposure = "-0.3 to -0.7 EV";
  else if (photoType === "Reflections") exposure = "0 to +0.3 EV";
  else if (photoType === "Landscapes") exposure = "0 to +0.3 EV";
  else if (photoType === "Ultra Detailed") exposure = "0 to +0.3 EV";
  else if (photoType === "Compression") exposure = "0 to +0.3 EV";
  else if (photoType === "Abstract") exposure = "0 to +0.5 EV";
  else if (env === "Beach" || env === "Skiing") exposure = "+0.7 to +1 EV";
  else if (weather === "Atmospheric") exposure = "+0.3 to +0.7 EV";
  else if (weather === "Shade") exposure = "+0.3 to +0.7 EV";
  else exposure = "0 to +0.3 EV";

  // ── WHITE BALANCE ──
  let whiteBalance;
  if (photoType === "Silhouette") whiteBalance = "Auto (AWB)";
  else if (photoType === "Reflections" && weather === "Atmospheric") whiteBalance = "Fluorescent 1 (6500K) — enhances neon/wet tones";
  else if (photoType === "Reflections") whiteBalance = "Shade (7500K) — renders soft, warm pastels";
  else if (weather === "Sun") whiteBalance = "Direct Sunlight (5500K)";
  else if (weather === "Shade") whiteBalance = "Shade (7500K)";
  else if (timeOfDay === "Golden Hour") whiteBalance = "Daylight (5500K) / Shade (7500K)";
  else if (timeOfDay === "Dusk") whiteBalance = "Fluorescent 1 (6500K) / Auto";
  else if (timeOfDay === "Night") whiteBalance = "Auto (AWB) / Tungsten";
  else whiteBalance = "Auto (AWB)";

  // ── FILM SIMULATION ──
  let filmSim;
  if (photoType === "Silhouette" || photoType === "Abstract") filmSim = weather === "Atmospheric" ? "Eterna/Cinema" : "Acros";
  else if (photoType === "Minimalist") filmSim = "Classic Chrome";
  else if (photoType === "Reflections") filmSim = "Astia/Soft";
  else if (photoType === "Backlit") filmSim = "Eterna/Cinema";
  else if (photoType === "Doco-Story") filmSim = "Classic Chrome";
  else if (photoType === "Landscapes") filmSim = weather === "Atmospheric" ? "Eterna/Cinema" : "Velvia/Vivid";
  else if (photoType === "Action Freeze" || photoType === "Fast Reactive") filmSim = env === "Street" ? "Classic Neg" : "Provia/Standard";
  else if (photoType === "Compression") filmSim = "Classic Neg";
  else if (photoType === "Ultra Detailed") filmSim = "Provia/Standard";
  else if (timeOfDay === "Night") filmSim = "Acros";
  else if (timeOfDay === "Dusk") filmSim = "Eterna/Cinema";
  else if (timeOfDay === "Golden Hour") filmSim = env === "Street" ? "Classic Neg" : "Velvia/Vivid";
  else if (env === "Wildlife") filmSim = weather === "Sun" ? "Velvia/Vivid" : "Provia/Standard";
  else if (env === "Beach") filmSim = "Velvia/Vivid";
  else if (env === "Skiing") filmSim = weather === "Atmospheric" ? "Eterna/Cinema" : "Velvia/Vivid";
  else if (env === "Street") filmSim = "Classic Chrome";
  else filmSim = weather === "Atmospheric" ? "Eterna/Cinema" : "Provia/Standard";

  // ── REASONING ──
  const reasons = [];
  const motionNote = {
    "Stationary": "Subject is stationary — slower shutter and AF-S for precise focus.",
    "Movement": "Panning motion — slow shutter to paint movement, smooth pan with subject.",
    "Camera Movement": "ICM (Intentional Camera Movement) — slow shutter while moving camera for abstract blur.",
  };
  if (motionNote[motion]) reasons.push(motionNote[motion]);

  const photoNote = {
    "Silhouette": "Expose for the bright background to create strong black silhouettes.",
    "Reflections": "Astia/Soft renders the pastel, dreamy tones ideal for wet reflections and neon.",
    "Backlit": "Expose for highlights — use positive compensation to retain subject detail.",
    "Minimalist": "Slight underexposure deepens colours and simplifies the image.",
    "Landscapes": "Small aperture maximises focal depth across foreground, midground, background.",
    "Action Freeze": "Maximum shutter speed to freeze motion at the decisive moment.",
    "Fast Reactive": "Stay in AF-C with Zone focus — be ready, shoot instinctively.",
    "Doco-Story": "Silent shutter keeps you unobtrusive. Look for layered scenes and human interactions.",
    "Compression": "Telephoto compression stacks layers and isolates subjects against backgrounds.",
    "Abstract": "ICM — move the camera during a slow exposure for creative blur.",
    "Ultra Detailed": "Single-point focus on the sharpest detail — eyes, texture, or geometry.",
  };
  if (photoNote[photoType]) reasons.push(photoNote[photoType]);
  if (weather === "Atmospheric") reasons.push("Use the atmosphere creatively — dust, mist, heat haze, or rain spray adds drama.");
  if (timeOfDay === "Night") reasons.push("Night: high ISO, long exposure on tripod.");
  else if (timeOfDay === "Dusk") reasons.push("Dusk: raise ISO and warm the white balance to balance the cool cast.");
  else if (timeOfDay === "Golden Hour") reasons.push("Golden hour: warm directional light — Velvia enhances those tones beautifully.");
  if (filmSim) reasons.push(`Film simulation: ${filmSim} — ${FILM_SIMS[filmSim]?.split(".")[0]}.`);
  const reasoning = reasons.slice(0, 3).join(" ");

  return { aperture, iso, shutterSpeed, autofocusType, focusArea, shutterMode, exposure, whiteBalance, filmSim, reasoning };
}
// ─── END RULE ENGINE ─────────────────────────────────────────────────────────

function InputScreen({ selections, onSelect, onSubmit, onClear }) {
  const allSelected = DROPDOWNS.every((d) => selections[d.id]);
  return (
    <div style={styles.body}>
      <div style={styles.sectionLabel}>SHOOTING CONDITIONS</div>
      <div style={styles.grid}>
        {DROPDOWNS.map((d, i) => (
          <div key={d.id} style={{ animationDelay: `${i * 0.07}s`, ...styles.dropdownWrap }}>
            <label style={styles.dropdownLabel}>
              <span>{d.icon}</span> {d.label.toUpperCase()}
            </label>
            <div style={styles.selectWrap}>
              <select
                value={selections[d.id] || ""}
                onChange={(e) => onSelect(d.id, e.target.value)}
                style={{
                  ...styles.select,
                  borderColor: selections[d.id] ? "#006633" : "#2a2318",
                  color: selections[d.id] ? "#f0e6d0" : "#6a5a40",
                }}
              >
                <option value="" disabled>Select...</option>
                {d.options.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
              <div style={styles.selectArrow}>▾</div>
            </div>
            {selections[d.id] && (
              <div style={styles.selectedBadge}>✓ {selections[d.id]}</div>
            )}
          </div>
        ))}
      </div>
      <div style={styles.progressRow}>
        <div style={styles.progressBar}>
          <div style={{ ...styles.progressFill, width: `${(Object.keys(selections).length / DROPDOWNS.length) * 100}%` }} />
        </div>
        <div style={styles.progressText}>{Object.keys(selections).length}/{DROPDOWNS.length} SET</div>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 0 }}>
        <button
          onClick={onSubmit}
          disabled={!allSelected}
          style={{ ...styles.submitBtn, flex: 1, marginBottom: 0, opacity: allSelected ? 1 : 0.4, cursor: allSelected ? "pointer" : "not-allowed" }}
          onMouseEnter={e => { if (allSelected) e.currentTarget.style.background = "#2a1f0a"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
        >
          GET CAMERA SETTINGS →
        </button>
        <button
          onClick={onClear}
          disabled={Object.keys(selections).length === 0}
          style={{ ...styles.clearBtn, opacity: Object.keys(selections).length > 0 ? 1 : 0.3, cursor: Object.keys(selections).length > 0 ? "pointer" : "not-allowed" }}
          onMouseEnter={e => { if (Object.keys(selections).length > 0) e.currentTarget.style.borderColor = "#006633"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#2a2010"; }}
        >
          CLEAR ×
        </button>
      </div>
    </div>
  );
}

function ResultsScreen({ result, selections, onBack, onReset, onSave, alreadySaved }) {
  const [revealed, setRevealed] = useState(false);
  const [naming, setNaming] = useState(false);
  const [favName, setFavName] = useState("");
  const [justSaved, setJustSaved] = useState(false);
  useState(() => { setTimeout(() => setRevealed(true), 80); }, []);

  const handleSave = () => {
    if (!favName.trim()) return;
    onSave(favName.trim());
    setNaming(false);
    setFavName("");
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  return (
    <div style={styles.body}>
      {/* Top row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
        <button onClick={onBack} style={styles.resetBtn}
          onMouseEnter={e => e.currentTarget.style.color = "#006633"}
          onMouseLeave={e => e.currentTarget.style.color = "#555555"}>
          ← BACK TO CONDITIONS
        </button>
        {!alreadySaved && !justSaved && (
          <button onClick={() => setNaming(n => !n)} style={{ ...styles.resetBtn, borderColor: naming ? "#006633" : "#d0d0d0", color: naming ? "#006633" : "#555555" }}
            onMouseEnter={e => e.currentTarget.style.color = "#006633"}
            onMouseLeave={e => e.currentTarget.style.color = naming ? "#006633" : "#555555"}>
            ★ SAVE TO FAVOURITES
          </button>
        )}
        {(alreadySaved || justSaved) && (
          <div style={{ fontSize: 10, letterSpacing: "0.15em", color: "#006633" }}>★ SAVED</div>
        )}
      </div>

      {/* Name input */}
      {naming && (
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          <input
            autoFocus
            type="text"
            placeholder="e.g. Safari sunrise, Street rainy day..."
            value={favName}
            onChange={e => setFavName(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") setNaming(false); }}
            style={{ flex: 1, padding: "10px 14px", background: "#fff", border: "1px solid #006633", fontFamily: "'Nunito', sans-serif", fontSize: 11, color: "#111111", outline: "none", letterSpacing: "0.05em" }}
          />
          <button onClick={handleSave} disabled={!favName.trim()} style={{ padding: "10px 16px", background: "#006633", border: "none", color: "#fff", fontFamily: "'Nunito', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", cursor: favName.trim() ? "pointer" : "not-allowed", opacity: favName.trim() ? 1 : 0.5 }}>
            SAVE
          </button>
          <button onClick={() => setNaming(false)} style={{ padding: "10px 14px", background: "none", border: "1px solid #d4c9a8", color: "#888888", fontFamily: "'Nunito', sans-serif", fontSize: 11, cursor: "pointer" }}>
            ×
          </button>
        </div>
      )}

      <div style={{ opacity: revealed ? 1 : 0, transform: revealed ? "translateY(0)" : "translateY(16px)", transition: "all 0.5s ease" }}>
        <div style={styles.sectionLabel}>RECOMMENDED SETTINGS</div>

        <div style={styles.conditionSummary}>
          {DROPDOWNS.map((d) => (
            <span key={d.id} style={styles.conditionTag}>{selections[d.id]}</span>
          ))}
        </div>

        <div style={styles.settingsGrid}>
          {OUTPUT_FIELDS.map((f, i) => (
            <div key={f.id} style={{ ...styles.settingCard, animation: `slideUp 0.35s ease ${i * 0.07}s forwards`, opacity: 0 }}>
              <div style={styles.settingIcon}>{f.icon}</div>
              <div style={styles.settingLabel}>{f.label.toUpperCase()}</div>
              <div style={styles.settingValue}>{result[f.id] || "—"}</div>
            </div>
          ))}
        </div>

        {result.filmSim && (
          <div style={{ ...styles.filmSimCard, animation: "slideUp 0.35s ease 0.6s forwards", opacity: 0 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 8, letterSpacing: "0.25em", color: "#888888", marginBottom: 6 }}>FILM SIMULATION</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#006633", letterSpacing: "0.05em" }}>{result.filmSim}</div>
              </div>
              <div style={{ fontSize: 9, letterSpacing: "0.1em", color: "#888888" }}>◈ MENU → SHOOTING → FILM SIMULATION</div>
            </div>
            <p style={{ margin: "12px 0 0", fontSize: 13, color: "#222222", lineHeight: 1.7, fontFamily: "'Nunito', sans-serif", fontStyle: "italic" }}>
              {FILM_SIMS[result.filmSim]}
            </p>
          </div>
        )}

        {result.reasoning && (
          <div style={styles.reasoning}>
            <div style={styles.reasoningLabel}>// REASONING</div>
            <p style={styles.reasoningText}>{result.reasoning}</p>
          </div>
        )}

        <button onClick={onReset} style={styles.resetBtn}
          onMouseEnter={e => e.currentTarget.style.color = "#006633"}
          onMouseLeave={e => e.currentTarget.style.color = "#555555"}>
          ↺ NEW READING
        </button>
      </div>
    </div>
  );
}

function FavouritesScreen({ favourites, onLoad, onDelete, onBack }) {
  return (
    <div style={styles.body}>
      <button onClick={onBack} style={{ ...styles.resetBtn, marginBottom: 28 }}
        onMouseEnter={e => e.currentTarget.style.color = "#006633"}
        onMouseLeave={e => e.currentTarget.style.color = "#555555"}>
        ← BACK
      </button>
      <div style={styles.sectionLabel}>★ FAVOURITES</div>
      {favourites.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 24px", border: "1px dashed #d4c9a8", color: "#888888", fontSize: 11, letterSpacing: "0.15em" }}>
          NO FAVOURITES SAVED YET<br />
          <span style={{ fontSize: 9, marginTop: 6, display: "block" }}>SAVE A RESULT USING THE ★ BUTTON</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {favourites.map((fav) => (
            <div key={fav.id} style={{ background: "#fff", border: "1px solid #d4c9a8", borderLeft: "3px solid #006633", padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#111111", letterSpacing: "0.05em", marginBottom: 6 }}>{fav.name}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {DROPDOWNS.map(d => (
                    <span key={d.id} style={{ fontSize: 8, padding: "2px 7px", background: "rgba(0,102,51,0.08)", border: "1px solid #d4c9a8", color: "#555555", letterSpacing: "0.08em" }}>
                      {fav.selections[d.id]}
                    </span>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                <button onClick={() => onLoad(fav)} style={{ padding: "7px 14px", background: "#006633", border: "none", color: "#fff", fontFamily: "'Nunito', sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", cursor: "pointer" }}>
                  LOAD
                </button>
                <button onClick={() => onDelete(fav.id)} style={{ padding: "7px 10px", background: "none", border: "1px solid #d4c9a8", color: "#888888", fontFamily: "'Nunito', sans-serif", fontSize: 11, cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#e04040"; e.currentTarget.style.color = "#e04040"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#d0d0d0"; e.currentTarget.style.color = "#888888"; }}>
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FujiAdvisor() {
  const [screen, setScreen] = useState("input");
  const [selections, setSelections] = useState({});
  const [result, setResult] = useState(null);
  const [favourites, setFavourites] = useState([]);
  const [currentFavId, setCurrentFavId] = useState(null);
  const [storageReady, setStorageReady] = useState(false);

  // Load favourites from persistent storage on mount
  useState(() => {
    (async () => {
      try {
        const stored = await window.storage.get("fuji-favourites");
        if (stored?.value) setFavourites(JSON.parse(stored.value));
      } catch (e) { /* no saved favs yet */ }
      setStorageReady(true);
    })();
  }, []);

  const persistFavourites = async (favs) => {
    try { await window.storage.set("fuji-favourites", JSON.stringify(favs)); } catch (e) {}
  };

  const handleSelect = (id, value) => {
    setSelections((s) => ({ ...s, [id]: value }));
    setCurrentFavId(null);
  };

  const handleSubmit = () => {
    const settings = getSettings(selections);
    setResult(settings);
    setCurrentFavId(null);
    setScreen("results");
  };

  const handleBack = () => setScreen("input");

  const handleReset = () => {
    setSelections({});
    setResult(null);
    setCurrentFavId(null);
    setScreen("input");
  };

  const handleSave = async (name) => {
    const fav = { id: Date.now(), name, selections: { ...selections }, result: { ...result } };
    const updated = [fav, ...favourites];
    setFavourites(updated);
    setCurrentFavId(fav.id);
    await persistFavourites(updated);
  };

  const handleLoadFav = (fav) => {
    setSelections(fav.selections);
    setResult(fav.result);
    setCurrentFavId(fav.id);
    setScreen("results");
  };

  const handleDeleteFav = async (id) => {
    const updated = favourites.filter(f => f.id !== id);
    setFavourites(updated);
    if (currentFavId === id) setCurrentFavId(null);
    await persistFavourites(updated);
  };

  const alreadySaved = currentFavId !== null;

  return (
    <div style={styles.page}>
      <div style={styles.grain} />
      {/* Header with favourites button */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={styles.logoRow}>
              <div style={styles.logoBox}>X-T2</div>
              <div>
                <div style={styles.logoTitle}>FUJI<span style={{ color: "#006633" }}>ADVISOR</span></div>
                <div style={styles.logoSub}>CAMERA SETTINGS GUIDE · FUJIFILM X-T2</div>
              </div>
            </div>
            <button
              onClick={() => setScreen(screen === "favourites" ? "input" : "favourites")}
              style={{ ...styles.resetBtn, position: "relative", borderColor: screen === "favourites" ? "#006633" : "#d0d0d0", color: screen === "favourites" ? "#006633" : "#555555" }}
              onMouseEnter={e => { e.currentTarget.style.color = "#006633"; e.currentTarget.style.borderColor = "#006633"; }}
              onMouseLeave={e => { e.currentTarget.style.color = screen === "favourites" ? "#006633" : "#555555"; e.currentTarget.style.borderColor = screen === "favourites" ? "#006633" : "#d0d0d0"; }}
            >
              ★ {favourites.length > 0 ? `FAVOURITES (${favourites.length})` : "FAVOURITES"}
            </button>
          </div>
        </div>
      </div>

      {screen === "input" && (
        <InputScreen selections={selections} onSelect={handleSelect} onSubmit={handleSubmit} onClear={() => { setSelections({}); setCurrentFavId(null); }} />
      )}
      {screen === "results" && result && (
        <ResultsScreen result={result} selections={selections} onBack={handleBack} onReset={handleReset} onSave={handleSave} alreadySaved={alreadySaved} />
      )}
      {screen === "favourites" && (
        <FavouritesScreen favourites={favourites} onLoad={handleLoadFav} onDelete={handleDeleteFav} onBack={() => setScreen("input")} />
      )}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,600;0,700;0,800;1,400&display=swap');
        @keyframes slideUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        select option { background:#ffffff; color:#1a1408; }
      `}</style>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f5f5f5", color: "#111111", fontFamily: "'Nunito', sans-serif", position: "relative", overflow: "hidden" },
  grain: { position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`, backgroundRepeat: "repeat", backgroundSize: "128px 128px", opacity: 0.4 },
  header: { borderBottom: "1px solid #d4c9a8", background: "linear-gradient(180deg,#ebebeb 0%,#f5f5f5 100%)", position: "relative", zIndex: 1 },
  headerInner: { maxWidth: 680, margin: "0 auto", padding: "24px 20px 20px" },
  logoRow: { display: "flex", alignItems: "center", gap: 16 },
  logoBox: { padding: "6px 12px", border: "2px solid #006633", fontSize: 13, fontWeight: 700, letterSpacing: "0.15em", color: "#006633", background: "rgba(0,102,51,0.08)" },
  logoTitle: { fontSize: 22, fontWeight: 700, letterSpacing: "0.12em", color: "#111111" },
  logoSub: { fontSize: 9, letterSpacing: "0.25em", color: "#888888", marginTop: 2 },
  body: { maxWidth: 680, margin: "0 auto", padding: "32px 20px 80px", position: "relative", zIndex: 1 },
  sectionLabel: { fontSize: 9, letterSpacing: "0.3em", color: "#111111", marginBottom: 20, borderBottom: "1px solid #d4c9a8", paddingBottom: 8 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14, marginBottom: 24 },
  dropdownWrap: { animation: "fadeIn 0.4s ease forwards", opacity: 0 },
  dropdownLabel: { display: "flex", alignItems: "center", gap: 6, fontSize: 9, letterSpacing: "0.2em", color: "#111111", marginBottom: 6 },
  selectWrap: { position: "relative" },
  select: { width: "100%", padding: "10px 32px 10px 12px", background: "#ffffff", border: "1px solid #d4c9a8", fontFamily: "'Nunito', sans-serif", fontSize: 11, outline: "none", cursor: "pointer", appearance: "none", transition: "border-color 0.2s", letterSpacing: "0.05em", color: "#111111" },
  selectArrow: { position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: "#888888", pointerEvents: "none", fontSize: 12 },
  selectedBadge: { fontSize: 9, color: "#006633", marginTop: 5, letterSpacing: "0.1em", fontWeight: 700 },
  progressRow: { display: "flex", alignItems: "center", gap: 14, marginBottom: 24 },
  progressBar: { flex: 1, height: 2, background: "#d0d0d0", borderRadius: 2, overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg,#005528,#006633)", transition: "width 0.4s ease", borderRadius: 2 },
  progressText: { fontSize: 9, letterSpacing: "0.2em", color: "#111111", whiteSpace: "nowrap" },
  submitBtn: { width: "100%", padding: "16px 24px", border: "1px solid #006633", color: "#111111", fontFamily: "'Nunito', sans-serif", fontSize: 12, fontWeight: 700, letterSpacing: "0.25em", cursor: "pointer", transition: "all 0.2s", marginBottom: 32, background: "transparent", flexShrink: 0 },
  conditionSummary: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 24 },
  conditionTag: { fontSize: 9, padding: "3px 10px", background: "rgba(0,102,51,0.1)", border: "1px solid #d4c9a8", color: "#555555", letterSpacing: "0.1em" },
  settingsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(148px, 1fr))", gap: 10, marginBottom: 24 },
  settingCard: { background: "#ffffff", border: "1px solid #d4c9a8", borderTop: "2px solid #006633", padding: "16px 14px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },
  settingIcon: { fontSize: 16, marginBottom: 8, color: "#006633" },
  settingLabel: { fontSize: 8, letterSpacing: "0.25em", color: "#888888", marginBottom: 8 },
  settingValue: { fontSize: 13, fontWeight: 700, color: "#006633", lineHeight: 1.3 },
  reasoning: { background: "#ffffff", border: "1px solid #d4c9a8", borderLeft: "3px solid #006633", padding: "16px 18px", marginBottom: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },
  reasoningLabel: { fontSize: 8, letterSpacing: "0.3em", color: "#888888", marginBottom: 10 },
  reasoningText: { margin: 0, fontSize: 13, color: "#222222", lineHeight: 1.8, fontFamily: "'Nunito', sans-serif", fontStyle: "italic" },
  resetBtn: { background: "none", border: "1px solid #d4c9a8", color: "#555555", fontFamily: "'Nunito', sans-serif", fontSize: 10, letterSpacing: "0.2em", padding: "10px 20px", cursor: "pointer", transition: "color 0.15s" },
  filmSimCard: { background: "#ffffff", border: "1px solid #d4c9a8", borderTop: "2px solid #006633", padding: "18px 18px", marginBottom: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" },
  clearBtn: { padding: "16px 20px", border: "1px solid #d4c9a8", color: "#555555", fontFamily: "'Nunito', sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", cursor: "pointer", background: "transparent", transition: "all 0.2s", whiteSpace: "nowrap" },
};
