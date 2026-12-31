import './servis-zili.css';
import {h} from '../../src/ui/dom';
import durur from '../../assets/sef/nesneler/servis-zili.webp?url';
import basili from '../../assets/sef/nesneler/servis-zili-basik.webp?url';

/** Bütün tezgâhların tek servis zili: basınca topuzu iner. Düğmenin içine konur. */
export const servisZili=()=>h('span.sz',{'aria-hidden':'true'},
  h('img.sz-durur',{src:durur,alt:'',draggable:'false'}),h('img.sz-basili',{src:basili,alt:'',draggable:'false'}));
