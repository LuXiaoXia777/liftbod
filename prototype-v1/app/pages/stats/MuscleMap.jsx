/** @jsx localizedElement */
import React from 'react';import{localizedElement}from'../../i18n.js';import{kgTo}from'../../engine.js';import{muscleNames}from'./stats-data.js';
export function MuscleMap({sex,back,values,onSelect,selected,regionLabels,unit="lb"}){
 const max=Math.max(1,...Object.values(values).map(v=>v.volume));
 const muscle=(name,path,mirror=false)=>{const count=values[name].volume; const label=regionLabels?.[name] || muscleNames[name]+'，训练总重量 '+kgTo(count,unit)+' '+unit;return <path d={path} transform={mirror?'translate(180 0) scale(-1 1)':undefined} fill={regionLabels && count ? "var(--lb-accent)" : count?`hsl(0 0% ${76-40*count/max}%)`:'#e0e0e0'} stroke={selected===name?'#191919':'#f8f8f8'} strokeWidth={selected===name?2:1.5} role="button" tabIndex={0} aria-label={label} onClick={()=>onSelect(name)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(name)}}}><title>{label}</title></path>};
 const pair=(name,path)=><>{muscle(name,path)}{muscle(name,path,true)}</>;
 return <svg className="stats-anatomy" viewBox="0 0 180 360" role="group" aria-label={back?'背面肌群图':'正面肌群图'}>
 <g transform={sex==="female"?"translate(9 0) scale(.9 1)":undefined}>
 <path fill="#ededed" stroke="#c2c2c2" d={sex==="female"?"M90 10C75 10 70 23 74 36L79 47V58C69 63 56 66 49 75C36 89 34 109 30 129L18 180L16 199L22 211L29 206L34 179L44 151L53 120L64 139L60 160C50 184 47 205 52 226L59 270L57 310L52 341Q60 350 75 343L78 306L84 265L90 235L96 265L102 306L105 343Q120 350 128 341L123 310L121 270L128 226C133 205 130 184 120 160L116 139L127 120L136 151L146 179L151 206L158 211L164 199L162 180L150 129C146 109 144 89 131 75C124 66 111 63 101 58V47L106 36C110 23 105 10 90 10Z":"M90 10C75 10 70 23 74 36L79 47V58C69 63 53 65 46 74C36 89 34 109 30 129L18 180L16 199L22 211L29 206L34 179L44 151L53 120L60 139L58 170C53 187 51 204 53 226L59 270L57 310L52 341Q60 350 75 343L78 306L84 265L90 235L96 265L102 306L105 343Q120 350 128 341L123 310L121 270L127 226C129 204 127 187 122 170L120 139L127 120L136 151L146 179L151 206L158 211L164 199L162 180L150 129C146 109 144 89 134 74C127 65 111 63 101 58V47L106 36C110 23 105 10 90 10Z"}/>
 {pair('Shoulders','M49 77Q57 69 66 73Q68 84 62 96L43 108Q39 94 49 77Z')}
 {back?<>
 {pair('Back','M80 60L89 72V113Q76 108 65 89L65 73Q74 68 80 60Z')}
 {pair('Back','M63 94Q73 113 88 116L86 163Q76 156 68 139Q60 122 63 94Z')}
 {pair('Triceps','M45 110L59 99Q60 121 49 143L40 151Q36 132 45 110Z')}
 {pair('Glutes','M64 167Q77 159 88 165L88 199Q72 213 59 199Q57 182 64 167Z')}
 {pair('Hamstrings','M58 205Q73 215 86 204Q83 238 73 264L65 270Q55 237 58 205Z')}
 {pair('Calves','M63 275Q71 267 77 274Q79 291 70 310L67 329L62 327L62 309Q56 291 63 275Z')}
 </>:<>
 {pair('Chest','M66 78Q77 73 89 81L88 108Q76 116 63 105L61 94Z')}
 {pair('Biceps','M46 111L58 101Q62 116 53 134Q47 144 41 144Q39 130 46 111Z')}
 {pair('Core','M73 115Q80 112 88 115V130H73Z')}{pair('Core','M73 133H88V148H72Z')}{pair('Core','M72 151H88V172L79 180L70 172Z')}
 {pair('Core','M63 114L69 119L67 153L72 177L62 169L59 139Z')}
 {pair('Quads','M62 185Q74 190 86 188Q86 220 78 244L70 265Q61 253 59 231Q53 205 62 185Z')}
 <path d="M64 276Q70 272 75 277L70 309L68 331L62 330L63 306Z M116 276Q110 272 105 277L110 309L112 331L118 330L117 306Z" fill="#e0e0e0" stroke="#f8f8f8"/>
 </>}
 </g></svg>
}
