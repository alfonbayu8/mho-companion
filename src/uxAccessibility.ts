// Small pure rules shared by the shell, modal, and search; independently testable.
export function shellInset(height:number,visible=true){
 return visible&&Number.isFinite(height)?Math.max(0,Math.ceil(height)):0
}
export function shouldRestoreDialogFocus(input:{sameLocation:boolean;dialogReopened:boolean;otherModalBlocks:boolean;focusIsUnclaimed:boolean;openerUsable:boolean}){
 return input.sameLocation&&!input.dialogReopened&&!input.otherModalBlocks&&input.focusIsUnclaimed&&input.openerUsable
}
export function isPlainEnter(event:{key:string;isComposing?:boolean;keyCode?:number;altKey?:boolean;ctrlKey?:boolean;metaKey?:boolean;shiftKey?:boolean;repeat?:boolean}){
 return event.key==='Enter'&&!event.isComposing&&event.keyCode!==229&&!event.altKey&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.repeat
}
export function hasHorizontalOverflow(clientWidth:number,scrollWidth:number){
 return clientWidth>0&&scrollWidth-clientWidth>1
}

// Chromium search inputs may consume Escape before a native dialog cancel.
// Do not dismiss a dialog while the user's IME is handling composition.
export function shouldCloseOnEscape(event:{key:string;isComposing?:boolean;keyCode?:number;repeat?:boolean}){
 return event.key==='Escape'&&!event.isComposing&&event.keyCode!==229&&!event.repeat
}
