"use client";

import React, { useEffect, useState } from 'react';
import type { Project } from '../Card/ProjectCard';
import LinkifiedText from '../Card/LinkifiedText';
import type { BoardColumn } from '../../lib/projectColumns';

type Props = {
  columns: BoardColumn[];
  projects: Project[];
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

function initials(name: string): string {
  const parts = name.trim().split(/[\s-_]+/).filter(Boolean);
  if (!parts.length) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function todoStats(project: Project) {
  const todos = Array.isArray(project.todos) ? project.todos : [];
  const done = todos.filter((todo) => todo.completed).length;
  const pct = todos.length ? Math.round((done / todos.length) * 100) : 0;
  return { total: todos.length, done, pct };
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

export default function TableView({ columns, projects, onOpen, onEdit, onDelete }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedId && !projects.some((project) => project.id === selectedId)) setSelectedId(null);
  }, [projects, selectedId]);

  const selected = selectedId ? projects.find((project) => project.id === selectedId) ?? null : null;
  const selectedStatus = selected ? columns[selected.status] : null;
  const selectedStats = selected ? todoStats(selected) : null;

  return (
    <section className="power-table" aria-label="Projects table">
      <div className="power-table-main">
        <div className="power-table-toolbar">
          <span className="pt-chip on">All <span>{projects.length}</span></span>
          <span className="pt-chip important">⚑ Important</span>
          <span className="pt-chip">Fun</span>
          <span className="pt-sep" />
          <span className="pt-chip">Group: Status</span>
          <span className="pt-chip">Sort: Updated</span>
          <span className="pt-count">{projects.length} projects · {projects.reduce((sum, project) => sum + (project.todos?.length ?? 0), 0)} todos</span>
        </div>

        <div className="pt-scroll">
          <table className="pt-table">
            <thead>
              <tr>
                <th className="pt-col-check" aria-label="Selected" />
                <th>Project</th>
                <th>Status</th>
                <th>Stack</th>
                <th>Todos</th>
                <th className="pt-col-date">Created</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="pt-empty">No projects in this board yet.</td>
                </tr>
              ) : null}
              {projects.map((project) => {
                const column = columns[project.status];
                const stats = todoStats(project);
                const isSelected = project.id === selectedId;
                return (
                  <tr
                    key={project.id}
                    className={`${isSelected ? 'sel' : ''}${project.isImportant ? ' important' : ''}`}
                    tabIndex={0}
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(project.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedId(project.id);
                      }
                    }}
                  >
                    <td className="pt-col-check"><span className={`pt-check${isSelected ? ' on' : ''}`} aria-hidden="true" /></td>
                    <td>
                      <div className="pt-project">
                        <span className="pt-icon" style={{ color: column?.color, borderColor: column?.color }}>{initials(project.name)}</span>
                        <span className="pt-project-copy">
                          <span className="pt-name">
                            {project.name}
                            {project.isImportant ? <span className="pt-badge important">Important</span> : null}
                            {project.isFun ? <span className="pt-badge fun">Fun</span> : null}
                          </span>
                          <span className="pt-desc">{project.desc ? <LinkifiedText text={project.desc} /> : 'No description yet'}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="pt-status" style={{ color: column?.color, borderColor: column?.color }}>
                        <span className="pt-status-dot" style={{ background: column?.color }} />
                        {column?.label ?? 'Unknown'}
                      </span>
                    </td>
                    <td>
                      <span className="pt-tags">
                        {(project.tags ?? []).slice(0, 3).map((tag) => <span className="pt-tag" key={tag}>{tag}</span>)}
                        {(project.tags?.length ?? 0) > 3 ? <span className="pt-tag">+{(project.tags?.length ?? 0) - 3}</span> : null}
                      </span>
                    </td>
                    <td>
                      <span className="pt-todos">
                        <span className="pt-todo-bar"><i style={{ width: `${stats.pct}%`, background: column?.color }} /></span>
                        <span className="pt-todo-count">{stats.done}/{stats.total}</span>
                      </span>
                    </td>
                    <td className="pt-col-date">{formatDate(project.date)}</td>
                    <td className="pt-col-actions">
                      <button
                        type="button"
                        className="pt-dots"
                        aria-label={`Open details for ${project.name}`}
                        onClick={(event) => { event.stopPropagation(); setSelectedId(project.id); }}
                      >⋯</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="pt-statusbar">
          <span><b>{projects.length}</b> rows</span>
          <span>·</span>
          <span><b>{selected ? 1 : 0}</b> selected</span>
          <span className="pt-statusbar-right"><span className="pt-live-dot" />Local board</span>
        </div>
      </div>

      <aside className={`pt-drawer${selected ? ' open' : ''}`} aria-label="Project details" aria-live="polite">
        {selected ? (
          <>
            <div className="pt-drawer-head">
              <span className="pt-drawer-label">Project details</span>
              <button type="button" className="pt-drawer-close" aria-label="Close details" onClick={() => setSelectedId(null)}>✕</button>
            </div>
            <div className="pt-drawer-body">
              <div>
                <div className="pt-drawer-title">
                  {selected.name}
                  {selected.isImportant ? <span className="pt-badge important">Important</span> : null}
                </div>
                <div className="pt-drawer-sub">
                  {selected.projectType === 'software' ? 'SOFTWARE' : 'BUSINESS'} · CREATED {new Date(selected.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
                </div>
              </div>

              <div className="pt-drawer-status">
                <span className="pt-status" style={{ color: selectedStatus?.color, borderColor: selectedStatus?.color }}>
                  <span className="pt-status-dot" style={{ background: selectedStatus?.color }} />
                  {selectedStatus?.label ?? 'Unknown'}
                </span>
              </div>

              <div className="pt-drawer-section">
                <div className="pt-drawer-section-label">Description</div>
                <div className="pt-drawer-desc">{selected.desc ? <LinkifiedText text={selected.desc} /> : 'No description added yet.'}</div>
              </div>

              <div className="pt-drawer-section">
                <div className="pt-drawer-section-label">Stack <b>{selected.tags?.length ?? 0} tags</b></div>
                <div className="pt-tags">
                  {(selected.tags ?? []).map((tag) => <span className="pt-tag" key={tag}>{tag}</span>)}
                  {!(selected.tags ?? []).length ? <span className="pt-drawer-muted">No tags yet</span> : null}
                </div>
              </div>

              <div className="pt-drawer-section">
                <div className="pt-drawer-section-label">Todos <b>{selectedStats?.done} / {selectedStats?.total} done</b></div>
                <div className="pt-todo-bar large"><i style={{ width: `${selectedStats?.pct ?? 0}%`, background: selectedStatus?.color }} /></div>
                {selected.todos?.length ? selected.todos.map((todo) => (
                  <div className={`pt-check-row${todo.completed ? ' done' : ''}`} key={todo.id}>
                    <span className="pt-check-box" aria-hidden="true">{todo.completed ? '✓' : ''}</span>
                    {todo.text}
                  </div>
                )) : <div className="pt-drawer-muted">No todo items yet.</div>}
              </div>
            </div>
            <div className="pt-drawer-foot">
              <button type="button" className="btn-secondary" onClick={() => onOpen(selected.id)}>Open board</button>
              <button type="button" className="btn-primary" onClick={() => onEdit(selected.id)}>Edit project</button>
              <button type="button" className="pt-delete" aria-label={`Delete ${selected.name}`} onClick={() => onDelete(selected.id)}>Delete</button>
            </div>
          </>
        ) : (
          <div className="pt-drawer-empty">
            <div className="pt-drawer-empty-mark">⋯</div>
            <div>Select a row to inspect a project.</div>
            <div className="pt-drawer-muted">Details, todos and quick actions appear here.</div>
          </div>
        )}
      </aside>
    </section>
  );
}
