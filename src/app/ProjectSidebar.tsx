import { useProjectStore } from '../state/projectStore';

export function ProjectSidebar() {
  const projects = useProjectStore((state) => state.projects);
  const selectedProjectId = useProjectStore((state) => state.selectedProjectId);
  const selectProject = useProjectStore((state) => state.selectProject);
  const createProject = useProjectStore((state) => state.createProject);
  const deleteProject = useProjectStore((state) => state.deleteProject);

  const handleCreateProject = () => {
    const name = window.prompt('Projektname eingeben:', 'Neues Projekt');
    createProject(name ?? 'Neues Projekt');
  };

  const handleDeleteProject = (projectId: string, name: string) => {
    const confirmed = window.confirm(
      `Projekt "${name}" wirklich löschen? Gespeicherte Daten gehen verloren.`,
    );
    if (confirmed) {
      deleteProject(projectId);
    }
  };

  return (
    <aside className="sidebar">
      <header className="sidebar__header">
        <div>
          <h1>Schneefang</h1>
          <p className="sidebar__subtitle">Bemessung nach DIN EN 1991-1-3/NA (DE)</p>
        </div>
        <button className="button button--primary" onClick={handleCreateProject}>
          + Projekt
        </button>
      </header>

      <ul className="sidebar__list">
        {projects.map((project) => {
          const isActive = project.id === selectedProjectId;
          return (
            <li key={project.id} className={isActive ? 'sidebar__item sidebar__item--active' : 'sidebar__item'}>
              <button
                className="sidebar__item-button"
                onClick={() => selectProject(project.id)}
              >
                <span className="sidebar__item-name">{project.location.projectName}</span>
                <span className="sidebar__item-meta">
                  {project.surfaces.length} Dachfläche
                  {project.surfaces.length !== 1 ? 'n' : ''} ·{' '}
                  {formatDate(project.updatedAt)}
                </span>
              </button>
              <button
                className="sidebar__delete"
                onClick={() =>
                  handleDeleteProject(project.id, project.location.projectName)
                }
                aria-label="Projekt löschen"
              >
                ✕
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('de-DE', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

