import { Navigate, Route, Routes } from 'react-router-dom'
import { features } from '@/features/registry'
import { EmptyState, ButtonLink } from '@/shared/ui'
import { Layout } from './Layout'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {features
          .flatMap((feature) => feature.routes)
          .map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        {features[0] && <Route index element={<Navigate to={features[0].path} replace />} />}
        <Route
          path="*"
          element={
            <EmptyState icon="search" title="Page not found" action={<ButtonLink to="/" variant="primary">Go home</ButtonLink>}>
              There is nothing at this address.
            </EmptyState>
          }
        />
      </Route>
    </Routes>
  )
}
