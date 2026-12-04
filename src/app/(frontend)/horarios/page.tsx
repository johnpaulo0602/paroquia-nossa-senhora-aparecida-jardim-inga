import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { permanentRedirect } from 'next/navigation'

import { CelebrationDetails } from '@/components/schedule/CelebrationDetails'
import { CelebrationDialog, DialogOpenerTracker } from '@/components/schedule/CelebrationDialog'
import { CommunityAccordion } from '@/components/schedule/CommunityAccordion'
import { DayCelebrations } from '@/components/schedule/DayCelebrations'
import { DevotionCards } from '@/components/schedule/DevotionCards'
import { PrintButton } from '@/components/schedule/PrintButton'
import { ScheduleTabs, ViewSwitch } from '@/components/schedule/ScheduleTabs'
import { SecretariatBand } from '@/components/schedule/SecretariatBand'
import { WeeklyTable } from '@/components/schedule/WeeklyTable'
import { Icon } from '@/components/site/Icon'
import { PageHeader } from '@/components/site/PageHeader'
import { RichText } from '@/components/site/RichText'
import { whatsappHref } from '@/components/institutional/utils'
import { parishDateKey, weekdayOf } from '@/lib/agenda'
import { activeDuring, getCMS } from '@/lib/payload'
import {
  getCelebrationsForDay,
  nextDayWithCelebrations,
  weeklySchedule,
  weeklySummary,
  type CelebrationType,
} from '@/lib/schedule'
import { communityByID, findCelebration, loadScheduleData, scheduleWindow } from '@/lib/schedule-data'
import {
  celebrationHref,
  closeDialogHref,
  scheduleHref,
  scheduleTabs,
  tabLabels,
  tabTypes,
  parseScheduleQuery,
} from '@/lib/schedule-url'

import { typeNouns } from '@/components/schedule/labels'
import styles from '@/components/schedule/schedule.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  alternates: { canonical: '/horarios' },
  title: 'Missas e horários',
  description: 'Horários de missas, confissões e adoração na matriz e nas capelas da paróquia, com endereço e como chegar.',
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>

/** The site's own address, for links shared from the dialog. */
async function siteOrigin() {
  const list = await headers()
  const host = list.get('x-forwarded-host') ?? list.get('host')
  if (host) return `${list.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')}://${host}`
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? ''
}

