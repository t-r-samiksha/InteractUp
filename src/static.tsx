// Used only while building: draws one page as plain HTML.
import { renderToString } from 'react-dom/server'
import App, { titles, warm } from './App'
export { titles }
export const draw = async (page: string) => { await warm(page); return renderToString(<App />) }
