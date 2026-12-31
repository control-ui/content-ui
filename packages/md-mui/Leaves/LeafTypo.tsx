import { MuiContentRenderComponentsLinks } from '@content-ui/md-mui/LeavesComponents'
import { LinkableHeadline } from '@content-ui/md-mui/MuiComponents/LinkableHeadline'
import { useIsLeafSelected } from '@content-ui/react/ContentSelectionContext'
import { isSelectionShowFocus } from '@content-ui/react/Utils/isSelectionSetting'
import Typography from '@mui/material/Typography'
import type { Parent, RootContent } from 'mdast'
import { LeafChildNodes } from '@content-ui/md-mui/LeafChildNodes'
import Link from '@mui/material/Link'
import IcOpenInNew from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import { useTheme } from '@mui/material/styles'
import { useSettings } from '@content-ui/react/LeafSettings'
import { ContentLeafMatchParams, ContentLeafProps, ContentLeavesPropsMapping, LeavesRenderMapping, ReactLeavesNodeSpec, useContentLeaves } from '@content-ui/react/ContentLeavesContext'
import { useLeafFollower } from '@content-ui/react/useLeafFollower'
import { flattenText } from '@content-ui/struct/flattenText'
import { textToId } from '@content-ui/struct/textToId'
import { FC } from 'react'

export const LeafP: FC<ContentLeafProps<'paragraph'> & { dense?: boolean }> = ({child, dense, isLast}) => {
    const {palette} = useTheme()
    const selected = useIsLeafSelected(
        child.position?.start?.line, child.position?.end?.line,
        isSelectionShowFocus,
    )
    const pRef = useLeafFollower<HTMLParagraphElement>(child)
    return <Typography
        gutterBottom={!isLast}
        variant={dense ? 'body2' : 'body1'}
        component={'p'} ref={pRef}
        style={{
            backgroundColor: selected ? palette.mode === 'dark' ? 'rgba(5, 115, 115, 0.11)' : 'rgba(206, 230, 228, 0.31)' : undefined,
            boxShadow: selected ? palette.mode === 'dark' ? '-8px 0px 0px 0px rgba(5, 115, 115, 0.11)' : '-8px 0px 0px 0px rgba(206, 230, 228, 0.31)' : undefined,
        }}
    >
        <LeafChildNodes childNodes={child.children}/>
    </Typography>
}

/**
 * Headline component with link support.
 * Only copies link, does not navigate the user to it on copy.
 */
export const LeafH: FC<ContentLeafProps<'heading'>> = ({child, isFirst, isLast}) => {
    const selected = useIsLeafSelected(
        child.position?.start?.line, child.position?.end?.line,
        isSelectionShowFocus,
    )
    const hRef = useLeafFollower<HTMLHeadingElement>(child)
    const id = textToId(flattenText(child as Parent).join(''))
    return <LinkableHeadline
        ref={hRef}
        id={id}
        level={child.depth}
        selected={selected}
        marginTop={!isFirst}
        marginBottom={!isLast}
    >
        <span><LeafChildNodes childNodes={child.children}/></span>
    </LinkableHeadline>
}

const urlIsRelativeTo = (linkBase: string, url: string) => {
    return (
        linkBase === url
        || url.startsWith(linkBase + '/')
        || url.startsWith(linkBase + '/?')
        || url.startsWith(linkBase + '?')
        || url.startsWith(linkBase + '/#')
        || url.startsWith(linkBase + '#')
    )
}

export const LeafLink: FC<ContentLeafProps<'link'>> = ({child}) => {
    const {linkBase, linkNotBlank, linkAnchorToHref} = useSettings()
    const {renderMap} = useContentLeaves<
        RootContent,
        ContentLeavesPropsMapping, MuiContentRenderComponentsLinks,
        LeavesRenderMapping<ReactLeavesNodeSpec<ContentLeavesPropsMapping>, MuiContentRenderComponentsLinks, ContentLeafMatchParams>
    >()

    const isHttp = child.url.startsWith('http://') || child.url.startsWith('https://')
    const isControlled = (isHttp && urlIsRelativeTo(linkBase || (window.location.protocol + '//' + window.location.host), child.url))
    const notBlank = (
        isHttp && linkNotBlank &&
        (typeof linkNotBlank === 'string'
            ? urlIsRelativeTo(linkNotBlank, child.url)
            : linkNotBlank.test(child.url))
    )

    if(
        (child.url.startsWith('ftp://') || child.url.startsWith('ftps://'))
        || (isHttp && !isControlled && !notBlank)
    ) {
        const onlyImage = child.children.length === 1 && child.children[0]?.type === 'image'
        return <Link href={child.url} target={'_blank'} rel={'noreferrer noopener'}>
            <LeafChildNodes childNodes={child.children}/>
            {onlyImage ? null :
                <Box component={'small'} sx={{pl: '3px'}}><IcOpenInNew fontSize={'inherit'} color={'inherit'} style={{verticalAlign: 'middle', opacity: 0.625}}/></Box>}
        </Link>
    }

    if(
        (!isHttp && child.url.indexOf(':') !== -1 && child.url.indexOf(':') < child.url.indexOf('/'))
        || (notBlank && !isControlled)
    ) {
        // mailto/tel etc. or URLs configured to not use `_blank`
        return <Link href={child.url}>
            <LeafChildNodes childNodes={child.children}/>
        </Link>
    }

    const MuiLink = renderMap.components?.Link || Link

    return <MuiLink href={linkAnchorToHref && child.url.startsWith('#') ? linkAnchorToHref(child.url) : child.url}>
        <LeafChildNodes childNodes={child.children}/>
    </MuiLink>
}
