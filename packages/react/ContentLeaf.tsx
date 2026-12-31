import { ReactNode } from 'react'
import {
    ContentLeafMatchParams, ContentLeavesPropsMapping, ContentRenderComponents,
    LeavesRenderMapping, ReactLeavesNodeSpec,
    useContentLeaves,
} from '@content-ui/react/ContentLeavesContext'

export function ContentLeaf<
    TAstNodes extends { type: string },
    TLeafDataMapping extends ContentLeavesPropsMapping<TAstNodes>,
    TElem extends TAstNodes['type'],
    TLeafData extends TLeafDataMapping[TElem],
>(
    props: Omit<TLeafData, 'renderMap'>,
): ReactNode {
    const {renderMap, Renderer} = useContentLeaves<
        TAstNodes, TLeafDataMapping, ContentRenderComponents,
        LeavesRenderMapping<ReactLeavesNodeSpec<TLeafDataMapping>, ContentRenderComponents, ContentLeafMatchParams>
    >()

    if(!Renderer) {
        throw new Error('ContentLeaf requires a Renderer, maybe missed adding it at the `ContentLeavesProvider`?')
    }

    return <Renderer
        {...props}
        renderMap={renderMap}
    />
}
