import {
    LeafStrong, LeafText, LeafBr,
    LeafEmphasis, LeafUnderline,
    LeafThematicBreak,
    LeafDelete, LeafInsert, LeafMark,
    LeafSuper, LeafSub,
    LeafHtml,
} from '@content-ui/md-mui/Leaves/HTMLLeaves'
import { LeafH, LeafLink, LeafP } from '@content-ui/md-mui/Leaves/LeafTypo'
import { LeafList, LeafListItem } from '@content-ui/md-mui/Leaves/LeafList'
import { LeafCode, LeafCodeInline } from '@content-ui/md-mui/Leaves/LeafCode'
import { LeafBlockquote } from '@content-ui/md-mui/Leaves/LeafBlockquote'
import { LeafFootnoteDefinition, LeafFootnoteReference } from '@content-ui/md-mui/Leaves/LeafFootnote'
import { LeafTable, LeafTableCell, LeafTableRow } from '@content-ui/md-mui/Leaves/LeafTable'
import { LeafYaml } from '@content-ui/md-mui/Leaves/LeafYaml'
import { LeafTocListItem } from '@content-ui/md-mui/Leaves/LeafToc'
import { LeafImage } from '@content-ui/md-mui/Leaves/LeafImage'
import { MuiContentRenderComponents } from '@content-ui/md-mui/LeavesComponents'
import { ContentLeavesNodeMapping, LeavesRenderMapping, ContentLeafMatchParams, ContentLeavesPropsMapping } from '@content-ui/react/ContentLeavesContext'
import { LeafDefList, LeafDefListDescription, LeafDefListTerm } from '@content-ui/md-mui/Leaves/LeafDefList'
import { CustomMdAstContent } from '@content-ui/struct/Ast'

const leaves: ContentLeavesNodeMapping<ContentLeavesPropsMapping<CustomMdAstContent>> = {
    break: LeafBr,
    thematicBreak: LeafThematicBreak,
    text: LeafText,
    emphasis: LeafEmphasis,
    strong: LeafStrong,
    underline: LeafUnderline,
    delete: LeafDelete,
    insert: LeafInsert,
    mark: LeafMark,
    sub: LeafSub,
    super: LeafSuper,
    heading: LeafH,
    paragraph: LeafP,
    html: LeafHtml,
    image: LeafImage,
    link: LeafLink,
    code: LeafCode,
    yaml: LeafYaml,
    inlineCode: LeafCodeInline,
    list: LeafList,
    listItem: LeafListItem,
    blockquote: LeafBlockquote,
    footnoteDefinition: LeafFootnoteDefinition,
    footnoteReference: LeafFootnoteReference,
    table: LeafTable,
    tableRow: LeafTableRow,
    tableCell: LeafTableCell,
    tocListItem: LeafTocListItem,
    defList: LeafDefList,
    defListTerm: LeafDefListTerm,
    defListDescription: LeafDefListDescription,
    definition: null,
    imageReference: null,
    linkReference: null,
}

export const renderMapping: LeavesRenderMapping<
    ContentLeavesNodeMapping<ContentLeavesPropsMapping<CustomMdAstContent>>,
    MuiContentRenderComponents,
    ContentLeafMatchParams
> = {
    leaves: leaves,
    components: {},
    matchLeaf: (p, l) => l[p.elem],
}
