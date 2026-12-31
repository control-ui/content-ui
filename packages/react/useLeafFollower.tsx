import { useSettings } from '@content-ui/react/LeafSettings'
import { LeafFollowerContext, LeafFollowerEntry } from '@content-ui/react/useSelectionFollower'
import { scrollIntoViewSafe } from '@content-ui/react/Utils/scrollIntoViewSafe'
import { useContext, useMemo, useRef } from 'react'
import { Node } from 'unist'

export type LeafFollowerRef<E extends HTMLElement = HTMLElement> =
    ((instance: E | null) => void) & { current: E | null }

export const useLeafFollower = <E extends HTMLElement = HTMLElement, TNode extends Node = Node>(
    node: TNode,
): LeafFollowerRef<E> => {
    const registry = useContext(LeafFollowerContext)
    const {
        // eslint-disable-next-line @typescript-eslint/no-deprecated
        followEditor,
        scrollContainer,
        onFollowElement = scrollIntoViewSafe,
    } = useSettings()

    const startLine = node.position?.start?.line
    const endLine = node.position?.end?.line
    const entryRef = useRef<LeafFollowerEntry | null>(null)

    return useMemo<LeafFollowerRef<E>>(() => {
        const setRef = ((el: E | null) => {
            setRef.current = el
            if(!registry) return

            let entry = entryRef.current
            if(!entry) {
                if(!el) return
                entry = {
                    element: el,
                    startLine: startLine ?? -1,
                    endLine: endLine ?? -1,
                    followEditor,
                    scrollContainer,
                    onFollowElement,
                }
                entryRef.current = entry
            } else {
                entry.element = el
                entry.startLine = startLine ?? -1
                entry.endLine = endLine ?? -1
                entry.followEditor = followEditor
                entry.scrollContainer = scrollContainer
                entry.onFollowElement = onFollowElement
            }

            if(el && typeof startLine === 'number' && typeof endLine === 'number') {
                registry.add(entry)
            } else {
                registry.delete(entry)
            }
        }) as LeafFollowerRef<E>

        setRef.current = null
        return setRef
    }, [registry, startLine, endLine, followEditor, scrollContainer, onFollowElement])
}
