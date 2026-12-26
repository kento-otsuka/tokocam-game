// Bust of Okuma Shigenobu and the stone with the university's founding principles. Sizes in metres, estimated from photographs.
// Origin: ground between the two; front faces +Z.
export function okuma(T,M){
  const G=new T.Group,add=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
  // tapered block with uv in metres
  const block=(w,h,d,t)=>{const p=[],u=[],ix=[],W=w/2,D=d/2,a=W-t,b=D-t,f=(A,B,C,E,l,k)=>{const i=p.length/3;p.push(...A,...B,...C,...E);u.push(0,0,l,0,l,k,0,k);ix.push(i,i+1,i+2,i,i+2,i+3)},
    L=[[-W,0,D],[W,0,D],[W,0,-D],[-W,0,-D]],H=[[-a,h,b],[a,h,b],[a,h,-b],[-a,h,-b]];for(let k=0;k<4;k++){const n=(k+1)%4;f(L[k],L[n],H[n],H[k],k%2?d:w,h)}f(H[0],H[1],H[2],H[3],w,d);
    const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
  const xb=-1.12,xs=.98;
  add(block(1.42,.2,1.3,.02),M.granBase,xb,0,0);add(block(1.08,1.72,.98,.035),M.granite,xb,.2,0);add(new T.BoxGeometry(.17,.6,.03),M.plaque,xb,1.36,.468);
  add(block(2.2,.2,1.0,.02),M.granBase,xs,0,0);add(block(1.66,1.56,.56,.03),M.granite,xs,.2,0);
  const fr=add(new T.BoxGeometry(1.24,.64,.03),M.plaque,xs,1.2,.262);fr.rotation.x=-.019;const pl=add(new T.PlaneGeometry(1.17,.57),M.plate,xs,1.2,.281);pl.rotation.x=-.019;

  const bust=new T.Group();
  bust.position.set(xb,1.92,0);
  G.add(bust);
  const bronze=M.bronzeDark.clone();
  bronze.vertexColors=true;
  function put(g,m=M.bronzeDark){
    const o=new T.Mesh(g,m);
    o.castShadow=o.receiveShadow=true;
    bust.add(o);
    return o;
  }
  const {sin,cos,abs,PI,exp}=Math;
  const bell=(x,w)=>exp(-.5*(x/w)**2);
  const sat=x=>Math.max(0,Math.min(1,x));
  // Closed rings share vertices across the back seam. Concentrate samples
  // on the anterior half where a few millimetres separate adjacent creases.
  function loft(front,back,rows,sample){
    const n=front+back,p=[],colors=[],indices=[];
    rows.forEach((row,j)=>{
      for(let i=0;i<n;i++){
        const a=PI*(i<front?i/front-.5:.5+(i-front)/back);
        const [x,y,z,t=1]=sample(row,sin(a),cos(a),a);
        p.push(x,y,z);
        colors.push(t,t,t);
        if(j){
          const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;
          indices.push(k,l,k+n,k+n,l,l+n);
        }
      }
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return put(g,bronze);
  }
  // Height, half breadth, anterior and posterior limits in metres.
  const skull=[
    [.466,.002,.094,.09],[.469,.032,.127,.047],[.478,.055,.145,.01],
    [.493,.074,.15,-.024],[.515,.092,.148,-.057],[.54,.099,.151,-.078],
    [.57,.102,.148,-.092],[.605,.113,.143,-.106],[.624,.114,.141,-.111],
    [.648,.109,.139,-.114],[.673,.108,.144,-.115],[.704,.111,.14,-.112],
    [.741,.108,.13,-.105],[.773,.089,.109,-.082],[.793,.045,.062,-.04]
  ];
  function section(y){
    const j=skull.findIndex(r=>r[0]>=y);
    if(j<=0)return skull[j===0?0:skull.length-1];
    const a=skull[j-1],b=skull[j];
    return a.map((v,i)=>v+(b[i]-v)*(y-a[0])/(b[0]-a[0]));
  }
  const levels=[.466,.469,.473,.478,.484,.49,.496,.502,.508];
  for(let i=0;i<=54;i++) levels.push(.512+.003*i);
  levels.push(.68,.686,.693,.7,.707,.714,.722,.733,.748,.765,.78,.793);
  loft(66,20,levels,(h,u,v,a)=>{
    const [,width,f,b]=section(h);
    const x=width*u,X=abs(x),side=Math.sign(x);
    const y=h+.002*sin(12*a)*bell(h-.59,.09)-.0015*u;
    const grain=.00032*sin(321*x+157*h)*cos(451*h-85*x)+.00016*sin(971*h+53*a);
    let z=(f+b)/2+(f-b)/2*v+grain;
    let tone=1+grain*105;
    if(v>0){
      // Flatten the facial plane, retaining the turn at the temples.
      const mask=sat(v*2.4)*sat((h-.466)/.026);
      const H=h+.0017*u+.0009*sin(39*x);
      const g=(cx,cy,w,r)=>bell(X-cx,w)*bell(H-cy,r);
      let d=.024*u*u*v;
      d+=.016*g(.073,.607,.024,.021)-.014*g(.079,.563,.018,.023);
      d+=.008*g(.071,.534,.017,.023)-.006*g(.094,.654,.013,.022);
      // Supraorbital arch, hood, palpebral fissure and lower lid bag.
      const q=(X-.044)/.033;
      const lid=.644-.004*q-.0025*q*q+.001*side;
      const eye=exp(-.7*q**4),line=eye*bell(H-lid,.0026);
      d+=.015*g(.044,.672-.009*q*q,.034,.012);
      d-=.018*g(.045,.644,.029,.016);
      d+=eye*(.009*bell(H-lid-.006,.005)-.004*bell(H-lid-.013,.003)
              +.006*bell(H-lid+.005,.004));
      d-=.006*line;
      d+=.006*g(.046,lid-.014,.026,.006)-.004*g(.044,lid-.022,.027,.004);
      d-=.003*g(.084,.637-.45*(X-.075),.012,.0028);
      d-=.003*g(.012,.678,.003,.011);
      for(const level of [.69,.704]) d-=.0016*g(.026,level+.003*cos(68*x),.049,.0028);
      // Radix, straight dorsum, rounded tip and alar cartilages.
      d+=(.018+.020*sat((.665-H)/.065))*bell(x,.012+.004*sat((.65-H)/.05))
        *sat((.69-H)/.024)*sat((H-.583)/.019);
      d+=.013*g(0,.601,.016,.011)+.019*g(.022,.596,.009,.008);
      const nostril=g(.018,.589+.13*(X-.018),.007,.003);
      d-=.011*nostril+.005*g(.032,.595,.004,.009);
      // Muzzle and descending cheek crease, then the return into the jowl.
      const fold=.03+.033*sat((.598-H)/.079)**.72;
      const crease=g(fold,.562,.004,.031);
      d+=.008*g(.018,.564,.024,.022)+.003*g(.009,.571,.004,.01);
      d+=.008*g(fold+.012,.568,.01,.026)-.007*crease;
      const m=X/.05,lip=.553-.017*m*m-.002*bell(x,.006)+.0015*side*m;
      const span=exp(-.55*m**6),split=span*bell(H-lip,.0023);
      d+=span*(.005*bell(H-lip-.005,.005)+.006*bell(H-lip+.007,.005));
      d-=.005*split+.006*g(.05,.535,.005,.008);
      d-=.006*g(.006,.533-.006*m*m,.028,.005);
      d+=.013*g(.018,.504,.029,.016)-.004*g(.049,.518,.006,.014);
      z+=mask*d;
      tone+=mask*(.12*eye*bell(H-lid-.006,.004)-.77*line-.56*nostril
        -.6*split-.29*crease-.17*g(.045,.644,.03,.018)+.11*g(.073,.61,.02,.017));
    }
    return [x*(1+.017*u)+grain*u,y,z,Math.max(.24,tone)];
  });
  // Auricle, from the attachment behind the helix into the concha.
  for(const s of [-1,1]){
    loft(11,11,[[.56,-.022],[.91,-.012],[1,0],[.93,.009],[.8,.011],
      [.69,.002],[.56,.006],[.42,.004],[.26,-.004],[.01,-.007]],([r,d],u,v)=>{
      const dy=r*v,across=-s*r*u*(.025+.005*dy)+.005*dy;
      const depth=d+.008*bell(dy+.73,.21);
      return [s*(.112+.72*across+.694*depth),.602+.049*dy+s*.002,
        .022-.694*across+.72*depth,.86+17*d];
    });
  }
  loft(26,12,[.345,.38,.407,.427,.45,.471,.495,.525,.549],(y,u,v)=>{
    const tendon=bell(abs(u)-(.36+2.9*(y-.38)),.113)*Math.max(v,0);
    const r=.078+.012*bell(y-.35,.04)+.014*tendon;
    return [r*u,y,.009+v*(r+.012)+.009*bell(u,.15)*Math.max(v,0),.91+.24*tendon];
  });
  loft(24,12,[[.36,.106],[.39,.099],[.446,.091],[.45,.089],[.449,.078]],([y,r],u,v)=>{
    const notch=bell(u,.31)*Math.max(v,0);
    return [r*u,y-.044*notch,.006+r*1.13*v,1-.21*notch];
  });
  // Broad shoulders, flat cut and soft pleats gathered under the stole.
  const gown=[[0,.252,.139],[.008,.266,.15],[.023,.268,.151],[.06,.271,.155],
    [.108,.277,.16],[.151,.283,.163],[.19,.29,.164],[.226,.298,.16],
    [.26,.301,.154],[.289,.297,.144],[.31,.287,.135],[.328,.269,.129],
    [.342,.241,.123],[.356,.206,.117],[.37,.17,.11],[.386,.142,.103],
    [.405,.119,.097],[.425,.099,.089],[.438,.078,.074]];
  loft(66,24,gown,([y,w,r],u,v,a)=>{
    const power=t=>Math.sign(t)*abs(t)**.79;
    const x=w*power(u),X=abs(x);
    let z=r*power(v)-.009,t=1;
    const edge=.009+.112*sat((y-.18)/.25)**1.3;
    const drape=X+.014*sin(8*y+2*x)+.026*sat((y-.27)/.12);
    const pleat=bell(drape-.187,.009)+.85*bell(drape-.224,.011)+.66*bell(drape-.263,.009);
    if(v>0){
      const outside=sat((X-edge-.095)/.039),inside=sat((edge-X)/.012);
      const seam=bell(X-edge,.009),hem=bell(X-edge-.13,.008);
      z+=sat(v*3)*(.004*seam-.009*inside+.004*hem
        +outside*(.01*sin(126*drape+sin(13*y))-.014*pleat)+.002*cos(49*x+8*y));
      t+=.14*seam-.17*inside-.25*outside*pleat;
    }else z+=.006*sin(19*a+4*y)*v;
    return [x,y,z,t];
  });
  // Follow each lapel from the centre opening up to the collar.
  for(const s of [-1,1]){
    const p=[],ix=[],colors=[];
    const strip=[[0,-.004],[.005,.008],[.012,.012],[.022,.009],[.05,.006],
      [.084,.006],[.112,.008],[.125,.011],[.132,.006],[.136,-.007]];
    gown.slice(0,-1).forEach(([y,w,r],j)=>{
      const edge=.009+.112*sat((y-.18)/.25)**1.3;
      const start=Math.min(edge-.009,w*.78);
      const span=Math.min(.136,w*.94-start);
      strip.forEach(([offset,d],i)=>{
        const x=start+offset*span/.136;
        const z=r*(1-(x/w)**(2/.79))**(.79/2)-.009;
        const t=.94+12*d;
        p.push(s*x,y,z+d+.005);
        colors.push(t,t,t);
        if(i&&j){
          const k=j*strip.length+i,l=k-strip.length;
          if(s>0)ix.push(l-1,l,k,k,k-1,l-1);
          else ix.push(l-1,k,l,k,l-1,k-1);
        }
      });
    });
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(ix);
    g.computeVertexNormals();
    put(g,bronze);
  }
  function oval(x,y,z,w,h,d){
    const o=put(new T.SphereGeometry(1,10,6));
    o.position.set(x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  for(const s of [-1,1]){
    const tie=put(new T.CylinderGeometry(.032,.012,.052,10));
    tie.rotation.z=-s*1.38;
    tie.scale.z=.57;
    tie.position.set(.034*s,.387,.123);
  }
  oval(0,.387,.133,.019,.018,.018);
  // Dipped cap band and board with its cord passing over the front edge.
  loft(24,16,[[.718,.109],[.719,.116],[.726,.117],[.763,.119],[.783,.127],[.79,.13]],
    ([y,r],u,v)=>[r*u,y-.014*bell(u,.18)*Math.max(v,0)*sat((.779-y)/.045),
      .009+r*1.2*v,y===.718?.68:1]);
  const board=put(new T.BoxGeometry(.316,.013,.316));
  board.position.set(0,.796,.009);
  board.rotation.y=.58;
  oval(0,.805,.009,.015,.01,.015);
  const cord=put(new T.CylinderGeometry(.004,.004,.168,8));
  cord.position.set(.055,.807,.072);
  cord.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.11,0,.126).normalize());
  loft(12,12,[[.672,.022],[.679,.025],[.693,.023],[.776,.021],[.802,.017],[.812,.009],[.813,.001]],
    ([y,r],u,v,a)=>{
      const fluting=cos(11*a);
      return [.11+u*(r+.001*fluting)+.06*(.8-y),y,.145+v*r-.011*sat((y-.797)/.016),.9+.12*fluting];
    });
  return G;
}
