import Link from 'next/link'
import type { ReactNode } from 'react'

import { Icon } from '@/components/site/Icon'
import { agendaHref, monthTitle, type AgendaState } from '@/lib/agenda'
import { eventCategories, eventCategory } from '@/lib/event-categories'
import type { Community } from '@/payload-types'

import styles from './agenda.module.css'

type CommunityOption = Pick<Community, 'id' | 'name' | 'slug'>

/** State a filter form carries along unchanged (the page number starts over). */
function KeptState({ state }: { state: AgendaState }) {
  return (
    <>
      {state.month && <input name="mes" type="hidden" value={state.month} />}
      {state.day && <input name="dia" type="hidden" value={state.day} />}
      {state.view === 'calendario' && <input name="ver" type="hidden" value="calendario" />}
      {state.past && <input name="anteriores" type="hidden" value="1" />}
    </>
  )
}

/** A checkbox drawn as a switch. Unchecked sends nothing, checked sends `missas=1`. */
function MassesSwitch({ checked }: { checked: boolean }) {
  return (
    <label className={styles.switch}>
      <input defaultChecked={checked} name="missas" role="switch" type="checkbox" value="1" />
      <span aria-hidden="true" className={styles.switchTrack} />
      Incluir missas do dia
    </label>
  )
}

