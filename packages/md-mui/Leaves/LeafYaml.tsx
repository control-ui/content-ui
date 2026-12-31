import { useSettings } from '@content-ui/react/LeafSettings'
import type { RootContent } from 'mdast'
import { FC, useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import YAML from 'yaml'
import IcDataObject from '@mui/icons-material/DataObject'
import IcView from '@mui/icons-material/Visibility'
import IcViewOff from '@mui/icons-material/VisibilityOff'
import Button from '@mui/material/Button'
import Collapse from '@mui/material/Collapse'
import { ContentLeafProps, ContentLeavesPropsMapping, useContentLeaves } from '@content-ui/react/ContentLeavesContext'
import type { MuiContentRenderComponents } from '@content-ui/md-mui/LeavesComponents'

export const LeafYaml: FC<ContentLeafProps<'yaml'> & { dense?: boolean }> = ({child, dense}) => {
    const [showData, setShowData] = useState(false)
    const {fmHide} = useSettings()
    const {renderMap: {components}} = useContentLeaves<RootContent, ContentLeavesPropsMapping, MuiContentRenderComponents>()

    const parsedData = useMemo(() => {
        if(!child || ((child.value?.trim() || '') === '')) return undefined
        try {
            return YAML.parse(child.value, {prettyErrors: true})
        } catch(e) {
            console.error('yaml error', child, e)
            return undefined
        }
    }, [child])

    if(
        (
            typeof fmHide === 'string' ?
                fmHide === 'always' ||
                (fmHide === 'first' && child.position?.start?.line === 1) : false
        )
        || (
            typeof fmHide === 'function' ? fmHide(child) : false
        )
    ) return null

    const Code = components?.Code

    return <Box mt={1} mb={2}>
        <Button
            startIcon={showData ? <IcViewOff/> : <IcView/>}
            endIcon={<IcDataObject/>}
            onClick={() => setShowData(s => !s)}
            size={'small'} variant={'outlined'} color={parsedData ? 'secondary' : 'error'}
        >Inline Data</Button>

        <Collapse in={showData} mountOnEnter>
            <Box mt={1}>
                {Code ?
                    <Code
                        value={child.value}
                        lang={'yaml'}
                        dense={dense}
                    /> :
                    <pre><code>{child.value}</code></pre>}
            </Box>
        </Collapse>
    </Box>
}
