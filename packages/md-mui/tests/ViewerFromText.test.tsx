/**
 * @jest-environment jsdom
 */
import { LeafHRouter as LegacyLeafHRouter } from '@content-ui/md-mui/Leafs/LeafHRouter'
import { renderMapping as legacyRenderMapping } from '@content-ui/md-mui/LeafsMarkdown'
import { LeafHRouter } from '@content-ui/md-mui/Leaves/LeafHRouter'
import { MuiLink } from '@content-ui/md-mui/MuiComponents/MuiLink'
import { ContentParser } from '@content-ui/md/parser/ContentParser'
import { ContentLeafsProvider, useContentLeafs } from '@content-ui/react/ContentLeafsContext'
import { ContentLeavesProvider, ContentRendererMemo, useContentLeaves } from '@content-ui/react/ContentLeavesContext'
import { it, expect, describe } from '@jest/globals'
import '@testing-library/jest-dom/jest-globals'
import { render } from '@testing-library/react'
import { renderMapping } from '@content-ui/md-mui/LeavesMarkdown'
import { ViewerContent } from '@content-ui/md-mui/ViewerContent'
import { ViewerFromText } from '@content-ui/react/ViewerFromText'
import { BrowserRouter } from 'react-router'

// npm run test -- --testPathPattern=ViewerFrom --no-cache
// rm -rf node_modules/.cache && npm run test -- --testPathPattern=ViewerFrom --no-cache
// rm -rf node_modules && npm i && npm run test -- --testPathPattern=ViewerFrom --no-cache

describe('ViewerFromText', () => {
    it('Headline', async() => {
        const mdHeadline = '# Headline 1'
        const {queryByText} = render(
            <ContentLeavesProvider Renderer={ContentRendererMemo} renderMap={renderMapping}>
                <ViewerFromText
                    Viewer={ViewerContent}
                    processor={ContentParser}
                    textValue={mdHeadline}
                    onMount
                />
            </ContentLeavesProvider>,
        )
        expect(queryByText('Headline 1')).toBeInTheDocument()
    })

    it('With Router Headline', async() => {
        const mappingsWithLink: typeof renderMapping = {
            ...renderMapping,
            leaves: {
                ...renderMapping.leaves,
                heading: LeafHRouter,
            },
            components: {
                ...renderMapping.components,
                Link: MuiLink,
            },
        }
        const mdHeadline = '# Headline 1'
        const {queryByText} = render(
            <BrowserRouter>
                <ContentLeavesProvider Renderer={ContentRendererMemo} renderMap={mappingsWithLink}>
                    <ViewerFromText
                        Viewer={ViewerContent}
                        processor={ContentParser}
                        textValue={mdHeadline}
                        onMount
                    />
                </ContentLeavesProvider>
            </BrowserRouter>,
        )
        expect(queryByText('Headline 1')).toBeInTheDocument()
    })

    it('Backwards-compatible deprecated Leafs aliases and mixed leaves/leafs interop', async() => {
        /* eslint-disable @typescript-eslint/no-deprecated */
        expect(LegacyLeafHRouter).toBe(LeafHRouter)
        expect(useContentLeafs).toBe(useContentLeaves)

        const LegacyConsumerProbe = ({testId}: { testId: string }) => {
            const {renderMap: legacyCtxMap} = useContentLeafs()
            const {renderMap: modernCtxMap} = useContentLeaves()
            return <span data-testid={testId}>
                {legacyCtxMap.leafs.heading && modernCtxMap.leaves.heading ? 'interop-ok' : 'fail'}
            </span>
        }

        const legacyMappings: typeof legacyRenderMapping = {
            ...legacyRenderMapping,
            leafs: {
                ...legacyRenderMapping.leafs,
                heading: LegacyLeafHRouter,
            },
            components: {
                ...legacyRenderMapping.components,
                Link: MuiLink,
            },
        }
        const mdHeadline = '# Legacy Headline'
        const {queryByText, getByTestId: getLegacyTestId} = render(
            <BrowserRouter>
                <ContentLeafsProvider Renderer={ContentRendererMemo} renderMap={legacyMappings}>
                    <LegacyConsumerProbe testId="probe-legacy"/>
                    <ViewerFromText
                        Viewer={ViewerContent}
                        processor={ContentParser}
                        textValue={mdHeadline}
                        onMount
                    />
                </ContentLeafsProvider>
            </BrowserRouter>,
        )
        // Also verify modern ContentLeavesProvider + modern renderMapping consumed by legacy useContentLeafs().renderMap.leafs
        const {getByTestId: getModernTestId} = render(
            <ContentLeavesProvider Renderer={ContentRendererMemo} renderMap={renderMapping}>
                <LegacyConsumerProbe testId="probe-modern"/>
            </ContentLeavesProvider>,
        )
        /* eslint-enable @typescript-eslint/no-deprecated */
        expect(queryByText('Legacy Headline')).toBeInTheDocument()
        expect(getLegacyTestId('probe-legacy')).toHaveTextContent('interop-ok')
        expect(getModernTestId('probe-modern')).toHaveTextContent('interop-ok')
    })
})
