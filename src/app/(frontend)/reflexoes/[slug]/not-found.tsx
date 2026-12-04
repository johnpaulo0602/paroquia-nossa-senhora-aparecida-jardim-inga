import { NotFoundView } from '@/components/site/NotFoundView'

/** A reflection that no longer exists (`notFound()` in this segment's page). */
export default function NotFound() {
  return <NotFoundView kind="reflection" variant="content" />
}
