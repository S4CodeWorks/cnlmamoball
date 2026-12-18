'use client';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
const assets = {
 home:'home', table:'table', more:'more', team:'team', dashboard:'dashboard', bracket:'bracket',
 add:'add',minus:'minus',image:'image',saved:'saved',settingsSun:'sun',settingsDevice:'settings',settingsLogout:'logout',
 registrationEdit:'edit',registrationTrash:'trash',matchAssist:'team',matchShare:'share',matchBell:'bell',matchBall:'ball',
 authMail:'email',authLock:'lock',authEye:'show',authEyeOff:'hide',authBack:'back',authLogin:'arrow',authAlert:'alert',
 authShield:'shield',authBell:'bell',authCheck:'check',libraryBall:'ball',search:'search',chevron:'down',user:'user',
 moon:'moon',menu:'more',arrow:'arrow',ticket:'cup',bookmark:'bookmark',rules:'rules',support:'support',
 settings:'settings',calendar:'calendar',check:'check',star:'bookmark',clock:'clock',trophy:'cup',eventArrow:'arrow',sun:'sun',
 eventTrophy:'cup',eventCheck:'check',eventClock:'clock',classificationBall:'ball',classificationBell:'bell',
 classificationShare:'share',classificationRules:'rules',classificationMenuDots:'more',classificationChevronUp:'down',
 searchClose:'close',searchNews:'news',searchShield:'shield',searchBack:'back',searchChevron:'right',searchAlert:'alert',
 feedbackProgress:'../feedback-progress',cookie:'../cookie',searchFilter:'../42-40229'
} as const;
export type CpmIconName = keyof typeof assets;
/** Original exported SVG silhouettes, retaining every path and contextual stroke. */
export function CpmIcon({ name, className = '' }: { name: CpmIconName; className?: string }) {
 return <span aria-hidden="true" className={'cpm-icon '+className} style={{ '--cpm-icon-url': 'url("/cpm-icons/caderno/'+assets[name]+'.svg")' } as CSSProperties} />;
}
export function CpmAction({ children, onClick, primary = false, type = 'button', disabled = false, busy = false, className = '' }: {
 children: ReactNode; onClick?: () => void; primary?: boolean; type?: 'button' | 'submit'; disabled?: boolean; busy?: boolean; className?: string;
}) {
 return <motion.button type={type} onClick={onClick} disabled={disabled || busy} aria-busy={busy || undefined} className={'cpm-button '+(primary?'cpm-button-primary':'cpm-button-text')+' '+className} whileTap={disabled || busy ? undefined : { scale: 0.98 }} transition={{ duration: 0.12 }}>{children}</motion.button>;
}
export function CpmPopover({ label, trigger, children, className = '', disabled = false, role = 'menu' }: {
 label: string; trigger: ReactNode; children: (close: () => void) => ReactNode; className?: string; disabled?: boolean; role?: 'menu' | 'listbox';
}) {
 const [open, setOpen] = useState(false);
 const root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), panel = useRef<HTMLDivElement>(null);
 const keyboardOpen = useRef(false), id = useId(), reduced = useReducedMotion();
 const close = () => { setOpen(false); };
 useEffect(() => {
  if (!open) { if (keyboardOpen.current) button.current?.focus(); return; }
  if (keyboardOpen.current) panel.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) { keyboardOpen.current=false; setOpen(false); } };
  const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); setOpen(false); button.current?.focus(); } };
  document.addEventListener('pointerdown', outside); document.addEventListener('keydown', escape);
  return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
 }, [open]);
 return <div className={'cpm-popover '+className} ref={root} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
  <motion.button type="button" ref={button} className={'cpm-popover-trigger'+(open?' is-open':'')} aria-label={label} aria-haspopup={role} aria-expanded={open} aria-controls={open?id:undefined} disabled={disabled}
   onClick={event => { keyboardOpen.current=event.detail===0; setOpen(value=>!value); }}
   onKeyDown={event => { if (event.key==='ArrowDown'||event.key==='ArrowUp') { event.preventDefault(); keyboardOpen.current=true;setOpen(true); } }} whileTap={{scale:0.98}}>{trigger}</motion.button>
  <AnimatePresence>{open&&<motion.div id={id} role={role} aria-label={label} ref={panel} className="cpm-popover-panel" initial={{opacity:0,y:reduced?0:-4}} animate={{opacity:1,y:0}} exit={{opacity:0,y:reduced?0:-2}} transition={{duration:0.12,ease:'easeOut'}}
   onKeyDown={event=>{
    if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
    event.preventDefault();const items=[...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];const at=items.indexOf(document.activeElement as HTMLButtonElement);
    const next=event.key==='Home'?0:event.key==='End'?items.length-1:(at+(event.key==='ArrowUp'?-1:1)+items.length)%items.length;items[next]?.focus();
   }}>{children(close)}</motion.div>}</AnimatePresence>
 </div>;
}
export function CpmMenuItem({icon,children,onClick}:{icon:CpmIconName;children:ReactNode;onClick:()=>void}) {
 return <button type="button" role="menuitem" className="cpm-menu-item" onClick={onClick}><span className="cpm-menu-icon"><CpmIcon name={icon}/></span><span className="cpm-menu-label">{children}</span></button>;
}
