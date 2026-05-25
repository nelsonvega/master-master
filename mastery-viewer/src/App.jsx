import { useEffect, useState, useCallback, useMemo } from "react";
import { api } from "./api.js";
import Sidebar from "./components/Sidebar.jsx";
import ProfileView from "./components/ProfileView.jsx";
import Welcome from "./components/Welcome.jsx";
import AddRootDialog from "./components/AddRootDialog.jsx";
import GenerateDialog from "./components/GenerateDialog.jsx";
import SourceEditDialog from "./components/SourceEditDialog.jsx";

export default function App() {
  const [groups, setGroups]   = useState([]);
  const [total, setTotal]     = useState(0);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [search, setSearch]   = useState("");

  // Dialog state — only one open at a time
  const [showAddRoot, setShowAddRoot]   = useState(false);
  const [generateCtx, setGenerateCtx]   = useState(null); // { mode, root, name?, prefill?, sourcesYaml? }
  const [sourceEditCtx, setSourceEditCtx] = useState(null); // { root, name, currentYaml }

  // Bump this to force ProfileView to refetch after a regenerate
  const [profileVersion, setProfileVersion] = useState(0);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.listProfiles();
      setGroups(data.groups || []);
      setTotal(data.total || 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (!selected) return;
    const stillExists = groups.some(
      (g) => g.rootPath === selected.rootPath &&
        g.profiles.some((p) => p.name === selected.name)
    );
    if (!stillExists) setSelected(null);
  }, [groups, selected]);

  const handleAddRoot = async (path, label) => {
    await api.addRoot(path, label || "");
    setShowAddRoot(false);
    await refresh();
  };
  const handleRemoveRoot = async (rootPath) => {
    if (!confirm(`Remove root\n\n${rootPath}\n\nfrom the viewer? Profile files on disk are not affected.`)) return;
    await api.removeRoot(rootPath);
    if (selected?.rootPath === rootPath) setSelected(null);
    await refresh();
  };
  const handleRenameRoot = async (rootPath, label) => {
    await api.updateRootLabel(rootPath, label);
    await refresh();
  };

  // Generation flows
  const startNewProfile = (rootPath) => {
    setGenerateCtx({ mode: "new", root: rootPath });
  };
  const startRegenerate = async (rootPath, name, profileData, sourcesYamlRaw) => {
    const m = profileData?.manifest || {};
    setGenerateCtx({
      mode: "regenerate",
      root: rootPath,
      name,
      prefill: {
        topic: m.topic || name,
        domain: m.domain || "",
        hoursPerWeek: m.hours_per_week ?? 10,
        targetDays: m.target_days ?? 90,
        dreyfus: m.dreyfus_level_start || "Novice",
        goal: m.ultimate_goal || "",
        priorKnowledge: m.prior_knowledge || "",
      },
      sourcesYaml: sourcesYamlRaw || "",
    });
  };
  const startEditSources = (rootPath, name, currentYaml) => {
    setSourceEditCtx({ root: rootPath, name, currentYaml: currentYaml || "" });
  };

  const handleGenerateDone = async () => {
    const ctx = generateCtx;
    setGenerateCtx(null);
    await refresh();
    if (ctx?.mode === "regenerate") {
      // Stay on the same profile and force ProfileView to reload
      setProfileVersion((v) => v + 1);
    }
  };
  const handleSourceSaved = () => {
    setSourceEditCtx(null);
    setProfileVersion((v) => v + 1);
  };

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        profiles: g.profiles.filter((p) =>
          [p.topic, p.domain, p.name, p.dreyfus].some((s) =>
            (s || "").toLowerCase().includes(q)
          )
        ),
      }))
      .filter((g) => g.profiles.length > 0);
  }, [groups, search]);
  const visibleCount = filteredGroups.reduce((n, g) => n + g.profiles.length, 0);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">◎</span>
          <span className="brand-name">Mastery Viewer</span>
        </div>
        <div className="header-meta">
          <span className="header-count">
            {loading
              ? "scanning…"
              : `${visibleCount}${search ? " of " + total : ""} profile${total === 1 ? "" : "s"} across ${groups.length} root${groups.length === 1 ? "" : "s"}`}
          </span>
          <button className="btn-secondary" onClick={refresh} title="Re-scan all roots">⟳ Refresh</button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          ⚠ {error}
          <button className="btn-link" onClick={() => setError("")}>dismiss</button>
        </div>
      )}

      <div className="app-body">
        <Sidebar
          groups={filteredGroups}
          loading={loading}
          search={search}
          onSearchChange={setSearch}
          onAddRoot={() => setShowAddRoot(true)}
          onRemoveRoot={handleRemoveRoot}
          onRenameRoot={handleRenameRoot}
          onNewProfile={startNewProfile}
          selected={selected}
          onSelect={setSelected}
        />

        <main className="main">
          {selected ? (
            <ProfileView
              key={`${selected.rootPath}|${selected.name}|${profileVersion}`}
              root={selected.rootPath}
              name={selected.name}
              onRegenerate={(profileData, sourcesYaml) =>
                startRegenerate(selected.rootPath, selected.name, profileData, sourcesYaml)
              }
              onEditSources={(currentYaml) =>
                startEditSources(selected.rootPath, selected.name, currentYaml)
              }
            />
          ) : (
            <Welcome
              groups={groups}
              onAddRoot={() => setShowAddRoot(true)}
              onNewProfile={(rootPath) => startNewProfile(rootPath)}
            />
          )}
        </main>
      </div>

      {showAddRoot && (
        <AddRootDialog
          existing={groups.map((g) => g.rootPath)}
          onSubmit={handleAddRoot}
          onClose={() => setShowAddRoot(false)}
        />
      )}

      {generateCtx && (
        <GenerateDialog
          mode={generateCtx.mode}
          root={generateCtx.root}
          name={generateCtx.name}
          prefill={generateCtx.prefill}
          sourcesYaml={generateCtx.sourcesYaml}
          onClose={() => setGenerateCtx(null)}
          onDone={handleGenerateDone}
        />
      )}

      {sourceEditCtx && (
        <SourceEditDialog
          root={sourceEditCtx.root}
          name={sourceEditCtx.name}
          currentYaml={sourceEditCtx.currentYaml}
          onClose={() => setSourceEditCtx(null)}
          onSaved={handleSourceSaved}
        />
      )}
    </div>
  );
}
