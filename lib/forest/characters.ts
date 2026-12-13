export const CHARACTERS = {
  an:{ name:'Minh An', description:'Nam · Thám hiểm', hair:'#5d3629', jacket:'#2f856d', trim:'#f58a4b', pack:'#b88451', shoes:'#875835' },
  vy:{ name:'Thảo Vy', description:'Nữ · Sinh thái', hair:'#714339', jacket:'#49a09d', trim:'#f4ebd0', pack:'#d5c28b', shoes:'#367f79' },
  bao:{ name:'Gia Bảo', description:'Nam · Kỹ thuật', hair:'#302d35', jacket:'#e5a93c', trim:'#ffe5a6', pack:'#414e62', shoes:'#424d63' },
  linh:{ name:'Khánh Linh', description:'Nữ · Quan trắc', hair:'#503630', jacket:'#d46a57', trim:'#f3dfa8', pack:'#638272', shoes:'#85534c' },
} as const;

export type CharacterId=keyof typeof CHARACTERS;
export const characterIds=['an','vy','bao','linh'] as const;
export const skinTones=['#efbc95','#c88056','#a36649'] as const;

export function isCharacterId(value:unknown):value is CharacterId {
  return characterIds.some(id=>id===value);
}

export function currentCharacter(run:{character?:CharacterId;hair:number}):CharacterId {
  return run.character??(run.hair===1?'vy':'an');
}
