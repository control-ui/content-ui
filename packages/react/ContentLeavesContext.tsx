import type { RootContent } from 'mdast'
import { useMemo, memo, createContext, useContext, ReactNode, FunctionComponent, ComponentType, Context, PropsWithChildren } from 'react'
import { useSettings } from '@content-ui/react/LeafSettings'

export interface LeavesRenderMapping<
    TLeavesMapping extends {} = {},
    TComponentsMapping extends {} = {},
    /**
     * The match params should be wider than the params each leaf expects,
     * to improve portability of matcher to work with similar leaves,
     * as mostly the matcher should work for more leaves than initially known.
     *
     * @example
     *  if some leaf param is:      `{ elem: 'headline' | 'input' }`
     *  the match params should be: `{ elem: string }`
     */
    TMatchParams extends {} = {},
    /**
     * @experimental
     */
    TMatchResult = unknown,
    /**
     * @experimental
     */
    THooks extends {} = {},
> {
    components: TComponentsMapping | undefined
    leaves: TLeavesMapping
    /**
     * @deprecated use `leaves` instead
     */
    leafs?: TLeavesMapping
    /**
     * Responsible to match leaves of this mapping.
     */
    matchLeaf: <P extends TMatchParams>(params: P, leaves: TLeavesMapping) => TMatchResult & ComponentType<P> | undefined
    children?: never
    hooks?: THooks
}

/**
 * @deprecated use `LeavesRenderMapping` (with `leaves` instead of `leafs`) instead
 */
export interface LeafsRenderMapping<
    TLeafsMapping extends {} = {},
    TComponentsMapping extends {} = {},
    TMatchParams extends {} = {},
    TMatchResult = unknown,
    THooks extends {} = {},
> {
    components: TComponentsMapping | undefined
    leaves?: TLeafsMapping
    /**
     * @deprecated use `leaves` instead
     */
    leafs: TLeafsMapping
    /**
     * Responsible to match leaves of this mapping.
     */
    matchLeaf: <P extends TMatchParams>(params: P, leafs: TLeafsMapping) => TMatchResult & ComponentType<P> | undefined
    children?: never
    hooks?: THooks
}

export type GenericLeavesDataSpec<D extends {} = {}> = {
    [k: string]: D
}

/**
 * @deprecated use `GenericLeavesDataSpec` instead
 */
export type GenericLeafsDataSpec<D extends {} = {}> = GenericLeavesDataSpec<D>

export type ReactLeavesNodeSpec<LDS extends GenericLeavesDataSpec> = {
    // - partial to not require all implementations
    // - null to support suppressing matching warning
    [K in keyof LDS]?: ComponentType<NonNullable<LDS[K]>> | null
}

/**
 * @deprecated use `ReactLeavesNodeSpec` instead
 */
export type ReactLeafsNodeSpec<LDS extends GenericLeavesDataSpec> = ReactLeavesNodeSpec<LDS>

export interface LeavesEngine<TRenderer, TRender extends {}> {
    renderMap: TRender
    Renderer?: TRenderer
}

/**
 * @deprecated use `LeavesEngine` instead
 */
export type LeafsEngine<TRenderer, TRender extends {}> = LeavesEngine<TRenderer, TRender>

export interface ContentLeafPayload<TChild extends { type: string } = { type: string }> {
    elem: TChild['type']
    child: TChild
    /**
     * A child's index, only passed down if specified by parent, for performance reasons.
     */
    index?: number
    // `true` when first Leaf inside the parent level
    isFirst?: boolean
    // `true` when last Leaf inside the parent level
    isLast?: boolean
}

export type ContentLeavesPropsMapping<TAstNodes extends { type: string } = RootContent> = {
    [K in TAstNodes['type']]: ContentLeafPayload<Extract<TAstNodes, { type: K }>>
}

/**
 * @deprecated use `ContentLeavesPropsMapping` instead
 */
export type ContentLeafsPropsMapping<TAstNodes extends { type: string } = RootContent> = ContentLeavesPropsMapping<TAstNodes>

export type ContentLeavesNodeMapping<TLeafDataMapping extends ContentLeavesPropsMapping = ContentLeavesPropsMapping> = ReactLeavesNodeSpec<TLeafDataMapping>

/**
 * @deprecated use `ContentLeavesNodeMapping` instead
 */
export type ContentLeafsNodeMapping<TLeafDataMapping extends ContentLeavesPropsMapping = ContentLeavesPropsMapping> = ContentLeavesNodeMapping<TLeafDataMapping>

export type ContentRenderComponents = {}

export type ContentLeafProps<S extends keyof ContentLeavesPropsMapping = keyof ContentLeavesPropsMapping> = ContentLeavesPropsMapping[S]

export type ContentLeafMatchParams = { elem: string }

type AnyRenderMapping<
    TLeafDataMapping extends ContentLeavesPropsMapping<any>,
    TComponents extends ContentRenderComponents = ContentRenderComponents,
> =
    | LeavesRenderMapping<ReactLeavesNodeSpec<TLeafDataMapping>, TComponents, ContentLeafMatchParams>
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    | LeafsRenderMapping<ReactLeavesNodeSpec<TLeafDataMapping>, TComponents, ContentLeafMatchParams>

export type ContentRendererProps<
    TAstNodes extends { type: string } = RootContent,
    TLeafDataMapping extends ContentLeavesPropsMapping<TAstNodes> = ContentLeavesPropsMapping<TAstNodes>,
    TElem extends TAstNodes['type'] = TAstNodes['type'],
> =
    {
        renderMap: AnyRenderMapping<TLeafDataMapping, ContentRenderComponents>
    } &
    ContentLeafPayload<Extract<TAstNodes, { type: TElem }>>

