import { LeafDetailsSummary } from '@content-ui/md-mui/Leaves/LeafDetailsSummary'
import { LeafContainerDirective, LeafLeafDirective, LeafTextDirective } from '@content-ui/md-mui/Leaves/LeafDirective'
import { renderMapping } from '@content-ui/md-mui/LeavesMarkdown'
import { MuiLink } from '@content-ui/md-mui/MuiComponents/MuiLink'
import { CustomCodeMirror } from './CustomCodeMirror.js'

export const contentUIMapping: typeof renderMapping = {
    ...renderMapping,
    leaves: {
        ...renderMapping.leaves,
        textDirective: LeafTextDirective,
        leafDirective: LeafLeafDirective,
        containerDirective: LeafContainerDirective,
        // @ts-expect-error
        details: LeafDetailsSummary,
    },
    components: {
        ...renderMapping.components,
        Code: CustomCodeMirror,
        Link: MuiLink,
    },
    matchLeaf: (p, l) => l[p.elem],
}
