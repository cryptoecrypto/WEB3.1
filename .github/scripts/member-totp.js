function createMemberTotp(api, byId, onVerified, restartGoogle) {
  const loginBox=byId('box'), message=byId('msg');
  let challenge='', loginForm=null, challengeBusy=false, currentId='', settings=null, epoch=0;
  const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
  const button=(text)=>{const e=make('button',text);e.type='button';return e;};
  const status=(text)=>{const e=make('p',text);e.setAttribute('role','status');return e;};

  function errorText(error,verification) {
    if(error.code==='TOTP_REAUTH_REQUIRED')return 'Saia e entre de novo com o Google antes de configurar esta proteção.';
    if(error.status===429)return 'Limite de tentativas atingido. Aguarde e tente novamente.';
    if(error.status===401||error.status===403||error.status===400)
      return verification?'Código não aceito ou verificação expirada. Tente um código atual ou volte ao login Google.':'Não foi possível confirmar o código. Confira o app e tente novamente.';
    return 'Não foi possível concluir a verificação. Tente novamente.';
  }
  function codeInput(id,numeric) {
    const i=make('input');i.id=id;i.type='text';i.autocomplete='one-time-code';i.required=true;i.spellcheck=false;i.maxLength=numeric?6:32;
    i.setAttribute('autocapitalize','off');
    if(numeric){i.inputMode='numeric';i.pattern='[0-9]{6}';}
    return i;
  }
  function clearChallenge(){
    challenge='';challengeBusy=false;
    if(loginForm){loginForm.querySelector('input').value='';loginForm.remove();loginForm=null;}
  }
  function showChallenge(value) {
    clearChallenge();
    if(typeof value!=='string'||value.length<16||value.length>256)throw Error('Verificação indisponível.');
    challenge=value;
    byId('google').replaceChildren();
    byId('retry').hidden=true;
    message.textContent='Confirme a segunda etapa para entrar na Colmeia.';
    const form=make('form');form.id='crypy-totp-challenge';
    const label=make('label','Código do Authenticator ou código de recuperação');label.htmlFor='crypy-totp-login-code';
    const input=codeInput(label.htmlFor,false);
    const verify=make('button','Confirmar e entrar');verify.type='submit';
    const restart=button('Voltar ao login Google');restart.onclick=restartGoogle;
    const result=status('');
    form.append(label,input,verify,restart,result);
    loginBox.append(form);loginForm=form;input.focus();
    form.onsubmit=async event=>{
      event.preventDefault();
      const attempt=challenge, code=input.value.trim();
      if(!attempt||!code||challengeBusy)return;
      challengeBusy=true;verify.disabled=true;restart.disabled=true;input.value='';
      result.textContent='Conferindo o código…';
      try {
        const data=await api('totp',{action:'verify',challenge:attempt,code});
        if(challenge!==attempt)return;
        if(!data?.member || !(Number(data.until)>Date.now()))throw Error('Sessão não confirmada.');
        onVerified(data);
        clearChallenge();
      } catch(error){if(challenge===attempt){result.textContent=errorText(error,true);input.focus();}}
      finally{if(challenge===attempt){challengeBusy=false;verify.disabled=false;restart.disabled=false;}}
    };
  }
  function settingPanel(enabled,expected) {
    const target=document.querySelector('#red-configuration > .box-body');
    if(!target||expected!==epoch)return;
    const section=make('details');section.id='crypy-totp-settings';
    const summary=make('summary','Google Authenticator');
    const content=make('div');content.className='crypy-totp-controls';
    section.append(summary,content);target.append(section);settings=section;
    let req=0,busy=false;
    function render(active){
      enabled=active;content.replaceChildren();const hint=status(active?'Verificação em duas etapas ativada.':'Opcional. Ative para confirmar os próximos logins com um código extra.');
      if(active) {
        const form=make('form'), label=make('label','Código atual para desativar');label.htmlFor='crypy-totp-disable-code';
        const input=codeInput(label.htmlFor,false), disable=make('button','Desativar segunda etapa');
        disable.type='submit';form.append(label,input,disable);content.append(hint,form);
        form.onsubmit=async e=>{e.preventDefault();if(busy)return;const id=++req;busy=true;disable.disabled=true;
          const code=input.value.trim();input.value='';
          try{const v=await api('totp',{action:'disable',code});if(req===id&&epoch===expected){if(v.enabled!==false)throw Error();render(false);}}
          catch(error){if(req===id&&epoch===expected)hint.textContent=errorText(error,false);}
          finally{if(req===id){busy=false;disable.disabled=false;}}
        };
        return;
      }
      const generate=button('Gerar chave aleatória'), pair=make('div');
      content.append(hint,generate,pair);
      generate.onclick=async()=>{
        if(busy)return;
        const id=++req;busy=true;generate.disabled=true;pair.replaceChildren();
        hint.textContent='Gerando uma chave nova…';
        try{
          const v=await api('totp',{action:'begin'});
          if(req!==id||epoch!==expected||!section.open)return;
          if(typeof v.secret!=='string'||!/^[A-Z2-7]{16,128}$/.test(v.secret))throw Error();
          generate.textContent='Gerar outra chave';
          hint.textContent='Cadastre só a chave abaixo. Se gerar outra, esta deixa de valer.';
          const form=make('form'), instruction=make('p','No Google Authenticator, escolha Inserir chave de configuração, dê o nome Colmeia e selecione Baseada no tempo. Nunca compartilhe a chave.');
          const key=make('code',v.secret);key.className='crypy-totp-secret';
          const label=make('label','Primeiro código de seis dígitos');label.htmlFor='crypy-totp-activate-code';
          const input=codeInput(label.htmlFor,true), confirm=make('button','Confirmar e ativar');
          confirm.type='submit';form.append(instruction,key,label,input,confirm);pair.append(form);
          form.onsubmit=async e=>{e.preventDefault();if(busy)return;const id=++req;busy=true;confirm.disabled=true;generate.disabled=true;
            const code=input.value.trim();input.value='';
            try{
              const answer=await api('totp',{action:'confirm',code});
              if(epoch!==expected||req!==id)return;
              if(answer.enabled!==true)throw Error();
              render(true);const values=Array.isArray(answer.recoveryCodes)?answer.recoveryCodes:[];
              if(values.length){
                const codes=make('div');codes.className='crypy-totp-recovery';
                codes.append(make('p','Guarde os códigos de recuperação em local seguro. Cada código só pode ser usado uma vez e esta lista só aparece agora.'));
                const list=make('ul');
                for(const text of values)if(typeof text==='string')list.append(make('li',text));
                codes.append(list);content.prepend(codes);
              }
            }catch(error){if(req===id&&epoch===expected){hint.textContent=errorText(error,false);input.focus();}}
            finally{if(req===id){busy=false;confirm.disabled=false;generate.disabled=false;}}
          };
        }catch(error){if(req===id&&epoch===expected)hint.textContent=errorText(error,false);}
        finally{if(req===id){busy=false;generate.disabled=false;}}
      };
    }
    render(enabled);
    section.addEventListener('toggle',()=>{if(!section.open&&!busy){++req;render(enabled);}});
  }
  async function syncSettings(member) {
    const id=member?.id||'';
    if(currentId===id)return;
    currentId=id;const expected=++epoch;settings?.remove();settings=null;
    if(!id||window.top!==window.self)return;
    if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
    if(expected!==epoch)return;
    try{
      const data=await api('totp',{action:'status'});
      if(data?.available===true && expected===epoch)settingPanel(data.enabled===true,expected);
    }catch{/* The current production login remains usable when the pilot route is absent. */}
  }
  return {showChallenge,clearChallenge,syncSettings};
}
