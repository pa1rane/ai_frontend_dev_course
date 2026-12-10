import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({server:{host:'127.0.0.1',proxy:{'/api':'http://127.0.0.1:3001'}},base:'./',build:{rollupOptions:{input:Object.fromEntries(['index','starter','solution','sdk-chat'].map(name=>[name,fileURLToPath(new URL(name+'.html',import.meta.url))]))}}});