type RendererComponent<
    TAstNodes extends { type: string } = RootContent,
    TLeafDataMapping extends ContentLeavesPropsMapping<TAstNodes> = ContentLeavesPropsMapping<TAstNodes>,
> =
    <TElem extends TAstNodes['type'] = TAstNodes['type']>(
        props: ContentRendererProps<TAstNodes, TLeafDataMapping, TElem>,
    ) => ReturnType<FunctionComponent>

const normalizedLeavesKey = Symbol('normalizedLeaves')

function resolveRenderMapLeaves<T>(renderMap: { leaves?: T, leafs?: T }): T | undefined {
    const base = (renderMap as { [normalizedLeavesKey]?: T })[normalizedLeavesKey]
    if(base && renderMap.leaves && renderMap.leaves !== base) return renderMap.leaves
    if(base && renderMap.leafs && renderMap.leafs !== base) return renderMap.leafs
    return renderMap.leaves ?? renderMap.leafs
}

export function ContentRenderer<P extends object>(
    {
        renderMap,
        ...props
    }: Omit<NoInfer<P>, keyof ContentRendererProps> & ContentRendererProps,
): ReactNode {
    const settings = useSettings()
    const leaves = resolveRenderMapLeaves(renderMap)
    const Leaf = leaves ? renderMap.matchLeaf(props, leaves) : undefined

    if(typeof Leaf === 'undefined') {
        console.error('No leaf component found for ' + props.elem, props)
        return null
    }

    if(Leaf === null) {
        return null
    }

    return <Leaf
        // todo: `dense` is the last remaining prop-setting, refactor remaining usages, but must still support prop based overwrites
        dense={settings.dense}
        {...props}
    />
}

export const ContentRendererMemo = memo(ContentRenderer) as typeof ContentRenderer

export const contentLeavesContext: Context<
    LeavesEngine<
        any,
        LeavesRenderMapping<ReactLeavesNodeSpec<ContentLeavesPropsMapping>, ContentRenderComponents, ContentLeafMatchParams>
    >
> = createContext(undefined as any)

/**
 * @deprecated use `contentLeavesContext` instead
 */
export const contentLeafsContext = contentLeavesContext

export const useContentLeaves = <
    TAstNodes extends { type: string } = RootContent,
    TLeavesDataMapping extends ContentLeavesPropsMapping<TAstNodes> = ContentLeavesPropsMapping<TAstNodes>,
    TComponents extends ContentRenderComponents = ContentRenderComponents,
    TRender extends AnyRenderMapping<TLeavesDataMapping, TComponents> = LeavesRenderMapping<ReactLeavesNodeSpec<TLeavesDataMapping>, TComponents, ContentLeafMatchParams>,
    TRenderer = RendererComponent<TAstNodes, TLeavesDataMapping>,
>() => {
    return useContext<LeavesEngine<TRenderer, TRender>>(
        contentLeavesContext as unknown as Context<LeavesEngine<TRenderer, TRender>>,
    )
}

/**
 * @deprecated use `useContentLeaves` instead
 */
export const useContentLeafs: <
    TAstNodes extends { type: string } = RootContent,
    TLeafsDataMapping extends ContentLeavesPropsMapping<TAstNodes> = ContentLeavesPropsMapping<TAstNodes>,
    TComponents extends ContentRenderComponents = ContentRenderComponents,
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    TRender extends AnyRenderMapping<TLeafsDataMapping, TComponents> = LeafsRenderMapping<ReactLeavesNodeSpec<TLeafsDataMapping>, TComponents, ContentLeafMatchParams>,
    TRenderer = RendererComponent<TAstNodes, TLeafsDataMapping>,
>() => LeavesEngine<TRenderer, TRender> = useContentLeaves as any

export function ContentLeavesProvider<
    TAstNodes extends { type: string } = RootContent,
    TLeavesDataMapping extends ContentLeavesPropsMapping<TAstNodes> = ContentLeavesPropsMapping<TAstNodes>,
    TComponents extends ContentRenderComponents = ContentRenderComponents,
    TRender extends AnyRenderMapping<TLeavesDataMapping, TComponents> = LeavesRenderMapping<ReactLeavesNodeSpec<TLeavesDataMapping>, TComponents, ContentLeafMatchParams>,
    TRenderer = RendererComponent<TAstNodes, TLeavesDataMapping>,
>(
    {
        children,
        Renderer,
        renderMap,
    }: PropsWithChildren<LeavesEngine<TRenderer, TRender>>,
) {
    const ctx = useMemo((): LeavesEngine<TRenderer, TRender> => {
        const resolved = resolveRenderMapLeaves(renderMap)
        /* eslint-disable @typescript-eslint/no-deprecated */
        const normalized = resolved && (renderMap.leaves !== resolved || renderMap.leafs !== resolved)
            ? Object.assign({...renderMap, leaves: resolved, leafs: resolved}, {[normalizedLeavesKey]: resolved})
            : renderMap
        /* eslint-enable @typescript-eslint/no-deprecated */
        return {
            Renderer: Renderer,
            renderMap: normalized as TRender,
        }
    }, [Renderer, renderMap])

    const LeavesContextProvider = contentLeavesContext.Provider
    return <LeavesContextProvider
        value={
            ctx as LeavesEngine<
                TRenderer,
                LeavesRenderMapping<ReactLeavesNodeSpec<ContentLeavesPropsMapping>, TComponents, ContentLeafMatchParams, any, {}>
            >
        }
    >{children}</LeavesContextProvider>
}

/**
 * @deprecated use `ContentLeavesProvider` instead
 */
export const ContentLeafsProvider = ContentLeavesProvider
