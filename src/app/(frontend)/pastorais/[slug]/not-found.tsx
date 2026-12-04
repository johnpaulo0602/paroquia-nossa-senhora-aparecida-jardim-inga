import { NotFoundView } from '@/components/site/NotFoundView'

/** A pastoral that no longer exists (`notFound()` in this segment's page). */
export default function NotFound() {
  return <NotFoundView kind="pastoral" variant="content" />
}
