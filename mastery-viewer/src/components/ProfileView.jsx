import { useEffect, useState } from "react";
import { api } from "../api.js";
import MasteryInfographic from "./MasteryInfographic.jsx";
import FileBrowser from "./FileBrowser.jsx";

export default function ProfileView({ root, name, onRegenerate, onEditSources }) {
  const [data, setData] = useState(null);
  const [sourcesRaw, setSourcesRaw] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("infographic"); // "infographic" | "files"

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    setMode("infographic");
    (async () => {
      try {
        const d = await api.getProfile(root, name);
        if (!alive) return;
        setData(d);
        // Best-effort fetch of the raw sources manifest text — used when
        // pre-filling the edit dialog. A 404 is fine (just leave it empty).
        try {
          const f = await api.getFile(root, name, "09-resources/sources-manifest.yaml");
          if (alive) setSourcesRaw(f?.content || "");
        } catch { /* file may not exist yet */ }
      } catch (e) {
        if (alive) setError(e.message);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [root, name]);

  if (loading) return <div className="loading">Loading profile…</div>;
  if (error)   return <div className="error-banner">⚠ {error}</div>;
  if (!data)   return null;

  const { profile, manifest, sources, tree } = data;

  return (
    <div className="profile-view">
      <div className="view-mode-bar">
        <button
          className={`view-mode-btn ${mode === "infographic" ? "active" : ""}`}
          onClick={() => setMode("infographic")}
        >
          ◎ Infographic
        </button>
        <button
          className={`view-mode-btn ${mode === "files" ? "active" : ""}`}
          onClick={() => setMode("files")}
        >
          📂 Files
        </button>
      </div>

      {mode === "infographic" ? (
        <MasteryInfographic
          root={root}
          name={name}
          profile={profile}
          manifest={manifest}
          sources={sources}
          onOpenFiles={() => setMode("files")}
          onRegenerate={() => onRegenerate?.(data, sourcesRaw)}
          onEditSources={() => onEditSources?.(sourcesRaw)}
        />
      ) : (
        <FileBrowser root={root} name={name} tree={tree} />
      )}
    </div>
  );
}
