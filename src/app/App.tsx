import { ProjectEditor } from './ProjectEditor';
import { ProjectSidebar } from './ProjectSidebar';
import { useProjectStore } from '../state/projectStore';
import './App.css';

export function App() {
  const projects = useProjectStore((state) => state.projects);
  const selectedProjectId = useProjectStore((state) => state.selectedProjectId);

  return (
    <div className="app">
      <ProjectSidebar />
      <main className="app__content">
        {projects.length === 0 || !selectedProjectId ? (
          <div className="app__empty">
            <h1>Schneefang-Bemessung</h1>
            <p>
              Lege ein erstes Projekt an, um Eingaben vorzunehmen und die Berechnungen live zu sehen.
            </p>
          </div>
        ) : (
          <ProjectEditor projectId={selectedProjectId} />
        )}
      </main>
    </div>
  );
}

