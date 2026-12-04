import { NotFoundView } from '@/components/site/NotFoundView'

/** A community that no longer exists (`notFound()` in this segment's page). */
export default function NotFound() {
  return <NotFoundView kind="community" variant="content" />
}
