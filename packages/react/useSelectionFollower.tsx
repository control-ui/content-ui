import type { ContentSelection, SelectionStore } from '@content-ui/react/ContentSelectionContext'
import type { LeafsSettings } from '@content-ui/react/LeafSettings'
import { getScrollableParent } from '@content-ui/react/Utils/getScrollableParent'
import { isSelectionFollowFocus } from '@content-ui/react/Utils/isSelectionSetting'
import { createContext, useEffect } from 'react'

export interface LeafFollowerEntry {
    element: HTMLElement | null
    startLine: number
    endLine: number
    followEditor: LeafsSettings['followEditor']
    scrollContainer: LeafsSettings['scrollContainer']
    onFollowElement: NonNullable<LeafsSettings['onFollowElement']>
}

export interface LeafFollowerRegistry {
    readonly entries: Set<LeafFollowerEntry>
    add: (entry: LeafFollowerEntry) => void
    delete: (entry: LeafFollowerEntry) => void
    setOnChange: (cb: (() => void) | undefined) => void
}

export function createLeafFollowerRegistry(): LeafFollowerRegistry {
    const entries = new Set<LeafFollowerEntry>()
    let onChange: (() => void) | undefined

    return {
        entries,
        add: (entry) => {
            entries.add(entry)
            onChange?.()
        },
        delete: (entry) => {
            if(entries.delete(entry)) {
                onChange?.()
            }
        },
        setOnChange: (cb) => {
            onChange = cb
        },
    }
}

export const LeafFollowerContext = createContext<LeafFollowerRegistry | undefined>(undefined)

const DEFAULT_FOLLOW_DELAY_MS = 40

function isFullDocSelection(sel: ContentSelection): boolean {
    const totalLines = sel.endLineDoc
    if(typeof totalLines !== 'number' || totalLines <= 1) {
        return false
    }
    if(typeof sel.endDoc === 'number' && sel.endDoc > 0) {
        return sel.start === 0 && sel.end === sel.endDoc
    }
    return sel.startLine === 1 && sel.endLine === totalLines
}

function isAbruptFullDocSelection(
    curr: ContentSelection,
    prev: ContentSelection | undefined,
): boolean {
    if(!isFullDocSelection(curr)) return false
    if(!prev || isFullDocSelection(prev) || prev.start === prev.end) return true
    if(prev.start > 0 && curr.end > prev.end) return true
    return (curr.endLine - curr.startLine) - (prev.endLine - prev.startLine) > 1
}

export function resolveTargetLine(
    curr: ContentSelection,
    prev: ContentSelection | undefined,
): number {
    if(curr.start === curr.end) {
        if(
            curr.startLine !== curr.endLine &&
            curr.startLineStart === curr.startLineEnd &&
            curr.endLineStart !== curr.endLineEnd
        ) {
            return curr.endLine
        }
        return curr.startLine
    }
    if(curr.startLine === curr.endLine) return curr.startLine
    if(!prev) return curr.endLine

    if(curr.start === prev.start && curr.end !== prev.end) return curr.endLine
    if(curr.end === prev.end && curr.start !== prev.start) return curr.startLine
    if(curr.end === prev.start && curr.start < prev.start) return curr.startLine
    if(curr.start === prev.end && curr.end > prev.end) return curr.endLine

    if(curr.startLine === prev.startLine && curr.endLine !== prev.endLine) return curr.endLine
    if(curr.endLine === prev.endLine && curr.startLine !== prev.startLine) return curr.startLine
    if(curr.endLine === prev.startLine && curr.startLine < prev.startLine) return curr.startLine
    if(curr.startLine === prev.endLine && curr.endLine > prev.endLine) return curr.endLine

    return curr.endLine
}

function isElementVisible(el: HTMLElement): boolean {
    if(!el.isConnected) return false
    const doc = el.ownerDocument || document
    const win = doc.defaultView || window

    let prev: HTMLElement | null = null
    let curr: HTMLElement | null = el
    while(curr) {
        if(curr.hidden) return false
        if(
            curr.tagName === 'DETAILS' &&
            !(curr as HTMLDetailsElement).open &&
            prev !== null &&
            prev.tagName !== 'SUMMARY'
        ) {
            return false
        }
        const style = win.getComputedStyle(curr)
        if(style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') {
            return false
        }
        if(
            (style.overflow === 'hidden' || style.overflowY === 'hidden') &&
            (style.height === '0px' || style.maxHeight === '0px')
        ) {
            return false
        }
        if(curr === doc.documentElement) break
        prev = curr
        curr = curr.parentElement
    }
    return true
}

function getDomDepth(el: HTMLElement): number {
    let depth = 0
    let curr: HTMLElement | null = el
    while(curr) {
        depth++
        curr = curr.parentElement
    }
    return depth
}

