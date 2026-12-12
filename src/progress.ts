import {ORDER} from './curriculum';
import {sanitizeReview,type ReviewState} from './review';
export type Progress={done:number[];checkpoint:Record<number,boolean>;quiz:Record<number,number>;notes:Record<number,string>;bookmarks:number[];current:number;theme:string;review:ReviewState};
export const defaults:Progress={done:[],checkpoint:{},quiz:{},notes:{},bookmarks:[],current:1,theme:'light',review:{}};
const chapterIds=(value:unknown)=>Array.isArray(value)?[...new Set(value.filter((id):id is number=>typeof id==='number'&&ORDER.includes(id)))]:[];
function fields<T>(value:unknown,isValid:(value:unknown)=>value is T):Record<number,T>{
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 return Object.fromEntries(Object.entries(value).filter(([key,val])=>ORDER.includes(Number(key))&&isValid(val)));
}
export function sanitizeProgress(value:unknown):Progress{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid progress');
 const v=value as Record<string,unknown>;
 if(!Array.isArray(v.done)||!v.notes||!v.quiz)throw Error('Invalid progress');
 return {done:chapterIds(v.done),bookmarks:chapterIds(v.bookmarks),checkpoint:fields(v.checkpoint,(x):x is boolean=>typeof x==='boolean'),notes:fields(v.notes,(x):x is string=>typeof x==='string'),quiz:fields(v.quiz,(x):x is number=>typeof x==='number'&&Number.isInteger(x)),current:typeof v.current==='number'&&ORDER.includes(v.current)?v.current:1,theme:v.theme==='dark'?'dark':'light',review:sanitizeReview(v.review)};
}
