import { Project } from '../domain/types';
import { validateProject } from '../domain/validation';

/**
 * Exportiert alle Projekte als JSON-Datei
 */
export function exportProjectsToFile(projects: Project[]): void {
  try {
    const dataStr = JSON.stringify(projects, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `schneefang-projekte-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Fehler beim Exportieren der Projekte:', error);
    alert('Fehler beim Exportieren der Projekte. Bitte versuchen Sie es erneut.');
  }
}

/**
 * Liest Projekte aus einer JSON-Datei
 */
export function importProjectsFromFile(): Promise<Project[]> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) {
        reject(new Error('Keine Datei ausgewählt'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);

          if (!Array.isArray(data)) {
            reject(new Error('Die Datei enthält keine gültige Projektliste (Array erwartet)'));
            return;
          }

          // Validiere alle Projekte
          const validProjects: Project[] = [];
          const errors: string[] = [];

          for (let i = 0; i < data.length; i++) {
            try {
              const project = data[i] as Project;
              const validationResult = validateProject(project);
              if (validationResult.length === 0) {
                validProjects.push(project);
              } else {
                errors.push(`Projekt ${i + 1} (${project.location.projectName}): ${validationResult.join(', ')}`);
              }
            } catch (error) {
              errors.push(`Projekt ${i + 1}: Ungültiges Format - ${error instanceof Error ? error.message : String(error)}`);
            }
          }

          if (validProjects.length === 0) {
            reject(new Error('Keine gültigen Projekte in der Datei gefunden.\n\nFehler:\n' + errors.join('\n')));
            return;
          }

          if (errors.length > 0) {
            const warning = `Warnung: ${errors.length} Projekt(e) konnten nicht importiert werden:\n\n${errors.join('\n')}\n\n${validProjects.length} Projekt(e) wurden erfolgreich importiert.`;
            console.warn(warning);
            alert(warning);
          }

          resolve(validProjects);
        } catch (error) {
          reject(new Error(`Fehler beim Lesen der Datei: ${error instanceof Error ? error.message : String(error)}`));
        }
      };

      reader.onerror = () => {
        reject(new Error('Fehler beim Lesen der Datei'));
      };

      reader.readAsText(file);
    };

    input.oncancel = () => {
      reject(new Error('Import abgebrochen'));
    };

    input.click();
  });
}

