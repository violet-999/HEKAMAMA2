export function triage(query: string) {
  const q = query.toLowerCase()
  if (q.includes('amaraso') || q.includes('birabaza')) return { level: 'red', text: 'Ibi bimenyetso bishobora kuba iby\'akaga. Jya kwa muganga ako kanya cyangwa uhamagare 912.' }
  return { level: 'green', text: 'Murakoze kubaza. Kurikirana uko wumva umeze. Niba hari ikibazo gikomeye, jya kwa muganga.' }
}