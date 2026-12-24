import {world} from './active.ts'
/** Local storage name. Records that depend on the route get one per world. */
export const storageKey=(name:string,perWorld=false)=>'shahrah-'+name+(perWorld?'-'+world.id:'')
