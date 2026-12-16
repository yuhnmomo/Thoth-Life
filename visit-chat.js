// This log lives only in the current connection's DOM.
export function line(log,who,text){
 if(typeof text!=='string'||!text.trim()||text.length>80)return
 const row=document.createElement('p')
 const author=document.createElement('strong')
 author.textContent=who+'　'
 row.append(author,text);log.append(row)
 while(log.childElementCount>40)log.firstElementChild.remove()
 log.scrollTop=log.scrollHeight
}