export default async function SchedulePage({ searchParams }: { searchParams: SearchParams }) {
  const now = new Date()
  const today = parishDateKey(now)
  const { state, redirect } = parseScheduleQuery(await searchParams, today)
  // Links to the old page (?comunidade=, ?dia=sunday, ?periodo=) keep working at their new address.
  if (redirect) permanentRedirect(redirect)

  const day = state.day ?? today
  const type: CelebrationType = tabTypes[state.tab]
  const payload = await getCMS()
  const [data, settings, notices, origin] = await Promise.all([
    loadScheduleData(payload, scheduleWindow(today, state.day, state.date)),
    payload.findGlobal({ slug: 'site-settings', depth: 0, draft: false, overrideAccess: false }),
    payload.find({
      collection: 'notices',
      where: { and: [{ contexts: { contains: 'schedules' } }, ...activeDuring(now).and] },
      sort: 'order',
      limit: 5,
      depth: 0,
      draft: false,
      overrideAccess: false,
    }),
    siteOrigin(),
  ])

  const items = getCelebrationsForDay(day, { ...data, type })
  const next = nextDayWithCelebrations(day, { ...data, type })
  const weeks = Object.fromEntries(
    scheduleTabs.map((tab) => [tab, weeklySchedule(data.rules, { from: today, type: tabTypes[tab] })]),
  ) as Record<(typeof scheduleTabs)[number], ReturnType<typeof weeklySchedule>>
  const week = weeks[state.tab]
  const todayIndex = weekdayOf(today)
  const hasDemo = [...data.rules, ...data.exceptions].some((item) => item.origin === 'demonstration')

  const found = state.celebration ? findCelebration(data, state.celebration, state.date) : null
  const foundCommunity = found
    ? communityByID(data.communities, found.mode === 'day' ? found.item.community : found.rule.community)
    : null
  const foundType = found ? (found.mode === 'day' ? found.item.celebrationType : found.rule.celebrationType || 'other') : type
  const otherTimes = foundCommunity
    ? weeklySummary(weeklySchedule(data.rules, { from: today, type: foundType }).get(String(foundCommunity.id)))
    : null
  const shareUrl = found
    ? `${origin}${scheduleHref({ ...state, view: 'dia', chapel: null }, { celebration: state.celebration, date: found.mode === 'day' ? found.item.date : null })}`
    : ''

  const slotHref = (slot: { rule: { id: number | string } }) => celebrationHref(state, String(slot.rule.id), null)
  const whatsapp = settings.whatsapp
    ? whatsappHref(settings.whatsapp, `Olá! Gostaria de saber os horários de ${typeNouns[type]}.`)
    : null
  const printTabs = scheduleTabs.filter((tab) => weeks[tab].size > 0)

  return (
    <div className={`page ${styles.page}`}>
      <DialogOpenerTracker />
      <PageHeader
        eyebrow="Encontre sua celebração"
        intro="Horários da matriz e das capelas, no horário de Brasília. Toque em uma missa para ver como chegar, compartilhar ou salvar no calendário."
        title="Missas e horários"
      />

      <div className={`container ${styles.layout}`}>
        {hasDemo && <p className={`notice ${styles.reviewNotice}`}>Horários em revisão; confirme com a secretaria.</p>}
        {notices.docs.map((notice) => (
          <aside className={`notice ${styles.reviewNotice}`} key={notice.id}>
            {notice.title && <p className={styles.noticeTitle}>{notice.title}</p>}
            {notice.body && <RichText content={notice.body} />}
          </aside>
        ))}

        {found && (
          <CelebrationDialog closeHref={closeDialogHref(state)} titleId="detalhes-titulo">
            <CelebrationDetails
              community={foundCommunity}
              found={found}
              otherTimes={otherTimes}
              otherTimesLabel={foundType === 'mass' ? 'Outras missas nesta igreja' : 'Outros horários nesta igreja'}
              settings={settings}
              shareUrl={shareUrl}
              titleId="detalhes-titulo"
              today={today}
            />
          </CelebrationDialog>
        )}

        <div className={styles.mobileControls}>
          <ViewSwitch state={state} />
          <ScheduleTabs state={state} variant="chips" />
        </div>

        <DayCelebrations
          className={state.view === 'capela' ? styles.hiddenOnPhone : undefined}
          date={day}
          dayHref={(date) => scheduleHref(state, { day: date === today ? null : date, celebration: null, date: null })}
          items={items}
          itemHref={(item) => celebrationHref(state, item.id, item.date)}
          next={next}
          today={today}
          type={type}
        />

        {state.view === 'capela' && (
          <CommunityAccordion
            className={styles.phoneOnly}
            communities={data.communities}
            openSlug={state.chapel}
            slotHref={slotHref}
            type={type}
            week={week}
          />
        )}

        <section aria-labelledby="semana-titulo" className={styles.weekly}>
          <div className={styles.weeklyHeader}>
            <div>
              <h2 className={styles.weeklyTitle} id="semana-titulo">
                Horário semanal
              </h2>
              <p className={styles.weeklyIntro}>Vale toda semana. Festas e mudanças aparecem nas missas do dia.</p>
            </div>
            <div className={styles.weeklyTools}>
              <ScheduleTabs state={state} variant="segmented" />
              <PrintButton />
            </div>
          </div>

          <div className={styles.screenOnly}>
            {week.size > 0 ? (
              <WeeklyTable communities={data.communities} slotHref={slotHref} todayIndex={todayIndex} type={type} week={week} />
            ) : (
              <div className={styles.emptyTab}>
                <Icon name="calendar-x-2" />
                <div>
                  <p className={styles.emptyTabTitle}>Ainda não há horários fixos de {typeNouns[type]} publicados.</p>
                  <p>A secretaria informa os próximos horários e combina um atendimento, se for o caso.</p>
                </div>
                {whatsapp && (
                  <a className="button" href={whatsapp} rel="noopener noreferrer" target="_blank">
                    <Icon name="message-circle" />
                    Perguntar pelo WhatsApp
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Printing keeps every tab that has times, one table after the other. */}
          <div className={styles.printOnly}>
            {printTabs.map((tab) => (
              <div className={styles.printTable} key={tab}>
                <h3>{tabLabels[tab]}</h3>
                <WeeklyTable
                  communities={data.communities.filter((community) => weeks[tab].has(String(community.id)))}
                  slotHref={slotHref}
                  todayIndex={-1}
                  type={tabTypes[tab]}
                  week={weeks[tab]}
                />
              </div>
            ))}
          </div>
        </section>

        <DevotionCards
          adoration={weeks.adoracao}
          communities={data.communities}
          confession={weeks.confissoes}
          whatsapp={settings.whatsapp}
        />

        <SecretariatBand settings={settings} />
      </div>
    </div>
  )
}
