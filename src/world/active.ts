// The route tables, shader constants and worker geometry are all derived from
// the active world while modules load, so it is chosen once per page (ADR-002).
//   page:   boot.js sets globalThis.__shahrahWorld before importing the game
//   worker: the constructor's name option, readable synchronously
//   tests:  SHAHRAH_WORLD in the environment
import {worldById} from './registry.ts'
import type {World} from './types.ts'

function choice():string|undefined{
  const g=globalThis as any
  if(typeof g.__shahrahWorld==='string')return g.__shahrahWorld
  if(typeof g.name==='string'&&g.name.startsWith('world:'))return g.name.slice(6)
  return g.process?.env?.SHAHRAH_WORLD
}
export const world:World=worldById(choice())
export const original=world.id==='karakoram'
