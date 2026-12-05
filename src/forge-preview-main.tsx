import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Forge, { type ForgeCategory, type ForgeProject, type ForgeTool } from './components/ui/forge-hardware-hero'

// A flat-colour placeholder "cut-out" so the demo doesn't need real product photography
const toolImage = (color: string, label: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><rect x='8' y='8' width='184' height='184' rx='18' fill='${color}'/><text x='100' y='108' font-family='sans-serif' font-size='16' fill='white' text-anchor='middle'>${label}</text></svg>`
  )}`

const boardImage = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1066'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#2a2420'/><stop offset='1' stop-color='#17130f'/></linearGradient></defs><rect width='1600' height='1066' fill='url(#g)'/></svg>`
)}`

const categories: Record< string, ForgeCategory > = {
  'power-tools': { label: 'Power tools', icon: 'drill', href: '#', blurb: 'Drills, drivers and saws for every build.' },
  measuring: { label: 'Measuring', icon: 'ruler', href: '#', blurb: 'Rulers, squares and levels that keep you honest.' },
  'hand-tools': { label: 'Hand tools', icon: 'wrench', href: '#', blurb: 'Hammers, wrenches and the rest of the basics.' },
  safety: { label: 'Safety', icon: 'glasses', href: '#', blurb: 'Glasses, gloves and hearing protection.' }
}

const tools: Record< string, ForgeTool > = {
  drill: { name: 'Cordless drill', category: 'power-tools', href: '#', box: [6, 10, 22, 22], image: toolImage('#FF814D', 'Drill') },
  hammer: { name: 'Claw hammer', category: 'hand-tools', href: '#', box: [32, 14, 18, 26], image: toolImage('#8C8C8C', 'Hammer') },
  ruler: { name: 'Steel ruler', category: 'measuring', href: '#', box: [54, 8, 30, 10], image: toolImage('#F2C14E', 'Ruler') },
  wrench: { name: 'Adjustable wrench', category: 'hand-tools', href: '#', box: [10, 46, 20, 16], image: toolImage('#5B8DEF', 'Wrench') },
  glasses: { name: 'Safety glasses', category: 'safety', href: '#', box: [36, 50, 16, 12], image: toolImage('#2EC4B6', 'Glasses') },
  scissors: { name: 'Shears', category: 'hand-tools', href: '#', box: [56, 42, 18, 20], image: toolImage('#E15554', 'Shears') }
}

const projects: ForgeProject[] = [
  { id: 'all', label: 'All tools', icon: 'layout-grid', tools: [], title: ['Every tool', 'in the shop,', 'one bench.'] },
  { id: 'shelving', label: 'Shelving', icon: 'panel-top', tools: ['drill', 'ruler', 'hammer'], title: ['Shelving that', 'holds its own', 'weight.'] },
  {
    id: 'repairs',
    label: 'Home repairs',
    icon: 'wrench',
    tools: ['wrench', 'hammer', 'glasses'],
    title: ['Fix it once,', 'fix it with the', 'right kit.']
  }
]

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Forge
      brand={{ name: 'Forge', href: '#' }}
      nav={{
        links: [
          { label: 'Shop', href: '#', menu: true },
          { label: 'Projects', href: '#' },
          { label: 'About', href: '#' }
        ],
        search: { action: '#', placeholder: 'Search tools' },
        account: { label: 'Account', href: '#' },
        cart: { label: 'Cart', href: '#' },
        frostAfter: 24
      }}
      copy={{
        eyebrow: 'Forge hardware',
        subtext: 'Pick a project and watch the exact tools you need lift off the bench. Everything else stays out of the way.',
        primary: { label: 'Shop the kit', href: '#' },
        secondary: { label: 'See all tools', href: '#' },
        picker: 'Pick a project',
        hint: 'Click a tool to add it',
        trust: ['Free shipping over $75', '2-year warranty', 'Real humans on support']
      }}
      categories={categories}
      categoryOrder={Object.keys(categories)}
      tools={tools}
      projects={projects}
      boardImage={{ large: boardImage, small: boardImage, width: 1600, height: 1066, alt: 'Workbench' }}
      splash={{ skipBelow: 0 }}
    />
  </StrictMode>,
)
