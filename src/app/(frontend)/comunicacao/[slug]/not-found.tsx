import { NotFoundView } from '@/components/site/NotFoundView'

/** A news item that no longer exists (`notFound()` in this segment's page). */
export default function NotFound() {
  return <NotFoundView kind="post" variant="content" />
}
