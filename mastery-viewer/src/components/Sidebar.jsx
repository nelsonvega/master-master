import { useState } from "react";

export default function Sidebar({
  groups,
  loading,
  search,
  onSearchChange,
  onAddRoot,
  onRemoveRoot,
  onRenameRoot,
  onNewProfile,
  selected,
  onSelect,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-controls">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search profiles…"
            spellCheck={false}
          />
          {search && (
            <button className="search-clear" onClick={() => onSearchChange("")} title="Clear">×</button>
          )}
        </div>
        <button className="btn-add-root" onClick={onAddRoot} title="Add a root folder">
          + Add root
        </button>
      </div>

      {groups.length === 0 && !loading && (
        <div className="empty-state">
          <p>No roots configured yet.</p>
          <p>Add a folder that contains <code>mastery-&lt;topic&gt;</code> sub-folders.</p>
        </div>
      )}

      <div className="sidebar-roots">
        {groups.map((g) => (
          <RootGroup
            key={g.rootPath}
            group={g}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemoveRoot}
            onRename={onRenameRoot}
            onNewProfile={onNewProfile}
          />
        ))}
      </div>
    </aside>
  );
}

function RootGroup({ group, selected, onSelect, onRemove, onRename, onNewProfile }) {
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(group.rootLabel || "");

  const displayName = group.rootLabel || pathTail(group.rootPath);
  const isMissing = !group.exists;

  const submitRename = () => {
    onRename(group.rootPath, draft.trim());
    setEditing(false);
  };

  return (
    <section className={`root-group ${isMissing ? "root-missing" : ""}`}>
      <header className="root-header">
        <button
          className="root-disclosure"
          onClick={() => setOpen((v) => !v)}
          title={open ? "Collapse" : "Expand"}
        >
          {open ? "▾" : "▸"}
        </button>
        <span className="root-icon" title={group.rootPath}>{isMissing ? "⚠" : "📁"}</span>
        {editing ? (
          <input
            className="root-rename-input"
            value={draft}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onBlur={submitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitRename();
              if (e.key === "Escape") { setEditing(false); setDraft(group.rootLabel || ""); }
            }}
            placeholder={pathTail(group.rootPath)}
          />
        ) : (
          <button
            className="root-name"
            onDoubleClick={() => { setDraft(group.rootLabel || ""); setEditing(true); }}
            title="Double-click to rename"
          >
            {displayName}
          </button>
        )}
        <span className="root-count">{group.profiles.length}</span>
        <button
          className="root-new"
          onClick={() => onNewProfile?.(group.rootPath)}
          title="Generate a new profile in this root"
        >
          +
        </button>
        <button
          className="root-remove"
          onClick={() => onRemove(group.rootPath)}
          title="Remove this root from the viewer"
        >
          ×
        </button>
      </header>
      <div className="root-path" title={group.rootPath}>{group.rootPath}</div>
      {isMissing && (
        <div className="root-missing-note">⚠ Path not found on disk{group.error ? `: ${group.error}` : ""}</div>
      )}
      {open && (
        <div className="root-profiles">
          {group.profiles.length === 0 ? (
            <div className="root-empty">No mastery profiles in this root.</div>
          ) : (
            group.profiles.map((p) => (
              <ProfileCard
                key={p.name}
                profile={p}
                active={selected?.rootPath === p.rootPath && selected?.name === p.name}
                onClick={() => onSelect({ rootPath: p.rootPath, name: p.name })}
              />
            ))
          )}
        </div>
      )}
    </section>
  );
}

function ProfileCard({ profile, active, onClick }) {
  const score = Number(profile.overallScore || 0);
  return (
    <button
      className={`profile-card ${active ? "active" : ""}`}
      onClick={onClick}
      title={profile.path}
    >
      <div className="profile-card-row1">
        <span className="profile-card-topic">{profile.topic}</span>
        {score > 0 && (
          <span className="profile-card-score" title="Overall mastery score">
            {score.toFixed(2)}
          </span>
        )}
      </div>
      <div className="profile-card-row2">
        {profile.domain && <span className="chip chip-domain">{profile.domain}</span>}
        {profile.dreyfus && <span className="chip chip-dreyfus">{profile.dreyfus}</span>}
        {profile.kcCount > 0 && (
          <span className="chip chip-kcs">{profile.kcCount} KC{profile.kcCount === 1 ? "" : "s"}</span>
        )}
      </div>
      {(profile.sprintStart || profile.sprintEnd) && (
        <div className="profile-card-dates">
          {profile.sprintStart} → {profile.sprintEnd}
        </div>
      )}
    </button>
  );
}

function pathTail(p) {
  if (!p) return "";
  const parts = p.replace(/[\/\\]+$/, "").split(/[\/\\]/);
  return parts[parts.length - 1] || p;
}
