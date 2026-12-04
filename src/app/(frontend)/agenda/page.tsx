import type { Metadata } from 'next'
import Link from 'next/link'
import { permanentRedirect } from 'next/navigation'

import { AgendaEmpty } from '@/components/events/AgendaEmpty'
import { AgendaEnhancer } from '@/components/events/AgendaEnhancer'
import { ActiveFilters, AgendaFilters, AgendaMobileBar, FilterSheetForm } from '@/components/events/AgendaFilters'
import { DayGroup, dayAnchor } from '@/components/events/DayGroup'
import { EventRow } from '@/components/events/EventRow'
import { FilterSheet } from '@/components/events/FilterSheet'
import { MiniCalendar } from '@/components/events/MiniCalendar'
import { MonthGrid } from '@/components/events/MonthGrid'
import { WeekStrip } from '@/components/events/WeekStrip'
import { Icon } from '@/components/site/Icon'
import { Tooltip } from '@/components/ui/Tooltip'
import { RichText } from '@/components/site/RichText'
import {
  activeFilterCount,
  addDays,
  agendaHref,
  currentMonthKey,
  dayHeading,
  monthName,
  monthTitle,
  parseAgendaQuery,
  relativeDay,
  shiftMonthKey,
  weekOf,
} from '@/lib/agenda'
import { AGENDA_PAGE_SIZE, loadAgenda, type AgendaData } from '@/lib/agenda-data'
import { getCMS } from '@/lib/payload'

import styles from '@/components/events/agenda.module.css'
import { occurrenceKey } from '@/lib/event-occurrences'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  alternates: { canonical: '/agenda' },
  title: 'Agenda paroquial',
  description:
    'Festas, encontros, formações e celebrações especiais da matriz e das capelas da Paróquia Nossa Senhora Aparecida.',
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

const events = (total: number) => (total === 0 ? 'Nenhum evento' : total === 1 ? '1 evento' : `${total} eventos`)

function countText(count: AgendaData['count']) {
  if (count.scope === 'past') return count.total === 1 ? '1 evento anterior' : `${events(count.total)} anteriores`
  if (count.scope === 'month') return `${events(count.total)} em ${monthName(count.month)}`
  return count.total === 1 ? '1 evento programado' : `${events(count.total)} programados`
}

