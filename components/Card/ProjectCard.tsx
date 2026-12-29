import React from 'react';
import LinkifiedText from './LinkifiedText';

export type TodoItem = {
  id: string;
  text: string;
  completed: boolean;
};

export type Project = {
  id: string;
  name: string;
  desc?: string;
  tags?: string[];
  todos: TodoItem[];
  status: number;
  sortOrder: number;
  date: string;
  projectType: 'software' | 'business';
  isFun?: boolean;
  isImportant?: boolean;
};

export default function ProjectCard({ project, onEdit, onDelete, onOpen, dragging }: { project: Project; onEdit: (id: string) => void; onDelete: (id: string) => void; onOpen: (id: string) => void; dragging?: boolean; }) {
  const todos = Array.isArray(project.todos) ? project.todos : [];

  function handleOpen() {
    onOpen(project.id);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen();
    }
  }

  return (
    <article
      className={`card${project.isImportant ? ' important' : ''}${dragging ? ' dragging' : ''}`}
      draggable={true}
      data-id={project.id}
      role="button"
      tabIndex={0}
      onClick={handleOpen}
      onKeyDown={handleKeyDown}
    >
      <div className="card-top">
        <div>
          <div className="card-title">{project.name}</div>
          <div className="card-type-row">
            <span className={`project-type-badge ${project.projectType}`}>{project.projectType === 'software' ? 'Software' : 'Business'}</span>
            {project.isImportant && <span className="important-badge">Important</span>}
            {project.isFun && <span className="fun-badge">Fun</span>}
          </div>
        </div>
        <button className="card-menu-btn" onClick={(event) => { event.stopPropagation(); onEdit(project.id); }} title="Edit">✎</button>
      </div>
      {project.desc ? <div className="card-desc"><LinkifiedText text={project.desc} /></div> : null}
      {project.tags && project.tags.length ? (
        <div className="card-tags">{project.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
      ) : null}
      {todos.length ? (
        <>
          <div className="card-todo-summary">
            {todos.filter((todo) => todo.completed).length}/{todos.length} todos done
          </div>
          <div className="card-todo-progress" aria-hidden="true">
            <i style={{ width: `${Math.round((todos.filter((todo) => todo.completed).length / todos.length) * 100)}%` }} />
          </div>
        </>
      ) : null}
      <div className="card-footer">
        <span className="card-date">{new Date(project.date).toLocaleDateString()}</span>
        <div className="card-actions">
          <button className="action-btn" onClick={(event) => { event.stopPropagation(); onEdit(project.id); }} title="Edit">✎</button>
          <button className="action-btn danger" onClick={(event) => { event.stopPropagation(); onDelete(project.id); }} title="Delete">✕</button>
        </div>
      </div>
    </article>
  );
}
