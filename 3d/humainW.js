/* Calcule les personnages détaillés à côté de la page (voir demande dans humain.js). */
import{lit,brut,serre}from'./humain.js?v=616903f7';import{Q}from'./matieres.js?v=616903f7';
onmessage=async({data:{id,nom,p,qui,lod}})=>{try{Q.lod=lod;const L=serre(brut(await lit(nom),p,nom,qui)),t=new Set;/* seuls les cheveux, tout neufs, sont cédés sans copie ; le reste peut appartenir au fichier gardé en mémoire */for(const g of L)if(g.nom.startsWith('poil')){for(const a of g.A)t.add(a[1].buffer);t.add(g.I.buffer)}postMessage({id,L},[...t])}catch(e){postMessage({id,e:String(e)})}};
