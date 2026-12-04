import { NotFoundView } from '@/components/site/NotFoundView'

/** An event that no longer exists (`notFound()` in this segment's page). */
export default function NotFound() {
  return <NotFoundView kind="event" variant="content" />
}
