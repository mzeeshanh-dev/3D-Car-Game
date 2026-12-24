import {openOffline} from './offline.ts'
import {landscape} from './ui/landscape.ts'
import {readSession} from './world/selection.ts'

// Choose the world before any module that derives tables from it loads.
globalThis.__shahrahWorld=readSession().world
landscape()
openOffline().then(()=>import('./main.js')).then(m=>m.launch()).catch(error=>{
  console.error(error)
  const load=document.getElementById('load'),text=document.getElementById('loadMessage')
  if(load)load.className='error'
  if(text)text.textContent='The game files could not be loaded. Check the connection and refresh.'
})
