'use client';
import { SITE_NAME } from '@/lib/brand';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '@/contexts/AppContext';
import { useData } from '@/contexts/DataContext';
import { CpmAction, CpmIcon, CpmPopover, type CpmIconName } from '@/components/ui/CpmUi';
import { Crest } from '@/components/ui/Crest';
import { HomeNews } from '@/components/ui/HomeNews';
import { fetchMatches, fetchStandings, fetchMatchesForCompetitions, type Competition } from '@/lib/db';
import { buildHomeFeed, type FeaturedMoment } from '@/lib/homeFeed';
import type { Match, Standing } from '@/lib/types';
import { matchDate } from '@/lib/matchDate';
export { matchDate } from '@/lib/matchDate';

interface Props { onNav:(page:string,param?:string|number|null,extra?:string|null)=>void; }
interface FeedData { matches:Match[]; standings:Standing[]; }
const EMPTY: FeedData = {matches:[],standings:[]};
function Team({id}:{id:string}) {
 const club=useData().clubById(id);
 const name=club?.nome || 'A definir';
 return <span className="cnl-side"><Crest id={id} size={100}/><span title={name} className={name.length>9?'long-name':''}>{name}</span></span>;
}

export function MatchPoster({match, onOpen}:{match:Match; onOpen?:()=>void}) {
 const planned=match.status==='agendado';
 const date=matchDate(match);
 const round=match.rodada ? match.rodada+'ª rodada' : match.stage || 'Partida';
 const detail=<>
   <Team id={match.home}/>
   <span className="cnl-score">
     <span>{round}</span>
     {planned ? <strong className="cnl-hour">{date.time}</strong> :
      <strong className={String(match.scoreH).length>1 || String(match.scoreA).length>1?'cnl-wide-score':''}>{match.scoreH??'–'} : {match.scoreA??'–'}</strong>}
     <span>{planned?date.short:match.is_wo?'W.O.':'Final'}</span>
     {onOpen?<span className="cnl-open">Ver partida <CpmIcon name="arrow"/></span>:<span className="cnl-when">{planned?'Horário de Brasília':date.short+' · '+date.time}</span>}
   </span>
   <Team id={match.away}/>
 </>;
 return onOpen ? <button type="button" className="cnl-poster" onClick={onOpen}>{detail}</button> : <div className="cnl-poster">{detail}</div>;
}

