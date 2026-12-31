import { MuiLink } from '@content-ui/md-mui/MuiComponents/MuiLink'
import React, { useState } from 'react'
import { ContentLeavesProvider, ContentRendererMemo } from '@content-ui/react/ContentLeavesContext'
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { renderMapping } from '@content-ui/md-mui/LeavesMarkdown'
import { customTheme } from './theme.js'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.js'
import { CustomCodeMirror } from './components/CustomCodeMirror.js'

const rootElement = document.getElementById('root')!
const root = ReactDOM.createRoot(rootElement)

const themes = customTheme()

const contentUIMapping: typeof renderMapping = {
    ...renderMapping,
    leaves: {
        ...renderMapping.leaves,
    },
    components: {
        ...renderMapping.components,
        Code: CustomCodeMirror,
        Link: MuiLink,
    },
}

const Main = () => {
    const [theme, setTheme] = useState<'dark' | 'light'>(
        () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    )

    const toggleTheme = () => {
        setTheme(t => t === 'dark' ? 'light' : 'dark')
    }

    return <ThemeProvider theme={themes[theme]}>
        <CssBaseline/>
        <BrowserRouter>
            <ContentLeavesProvider
                Renderer={ContentRendererMemo}
                renderMap={contentUIMapping}
            >
                <App toggleTheme={toggleTheme}/>
            </ContentLeavesProvider>
        </BrowserRouter>
    </ThemeProvider>
}

root.render(
    <React.StrictMode>
        <StyledEngineProvider injectFirst>
            <Main/>
        </StyledEngineProvider>
    </React.StrictMode>,
)
