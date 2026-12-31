/* eslint-disable @typescript-eslint/no-deprecated */
import { MuiContentRenderComponents } from '@content-ui/md-mui/LeavesComponents'
import { renderMapping as leavesRenderMapping } from '@content-ui/md-mui/LeavesMarkdown'
import { ContentLeafMatchParams, ContentLeafsNodeMapping, ContentLeafsPropsMapping, LeafsRenderMapping } from '@content-ui/react/ContentLeavesContext'
import { CustomMdAstContent } from '@content-ui/struct/Ast'

/**
 * @deprecated import `renderMapping` from `@content-ui/md-mui/LeavesMarkdown` (using `leaves` instead of `leafs`) instead
 */
export const renderMapping: LeafsRenderMapping<
    ContentLeafsNodeMapping<ContentLeafsPropsMapping<CustomMdAstContent>>,
    MuiContentRenderComponents,
    ContentLeafMatchParams
> = {
    leafs: leavesRenderMapping.leaves,
    components: leavesRenderMapping.components,
    matchLeaf: leavesRenderMapping.matchLeaf,
}