export function ViewSwitch({ state }: { state: AgendaState }) {
  const items = [
    { view: 'lista' as const, label: 'Lista', icon: 'list' as const },
    { view: 'calendario' as const, label: 'Calendário', icon: 'calendar-days' as const },
  ]
  return (
    <nav aria-label="Modo de visualização" className={styles.viewSwitch}>
      {items.map((item) => (
        <Link
          aria-current={state.view === item.view ? 'page' : undefined}
          href={agendaHref(state, { view: item.view, page: 1, past: item.view === 'calendario' ? false : state.past })}
          key={item.view}
          scroll={false}
        >
          <Icon name={item.icon} />
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

/**
 * Desktop filter bar. With JavaScript a change navigates at once (AgendaEnhancer); without
 * it, "Aplicar" submits the same GET form.
 */
export function AgendaFilters({ state, communities }: { state: AgendaState; communities: CommunityOption[] }) {
  return (
    <div className={styles.filterBar}>
      <form action="/agenda" className={styles.filterForm} data-agenda-form="" data-autosubmit="" key={agendaHref(state)} method="get">
        <KeptState state={state} />
        <div className={styles.field}>
          <label className={styles.fieldLabel} htmlFor="agenda-filtro-comunidade">
            Comunidade
          </label>
          <span className={styles.selectWrap}>
            <select className={styles.select} defaultValue={state.community ?? ''} id="agenda-filtro-comunidade" name="comunidade">
              <option value="">Todas as comunidades</option>
              {communities.map((community) => (
                <option key={community.id} value={community.slug ?? ''}>
                  {community.name}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" />
          </span>
        </div>
        <div className={`${styles.field} ${styles.fieldNarrow}`}>
          <label className={styles.fieldLabel} htmlFor="agenda-filtro-tipo">
            Tipo
          </label>
          <span className={styles.selectWrap}>
            <select className={styles.select} defaultValue={state.category ?? ''} id="agenda-filtro-tipo" name="tipo">
              <option value="">Todos</option>
              {eventCategories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" />
          </span>
        </div>
        <MassesSwitch checked={state.masses} />
        <button className={`button-secondary ${styles.applyButton}`} type="submit">
          Aplicar
        </button>
      </form>
      <ViewSwitch state={state} />
    </div>
  )
}

/**
 * The mobile/tablet bar under the site header: month picker, calendar toggle, "Filtros"
 * with the number of active filters, and the week strip below.
 */
export function AgendaMobileBar({
  state,
  month,
  monthOptions,
  filterCount,
  children,
}: {
  state: AgendaState
  month: string
  monthOptions: string[]
  filterCount: number
  children: ReactNode
}) {
  const calendar = state.view === 'calendario'
  return (
    <div className={styles.mobileBar}>
      <div className={styles.mobileBarRow}>
        <details className={styles.monthPicker} key={month}>
          <summary>
            <span className="sr-only">Escolher mês. Mês atual: </span>
            {monthTitle(month)}
            <Icon name="chevron-down" />
          </summary>
          <ul className={styles.monthOptions}>
            {monthOptions.map((option) => (
              <li key={option}>
                <Link
                  aria-current={option === month ? 'true' : undefined}
                  href={agendaHref(state, { month: option, day: null, page: 1, past: false })}
                >
                  {monthTitle(option)}
                </Link>
              </li>
            ))}
          </ul>
        </details>
        <div className={styles.mobileActions}>
          <Link
            aria-label={calendar ? 'Ver lista de eventos' : 'Ver calendário do mês'}
            className={styles.roundButton}
            href={agendaHref(state, { view: calendar ? 'lista' : 'calendario', page: 1, past: false })}
            scroll={false}
          >
            <Icon name={calendar ? 'list' : 'calendar-days'} />
          </Link>
          <a className={styles.filtersButton} data-open-filters="" href="#agenda-filtros">
            <Icon name="sliders-horizontal" />
            Filtros
            {filterCount > 0 && (
              <span className={styles.filterCount}>
                {filterCount}
                <span className="sr-only"> {filterCount === 1 ? 'ativo' : 'ativos'}</span>
              </span>
            )}
          </a>
        </div>
      </div>
      {children}
    </div>
  )
}

/** Active filters as removable chips (mobile and tablet). */
export function ActiveFilters({ state, communityName }: { state: AgendaState; communityName: string | null }) {
  const category = eventCategory(state.category)
  const chips = [
    state.community && communityName
      ? { label: communityName, href: agendaHref(state, { community: null, page: 1 }) }
      : null,
    category ? { label: category.label, href: agendaHref(state, { category: null, page: 1 }) } : null,
    state.masses ? { label: 'Missas do dia', href: agendaHref(state, { masses: false, page: 1 }) } : null,
    state.past ? { label: 'Eventos anteriores', href: agendaHref(state, { past: false, page: 1 }) } : null,
  ].filter((chip) => chip !== null)

  if (chips.length === 0) return null
  return (
    <ul aria-label="Filtros ativos" className={styles.activeFilters}>
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link aria-label={`Remover filtro ${chip.label}`} href={chip.href} scroll={false}>
            {chip.label}
            <Icon name="close" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** The form inside the mobile filter sheet (or in the page flow without JavaScript). */
export function FilterSheetForm({
  state,
  communities,
  resultLabel,
}: {
  state: AgendaState
  communities: CommunityOption[]
  resultLabel: string
}) {
  return (
    <form action="/agenda" className={styles.sheetForm} data-agenda-form="" key={agendaHref(state)} method="get">
      <KeptState state={state} />
      <fieldset className={styles.sheetFieldset}>
        <legend>Tipo</legend>
        <div className={styles.choiceChips}>
          {[{ value: '', label: 'Todos', icon: null }, ...eventCategories].map((category) => (
            <label className={styles.choiceChip} key={category.value || 'todos'}>
              <input defaultChecked={(state.category ?? '') === category.value} name="tipo" type="radio" value={category.value} />
              <span>
                {category.icon && <Icon name={category.icon} />}
                {category.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.sheetFieldset}>
        <legend>Comunidade</legend>
        <div className={styles.radioList}>
          {[{ id: 0, name: 'Todas as comunidades', slug: '' }, ...communities].map((community) => (
            <label className={styles.radioRow} key={community.id}>
              <input
                defaultChecked={(state.community ?? '') === (community.slug ?? '')}
                name="comunidade"
                type="radio"
                value={community.slug ?? ''}
              />
              {community.name}
            </label>
          ))}
        </div>
      </fieldset>
      <MassesSwitch checked={state.masses} />
      <div className={styles.sheetActions}>
        <Link
          className="button-secondary"
          href={agendaHref(state, { community: null, category: null, masses: false, page: 1 })}
          scroll={false}
        >
          Limpar
        </Link>
        <button className="button" data-sheet-submit="" type="submit">
          {resultLabel}
        </button>
      </div>
    </form>
  )
}
