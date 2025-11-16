import { AppProviders } from '@/app/providers/AppProviders'
import { ProjectWorkspace } from '@/features/workspace/ProjectWorkspace'

export function App() {
  return (
    <AppProviders>
      <ProjectWorkspace />
    </AppProviders>
  )
}