function pickTargetLeaves(
    entries: ReadonlySet<LeafFollowerEntry>,
    targetLine: number,
): { entry: LeafFollowerEntry, element: HTMLElement, container: HTMLElement | null | undefined }[] {
    const winners = new Map<HTMLElement, {
        entry: LeafFollowerEntry
        element: HTMLElement
        container: HTMLElement | null | undefined
        span: number
        depth: number
    }>()

    for(const entry of entries) {
        if(entry.startLine > targetLine || targetLine > entry.endLine) continue
        if(!entry.element || !(entry.followEditor ?? true)) continue
        if(!isElementVisible(entry.element)) continue

        const container = entry.scrollContainer?.current ?? getScrollableParent(entry.element)
        const groupKey = container ?? (entry.element.ownerDocument || document).documentElement
        const span = entry.endLine - entry.startLine
        const depth = getDomDepth(entry.element)
        const current = winners.get(groupKey)

        if(!current || span < current.span || (span === current.span && depth > current.depth)) {
            winners.set(groupKey, {
                entry,
                element: entry.element,
                container: entry.scrollContainer?.current,
                span,
                depth,
            })
        }
    }

    return Array.from(winners.values())
}

export function useSelectionFollower(
    store: SelectionStore | undefined,
    registry: LeafFollowerRegistry,
): void {
    useEffect(() => {
        if(!store) return

        let timer: ReturnType<typeof setTimeout> | undefined
        let prev: ContentSelection | undefined
        let activeLine: number | undefined
        let lastLine: number | undefined
        let pendingAstSync = false

        const scheduleFollow = (targetLine: number, delayMs: number) => {
            clearTimeout(timer)
            timer = setTimeout(() => {
                timer = undefined
                const latest = store.getSnapshot()
                if(!latest || !isSelectionFollowFocus({selection: latest, settings: store.getSettings()})) {
                    return
                }
                const winners = pickTargetLeaves(registry.entries, targetLine)
                if(winners.length === 0) return
                lastLine = targetLine
                for(const {entry, element, container} of winners) {
                    entry.onFollowElement({
                        element,
                        container,
                    })
                }
            }, delayMs)
        }

        const getDelay = () => {
            const raw = store.getSettings().followDelay
            return typeof raw === 'number' && Number.isFinite(raw)
                ? Math.max(0, raw)
                : DEFAULT_FOLLOW_DELAY_MS
        }

        const evaluate = () => {
            const curr = store.getSnapshot()
            const settings = store.getSettings()

            if(!settings.followFocus) {
                clearTimeout(timer)
                prev = undefined
                activeLine = undefined
                lastLine = undefined
                pendingAstSync = false
                return
            }

            if(!curr || !isSelectionFollowFocus({selection: curr, settings})) {
                clearTimeout(timer)
                return
            }

            if(isAbruptFullDocSelection(curr, prev)) {
                clearTimeout(timer)
                prev = curr
                activeLine = undefined
                lastLine = undefined
                return
            }

            if(
                prev &&
                typeof prev.endLineDoc === 'number' &&
                typeof curr.endLineDoc === 'number' &&
                curr.endLineDoc !== prev.endLineDoc
            ) {
                pendingAstSync = true
            }

            if(
                prev &&
                lastLine !== undefined &&
                !isFullDocSelection(prev) &&
                curr.startLine === prev.startLine &&
                curr.endLine === prev.endLine
            ) {
                prev = curr
                return
            }

            const targetLine = resolveTargetLine(curr, prev)
            activeLine = targetLine
            prev = curr

            if(targetLine === lastLine) {
                clearTimeout(timer)
                return
            }

            if(registry.entries.size === 0) {
                return
            }

            scheduleFollow(targetLine, getDelay())
        }

        registry.setOnChange(() => {
            if(registry.entries.size === 0) {
                lastLine = undefined
                pendingAstSync = false
                clearTimeout(timer)
                return
            }
            if(pendingAstSync) {
                pendingAstSync = false
                lastLine = undefined
            }
            const curr = store.getSnapshot()
            const settings = store.getSettings()
            if(!curr || !isSelectionFollowFocus({selection: curr, settings}) || isFullDocSelection(curr)) {
                return
            }
            const targetLine = curr === prev && activeLine !== undefined
                ? activeLine
                : resolveTargetLine(curr, prev)
            if(targetLine !== lastLine) {
                scheduleFollow(targetLine, getDelay())
            }
        })

        evaluate()
        const unsub = store.subscribe(evaluate)

        return () => {
            unsub()
            registry.setOnChange(undefined)
            clearTimeout(timer)
        }
    }, [store, registry])
}