function Feature({moment,onNav}:{moment:FeaturedMoment;onNav:Props['onNav']}) {
 if(moment.kind==='none')return <FeatureState kind="empty" onRetry={()=>onNav('tournaments')}/>;
 return <MatchPoster match={moment.match} onOpen={()=>onNav('match',moment.match.id)}/>;
}
function FeatureState({kind,onRetry}:{kind:'loading'|'error'|'empty';onRetry:()=>void}) {
 return <article className="cpm-feature cpm-feature-neutral" aria-busy={kind==='loading'} aria-live="polite">
  <h2>{kind==='loading'?'Carregando destaque':kind==='error'?'Não foi possível carregar':'Ainda não há destaques'}</h2>
  {kind==='loading'?<div className="cpm-feature-skeleton"><div className="cpm-skeleton cpm-skeleton-title"/><div className="cpm-skeleton-match"><span className="cpm-skeleton"/><span className="cpm-skeleton"/><span className="cpm-skeleton"/></div></div>:<><div className="cpm-feature-feedback"><CpmIcon name={kind==='error'?'support':'calendar'}/><p>{kind==='error'?'Tente novamente para acompanhar jogos e novidades.':'Os próximos jogos e as novidades da competição aparecerão aqui.'}</p></div><div className="cpm-feature-divider"/><CpmAction primary={kind==='error'} onClick={onRetry}>{kind==='error'?'Tentar novamente':'Ver competições'}</CpmAction></>}
 </article>;
}
function ListFeedback({label,icon}:{label:string;icon:CpmIconName}) {
 return <div className="cpm-list-feedback"><span className="cpm-feedback-symbol"><CpmIcon name={icon}/></span><p>{label}</p></div>;
}
function MatchList({title,more,matches,result,onNav,competitionId,showCompTag,loading,error}:{title:string;more:string;matches:Match[];result:boolean;onNav:Props['onNav'];competitionId:string|null;showCompTag:boolean;loading:boolean;error:boolean}) {
 const {clubById,competitions}=useData();
 return <section aria-label={title}>
  <div className="cnl-head"><h2>{title}</h2><button type="button" aria-label={more} onClick={()=>onNav('jogos',competitionId,result?'resultados':'proximos')}>Todos <CpmIcon name="arrow"/></button></div>
  <div aria-busy={loading}>{loading?[0,1].map(i=><div key={i} className="cpm-list-skeleton"/>):matches.length?matches.slice(0,3).map((match,i)=>{
   const date=matchDate(match),home=clubById(match.home),away=clubById(match.away);
   const day=!result&&(!i||date.short!==matchDate(matches[i-1]).short);
   return <div key={match.id}>
    {(day||showCompTag)&&<p className="cnl-date">{day&&((date.weekday?date.weekday.replace('-feira','')+', ':'')+date.short)}{day&&showCompTag?' · ':''}{showCompTag&&competitions.find(c=>c.id===match.competition_id)?.nome}</p>}
    <button type="button" aria-label={[(home?.nome||'Mandante'),result?(match.scoreH??'–')+' a '+(match.scoreA??'–'):'contra',away?.nome||'Visitante',match.is_wo?'W.O.':result?'':date.short+' '+date.time].join(' ')} className="cnl-fixture" onClick={()=>onNav('match',match.id)}>
     <span>{home?.nome||'A definir'}<Crest id={match.home}/></span>
     <strong className={result?'':'time'}>{result?(match.scoreH??'–')+' : '+(match.scoreA??'–'):date.time}{match.is_wo&&<small>W.O.</small>}</strong>
     <span><Crest id={match.away}/>{away?.nome||'A definir'}</span>
    </button>
   </div>;
  }):<ListFeedback icon={error?'support':result?'check':'calendar'} label={error?'Jogos indisponíveis.':result?'Sem resultados publicados':'Sem jogos agendados'}/>}</div>
 </section>;
}
function StandingsMini({standings,competition,onNav,loading,error}:{standings:Standing[];competition:Competition|undefined;onNav:Props['onNav'];loading:boolean;error:boolean}) {
 const {clubById}=useData();
 return <section className="cnl-mini" aria-label="Classificação" aria-busy={loading}>
  <div className="cnl-head"><h2>Classificação</h2><button onClick={()=>onNav('tournaments',competition?.id??null)}>Completa <CpmIcon name="arrow"/></button></div>
  <div className="cnl-rank"><span/><span>Clube</span><span>J</span><span>V</span><span>SG</span><span>Pts</span></div>
  {loading?<div className="cpm-list-skeleton"/>:standings.length?standings.slice(0,4).map((row,i)=><button type="button" key={row.club} className="cnl-rank" onClick={()=>onNav('club',row.club)} aria-label={(i+1)+'º, '+(clubById(row.club)?.nome||'Clube')+', '+row.P+' pontos'}>
   <span>{i+1}</span><span><Crest id={row.club} size={34}/>{clubById(row.club)?.nome||'Clube'}</span><span>{row.J}</span><span>{row.V}</span><span>{row.SG>0?'+':''}{row.SG}</span><strong>{row.P}</strong>
  </button>):<ListFeedback icon={error?'support':'trophy'} label={error?'Classificação indisponível.':'Classificação ainda não publicada.'}/>}
  <button className="cnl-next" onClick={()=>onNav('tournaments',competition?.id??null,'artilharia')}>Ver artilharia <CpmIcon name="arrow"/></button>
 </section>;
}
export function HomeScreen({onNav}:Props) {
 const {favComps,toggleFavComp}=useApp();
 const data=useData();
 const {competitions,activeComp}=data;
 const favIds=useMemo(()=>[...favComps].filter(id=>competitions.some(c=>c.id===id)),[favComps,competitions]);

 const [selection,setSelection]=useState<string|null>(null),[retry,setRetry]=useState(0);
 const selectedId=competitions.some(c=>c.id===selection)?selection:activeComp?.id??competitions[0]?.id??null;
 const hasFavorites=selection===null&&favIds.length>0;
 const isActive=selectedId===activeComp?.id;
 const key=(hasFavorites?'favorites:'+favIds.join(','):'competition:'+selectedId)+':'+retry;
 const [resource,setResource]=useState<{key:string;data:FeedData;error:string|null}|null>(null);
 const needsFetch=hasFavorites||(!isActive&&selectedId!==null);
 useEffect(()=>{
  if(!needsFetch)return;
  let cancelled=false;
  const timer=setTimeout(()=>{if(!cancelled){cancelled=true;setResource({key,data:EMPTY,error:'Não foi possível carregar.'});}},12000);
  const query=hasFavorites?Promise.all([fetchMatchesForCompetitions(favIds),fetchStandings(favIds[0])]):Promise.all([fetchMatches(selectedId!),fetchStandings(selectedId!)]);
  query.then(([matches,standings])=>{if(!cancelled)setResource({key,data:{matches,standings},error:null});}).catch(()=>{if(!cancelled)setResource({key,data:EMPTY,error:'Não foi possível carregar.'});}).finally(()=>clearTimeout(timer));
  return()=>{cancelled=true;clearTimeout(timer);};
  // key captures the actual ordered competition IDs and retry attempt.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[key,needsFetch]);
 const current=resource?.key===key?resource:null;
 const loading=data.initialLoad||(needsFetch&&!current);
 const error=data.error||(needsFetch?current?.error:null);
 const feedData=needsFetch?current?.data??EMPTY:{matches:data.matches,standings:data.standings};
 const feed=useMemo(()=>buildHomeFeed({competitions,matches:feedData.matches}),[competitions,feedData.matches]);
 const competition=competitions.find(c=>c.id===(hasFavorites?favIds[0]:selectedId));
 const retryLoad=()=>{if(needsFetch)setRetry(value=>value+1);if(data.error||!needsFetch)data.refresh();};
 const featureKey=loading?'loading':error?'error':feed.featured.kind==='none'?'empty':feed.featured.kind+':'+feed.featured.match.id;
 return <div className="cnl-home">
  <h1 className="cpm-sr-only">Jogos, resultados e classificação da {SITE_NAME}</h1>
  <div className="cnl-league">
   <CpmPopover label="Selecionar competição" className="cpm-competition-selector" disabled={!competitions.length} role="listbox" trigger={<><CpmIcon name="trophy"/><span>{hasFavorites?'Competições salvas':competition?<>{competition.nome} <em>{competition.edicao}</em></>:loading?'Carregando competições':'Sem competições'}</span><CpmIcon name="chevron"/></>}>{close=><>{favIds.length>0&&<button role="option" aria-selected={hasFavorites} className="cpm-competition-option" onClick={()=>{setSelection(null);close()}}>Competições salvas</button>}{competitions.map(c=><button type="button" role="option" aria-selected={!hasFavorites&&c.id===selectedId} key={c.id} className={'cpm-competition-option'+(!hasFavorites&&c.id===selectedId?' is-selected':'')} onClick={()=>{setSelection(c.id);close();}}><span className="cpm-menu-icon"><CpmIcon name="trophy"/></span><span>{c.nome} {c.edicao}</span>{!hasFavorites&&c.id===selectedId&&<CpmIcon name="check"/>}</button>)}</>}</CpmPopover>
   {hasFavorites?<button className="cnl-mark" aria-label="Ver salvos" onClick={()=>onNav('saved')}><CpmIcon name="saved"/></button>:<button className="cnl-mark" disabled={!selectedId} aria-label="Salvar competição" aria-pressed={!!selectedId&&favComps.has(selectedId)} onClick={()=>{if(selectedId){setSelection(selectedId);toggleFavComp(selectedId);}}}><CpmIcon name={selectedId&&favComps.has(selectedId)?'saved':'bookmark'}/></button>}
  </div>
  <div className="cnl-banner"><AnimatePresence mode="wait" initial={false}><motion.div key={featureKey} className="cnl-feature-slot" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:0.12}}>{loading?<FeatureState kind="loading" onRetry={retryLoad}/>:error?<FeatureState kind="error" onRetry={retryLoad}/>:<Feature moment={feed.featured} onNav={onNav}/>}</motion.div></AnimatePresence>
  </div>
  <div className="cnl-columns"><div className="cnl-lists"><MatchList title="Próximos jogos" more="Ver jogos" matches={feed.upcoming} result={false} onNav={onNav} competitionId={hasFavorites?null:selectedId} showCompTag={favIds.length>1} loading={loading} error={Boolean(error)}/><MatchList title="Resultados" more="Ver histórico" matches={feed.recent} result onNav={onNav} competitionId={hasFavorites?null:selectedId} showCompTag={favIds.length>1} loading={loading} error={Boolean(error)}/></div>
  <StandingsMini standings={feedData.standings} competition={competition} onNav={onNav} loading={loading} error={Boolean(error)}/></div>
  <HomeNews news={data.news} onNav={onNav}/>
 </div>;
}