export default async function AgendaPage({ searchParams }: { searchParams: SearchParams }) {
  const now = new Date()
  const { state, redirect } = parseAgendaQuery(await searchParams, now)
  // Links to the old page (?periodo=, ?visualizacao=) keep working at their new address.
  if (redirect) permanentRedirect(redirect)

  const payload = await getCMS()
  const data = await loadAgenda(payload, state, now)
  const calendar = state.view === 'calendario'
  const thisMonth = currentMonthKey(now)

  /** Selecting a day: the list scrolls to it (#dia-…), the calendar stays in place. */
  const dayHref = (key: string) =>
    agendaHref(
      state,
      {
        day: key,
        page: 1,
        past: false,
        month: state.month && !key.startsWith(state.month) ? key.slice(0, 7) : state.month,
      },
      calendar ? undefined : dayAnchor(key),
    )
  const monthHref = (amount: number) =>
    agendaHref(state, { month: shiftMonthKey(data.displayMonth, amount), day: null, page: 1, past: false })
  const todayHref = agendaHref(state, { month: null, day: null, page: 1, past: false })
  const feedQuery = new URLSearchParams({
    ...(state.community ? { comunidade: state.community } : {}),
    ...(state.category ? { tipo: state.category } : {}),
  }).toString()
  const feedHref = `/agenda/ics${feedQuery ? `?${feedQuery}` : ''}`
  const resultTotal = calendar ? data.monthEvents.length : data.shown + data.remaining
  const resultLabel = resultTotal > 0 ? `Ver ${events(resultTotal).toLowerCase()}` : 'Ver resultados'
  const monthOptions = Array.from({ length: 13 }, (_, index) => shiftMonthKey(thisMonth, index - 2))
  const listTitle = state.past ? 'Eventos anteriores' : state.month ? `Eventos de ${monthName(state.month)}` : 'A partir de hoje'
  const showTodayNotice =
    !calendar && !state.past && !state.month && !data.empty && !data.todayHasEvents
  const empty = (
    <AgendaEmpty
      community={data.selectedCommunity}
      month={calendar ? data.displayMonth : state.past ? null : state.month}
      nextEvent={data.nextEvent}
      state={state}
    />
  )

  return (
    <div className="page">
      <AgendaEnhancer />
      <header className={`page-header container ${styles.pageHeader}`}>
        <span className="eyebrow">Encontros e participação</span>
        <h1>Agenda paroquial</h1>
        <p>
          Festas, encontros, formações e celebrações especiais da matriz e das capelas. As missas de todos os
          dias estão em <Link href="/horarios">Missas e horários</Link>.
        </p>
      </header>

      {data.notices.length > 0 && (
        <div className={`container ${styles.notices}`}>
          {data.notices.map((notice) => (
            <aside className="notice" key={notice.id}>
              {notice.title && <p className={styles.noticeTitle}>{notice.title}</p>}
              {notice.body && <RichText content={notice.body} />}
            </aside>
          ))}
        </div>
      )}

      <AgendaMobileBar
        filterCount={activeFilterCount(state)}
        month={data.displayMonth}
        monthOptions={monthOptions}
        state={state}
      >
        {!calendar && (
          <WeekStrip
            dayHref={dayHref}
            days={weekOf(data.anchor)}
            eventDays={data.eventDayKeys}
            nextHref={dayHref(addDays(data.anchor, 7))}
            previousHref={dayHref(addDays(data.anchor, -7))}
            selected={state.day ?? data.anchor}
            today={data.today}
          />
        )}
      </AgendaMobileBar>

      <div className="container">
        <ActiveFilters communityName={data.selectedCommunity?.name ?? null} state={state} />
        <AgendaFilters communities={data.communities} state={state} />

        {calendar ? (
          <div className={styles.calendarLayout}>
            <section aria-labelledby="agenda-mes-titulo" className={styles.calendarMain}>
              <div className={styles.monthHeader}>
                <div>
                  <h2 className={styles.calendarTitle} id="agenda-mes-titulo">
                    {monthTitle(data.displayMonth)}
                  </h2>
                  <p aria-live="polite" className={styles.resultCount}>
                    {countText(data.count)}
                  </p>
                </div>
                <div className={styles.monthNav}>
                  <Link className={styles.todayButton} href={todayHref} scroll={false}>
                    Hoje
                  </Link>
                  <Tooltip label="Mês anterior">
                    <Link aria-label="Mês anterior" className={styles.iconButton} href={monthHref(-1)} scroll={false}>
                      <Icon name="chevron-left" />
                    </Link>
                  </Tooltip>
                  <Tooltip label="Próximo mês">
                    <Link aria-label="Próximo mês" className={styles.iconButton} href={monthHref(1)} scroll={false}>
                      <Icon name="chevron-right" />
                    </Link>
                  </Tooltip>
                </div>
              </div>
              <MonthGrid
                dayHref={dayHref}
                events={data.monthEvents}
                grid={data.grid}
                month={data.displayMonth}
                selected={data.selectedDay}
                today={data.today}
              />
            </section>

            <aside aria-labelledby="agenda-dia-titulo" className={styles.dayPanel}>
              <span className="eyebrow">Dia selecionado</span>
              {data.selectedDay && (
                <h2 className={styles.dayPanelTitle} id="agenda-dia-titulo">
                  <span>{dayHeading(data.selectedDay)}</span>
                  {relativeDay(data.selectedDay, data.today) && (
                    <span className={styles.dayRelative}>{relativeDay(data.selectedDay, data.today)}</span>
                  )}
                </h2>
              )}
              {data.empty ? (
                empty
              ) : data.selectedDayEvents.length > 0 ? (
                <div className={styles.dayPanelEvents}>
                  {data.selectedDayEvents.map((event) => (
                    <EventRow compact day={data.selectedDay ?? undefined} event={event} key={occurrenceKey(event)} />
                  ))}
                </div>
              ) : (
                <p className={styles.dayEmpty}>Nenhum evento especial neste dia.</p>
              )}
              <div className={styles.massBox}>
                <p className={styles.massBoxTitle}>
                  <Icon name="clock" />
                  Missas do dia
                </p>
                <p>{data.selectedDayMasses ?? 'Nenhuma missa cadastrada para este dia.'}</p>
              </div>
              {data.selectedDayEvents.length === 1 && (
                <Link className="button" href={`/eventos/${encodeURIComponent(data.selectedDayEvents[0].slug)}`}>
                  Ver detalhes do evento
                  <Icon name="arrow-right" />
                </Link>
              )}
            </aside>
          </div>
        ) : (
          <div className={styles.listLayout}>
            <aside aria-label="Calendário do mês" className={styles.sideCard}>
              <MiniCalendar
                dayHref={dayHref}
                eventDays={data.eventDayKeys}
                grid={data.grid}
                month={data.displayMonth}
                nextHref={monthHref(1)}
                previousHref={monthHref(-1)}
                selected={state.day}
                titleId="agenda-mini-titulo"
                today={data.today}
                todayHref={todayHref}
              />
              <ul className={styles.legend}>
                <li>
                  <span aria-hidden="true" className={styles.legendDot} />
                  Dia com evento
                </li>
                <li>
                  <span aria-hidden="true" className={styles.legendRing} />
                  Hoje
                </li>
              </ul>
              <div className={styles.sideLinks}>
                <a href={feedHref}>
                  <Icon name="smartphone" />
                  Assinar a agenda no celular
                </a>
                <Link href="/horarios">
                  <Icon name="clock" />
                  Horários fixos de missas e confissões
                </Link>
              </div>
            </aside>

            <section aria-labelledby="agenda-lista-titulo" className={styles.listColumn}>
              <div className={styles.listHeader}>
                <h2 className={styles.listTitle} id="agenda-lista-titulo">
                  {listTitle}
                </h2>
                <p aria-live="polite" className={styles.resultCount}>
                  {countText(data.count)}
                </p>
              </div>

              {showTodayNotice && (
                <p className={styles.todayNotice}>
                  <Icon name="info" />
                  <span>
                    Hoje não há eventos especiais. <Link href="/horarios">Ver missas de hoje</Link>
                  </span>
                </p>
              )}

              {data.empty
                ? empty
                : data.days.map((day) => (
                    <DayGroup
                      date={day.date}
                      events={day.events}
                      key={day.date}
                      masses={day.masses}
                      selected={day.date === state.day}
                      today={data.today}
                    />
                  ))}

              <div className={styles.listFooter}>
                {state.past ? (
                  <Link className={styles.textLink} href={agendaHref(state, { past: false, page: 1 })}>
                    <Icon name="arrow-right" />
                    Ver próximos eventos
                  </Link>
                ) : (
                  <Link
                    className={styles.textLink}
                    href={agendaHref(state, { past: true, month: null, day: null, page: 1 })}
                  >
                    <Icon name="arrow-left" />
                    Ver eventos anteriores
                  </Link>
                )}
                {data.remaining > 0 && (
                  <Link className="button-secondary" href={agendaHref(state, { page: state.page + 1 })} scroll={false}>
                    Mostrar mais {events(Math.min(AGENDA_PAGE_SIZE, data.remaining)).toLowerCase()}
                    <Icon name="chevron-down" />
                  </Link>
                )}
              </div>
            </section>
          </div>
        )}

        <div className={styles.sheetSlot}>
          <FilterSheet>
            <FilterSheetForm communities={data.communities} resultLabel={resultLabel} state={state} />
          </FilterSheet>
        </div>
      </div>
    </div>
  )
}
