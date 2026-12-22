"use client";

import React, { useMemo } from 'react';
import type { Project } from '../Card/ProjectCard';
import type { BoardColumn } from '../../lib/projectColumns';

type Props = {
  columns: BoardColumn[];
  projects: Project[];
  title: string;
};

const DAY = 24 * 60 * 60 * 1000;

function todoProgress(project: Project): number {
  const todos = Array.isArray(project.todos) ? project.todos : [];
  if (!todos.length) return 0;
  return Math.round((todos.filter((todo) => todo.completed).length / todos.length) * 100);
}

function progressFor(project: Project, columnCount: number): number {
  const todos = Array.isArray(project.todos) ? project.todos : [];
  if (todos.length) return todoProgress(project);
  if (columnCount <= 1) return 0;
  return Math.round((project.status / (columnCount - 1)) * 100);
}

function parseDate(value: string): number | null {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
}

function formatMonth(time: number): string {
  return new Date(time).toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
}

function formatYear(time: number): string {
  return String(new Date(time).getFullYear());
}

export default function RoadmapView({ columns, projects, title }: Props) {
  const now = Date.now();

  const range = useMemo(() => {
    const dates = projects
      .map((project) => parseDate(project.date))
      .filter((value): value is number => value !== null);
    const min = dates.length ? Math.min(...dates) : now - 90 * DAY;
    const max = Math.max(now, ...(dates.length ? dates : [now]));
    const start = min - 14 * DAY;
    const end = max + 45 * DAY;
    return { start, end: Math.max(end, start + 30 * DAY) };
  }, [projects, now]);

  const span = range.end - range.start;
  const todayPct = Math.min(100, Math.max(0, ((now - range.start) / span) * 100));

  // One label per calendar month across the range, so labels stay unique
  // even when the range is shorter than the number of segments.
  const segments = Array.from({ length: 5 }, (_, index) => {
    const marker = new Date(range.start);
    marker.setDate(1);
    marker.setMonth(marker.getMonth() + index);
    const time = marker.getTime();
    const current = new Date(now);
    const isNow = time <= now && new Date(marker.getFullYear(), marker.getMonth() + 1, 1).getTime() > now;
    return { index, label: formatMonth(time), year: formatYear(time), isNow: isNow || current.getMonth() === marker.getMonth() && current.getFullYear() === marker.getFullYear() };
  });

  const totals = columns.map((_, index) => projects.filter((project) => project.status === index).length);
  const active = projects.filter((project) => project.status < columns.length - 1).length;

  return (
    <section className="roadmap-view" aria-label={`${title} roadmap`}>
      <div className="roadmap-title-row">
        <div>
          <h2 className="roadmap-title">Roadmap</h2>
          <div className="roadmap-subtitle">
            {new Date(range.start).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} →{' '}
            {new Date(range.end).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} · {projects.length} projects
          </div>
        </div>
        <div className="roadmap-today">◉ Today</div>
      </div>

      <div className="roadmap-frame">
        <div className="roadmap-axis">
          <div className="roadmap-axis-label">Timeline</div>
          <div className="roadmap-months">
            {segments.map((segment) => (
              <div className={`roadmap-month${segment.isNow ? ' now' : ''}`} key={segment.index}>
                {segment.label}
                <small>{segment.year}{segment.isNow ? ' · NOW' : ''}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="roadmap-lanes">
          {columns.map((column, columnIndex) => {
            const laneProjects = projects
              .filter((project) => project.status === columnIndex)
              .sort((a, b) => a.sortOrder - b.sortOrder);

            return (
              <div className="roadmap-lane" key={columnIndex}>
                <div className="roadmap-lane-label">
                  <div className="roadmap-lane-name">
                    <span className="roadmap-dot" style={{ background: column.color }} />
                    {column.label}
                  </div>
                  <div className="roadmap-lane-count">{laneProjects.length} project{laneProjects.length === 1 ? '' : 's'}</div>
                </div>
                <div className="roadmap-track" style={{ minHeight: Math.max(64, laneProjects.length * 34 + 16) }}>
                  <div className="roadmap-today-line" style={{ left: `${todayPct}%` }} aria-hidden="true" />
                  {laneProjects.map((project, index) => {
                    const start = parseDate(project.date) ?? now - 30 * DAY;
                    const left = Math.min(94, Math.max(0, ((start - range.start) / span) * 100));
                    const naturalWidth = ((now - start) / span) * 100;
                    const width = Math.min(100 - left, Math.max(11, naturalWidth));
                    const progress = progressFor(project, columns.length);
                    return (
                      <button
                        type="button"
                        key={project.id}
                        className={`roadmap-bar${project.isImportant ? ' important' : ''}`}
                        style={{ left: `${left}%`, width: `${width}%`, top: 10 + index * 34, ['--bar-color' as string]: column.color }}
                        aria-label={`${project.name}, ${column.label}, ${progress}% complete`}
                      >
                        <span className="roadmap-bar-edge" aria-hidden="true" />
                        <span className="roadmap-bar-fill" style={{ width: `${progress}%` }} aria-hidden="true" />
                        <span className="roadmap-bar-name">{project.name}</span>
                        <span className="roadmap-bar-pct">{progress}%</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="roadmap-summary">
        {columns.map((column, index) => (
          <div className="roadmap-sum" key={index}>
            <span className="roadmap-dot" style={{ background: column.color }} />
            <b>{totals[index]}</b>
            <span>{column.label}</span>
          </div>
        ))}
        <div className="roadmap-legend">
          <span><i />Active {active}</span>
          <span><i />Total {projects.length}</span>
        </div>
      </div>
    </section>
  );
}
