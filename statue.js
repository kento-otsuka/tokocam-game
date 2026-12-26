// Stations use reference-photo pixels, with depth positive toward the viewer.
// Each station gives x, y, depth, profile radius and optional depth radius.
export function statue(THREE, material) {
  const positions = [], indices = []
  const V = THREE.Vector3
  function vertex(p) {
    positions.push(p.x * .0156, p.y * .013, p.z * .014)
    return positions.length / 3 - 1
  }

  // Cubic interpolation of the spine and both radii. Transport the frame
  // through bends so rings stay aligned even on the folded legs.
  function loft(rows, sides = 10, steps = 2, twist = 0) {
    const keys = rows.map(([x,y,z,r,d=r]) => [x-410,400-y,z,r,d])
    const last = keys.length - 1
    const key = i => keys[Math.max(0, Math.min(last,i))]
    const rings = []
    for (let j=0; j<=last*steps; j++) {
      const i = Math.floor(j/steps), t = j/steps-i
      const [x,y,z,r,d] = key(i).map((b,k) => {
        const a=key(i-1)[k], c=key(i+1)[k], e=key(i+2)[k]
        return b + .5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)))
      })
      rings.push({p:new V(x,y,z),r,d})
    }
    let depth = new V(0,0,1), prev
    rings.forEach(({p,r,d},j) => {
      const tangent = rings[Math.min(j+1,rings.length-1)].p.clone()
        .sub(rings[Math.max(0,j-1)].p).normalize()
      // Horizontal sections keep the flared foot of the twisted support level.
      if (twist) tangent.set(0,1,0)
      const up = depth.clone().cross(tangent).normalize()
      depth = tangent.clone().cross(up)
      const base = positions.length/3
      for (let k=0;k<sides;k++) {
        const angle = k*2*Math.PI/sides, roll = twist*j/(rings.length-1)
        const u=r*Math.cos(angle), v=d*Math.sin(angle)
        vertex(p.clone().addScaledVector(up,u*Math.cos(roll)-v*Math.sin(roll))
          .addScaledVector(depth,v*Math.cos(roll)+u*Math.sin(roll)))
        const n=(k+1)%sides
        if (j) indices.push(prev+k,prev+n,base+k,base+k,prev+n,base+n)
      }
      if (!j || j===rings.length-1) {
        const center=vertex(p)
        for(let k=0;k<sides;k++) {
          const a=base+k,b=base+(k+1)%sides
          indices.push(center,j?a:b,j?b:a)
        }
      }
      prev=base
    })
  }

  // Twisted pedestal contact, broad scimitar below and arched upper blade.
  loft([[410,400,0,19,14],[410,397,0,18,13],[409,394,0,16,12],[404,391,1,13,10],[396,385,1,10,8],
    [388,365,3,13,8],[387,346,1,16,11],[396,319,0,19,15]],12,3,1.4)
  loft([[334,311,-6,3,2],[352,325,-10,12,6],[383,338,-15,17,9],
    [418,347,-21,15,8],[456,362,-29,12,6],[494,378,-36,6,3],[512,386,-40,.6,.5]],14,3)
  loft([[335,234,-5,1],[352,246,-10,8,4],[382,260,-11,16,9],
    [414,264,-16,14,8],[448,257,-25,8,4],[485,247,-32,4,2],[529,237,-39,.5]],14,3)

  // Pegasus, from poll through withers to croup.
  loft([[289,249,0,6],[305,257,0,12,10],[324,266,0,14,12],
    [342,279,0,21,16],[358,290,0,29,22],[379,296,0,31,25],
    [401,298,0,31,26],[420,298,0,26,21],[441,299,0,26,23],
    [456,300,0,21,18],[464,301,0,9,9],[465,301,0,2]],16,3)
  loft([[262,232,0,2],[265,235,0,5],[272,238,0,5.6],[284,244,0,6,7],
    [297,250,0,10,9],[304,254,0,8],[310,256,0,4]],12)
  loft([[265,242,0,1],[272,248,0,2,4],[283,254,0,3,5],[299,257,0,7,8],[306,258,0,3]])
  for(const s of [-1,1]){
    loft([[294,245,4*s,3],[302,241,6*s,2.4,1.6],[312,239,8*s,.3]],7)
    loft([[284,246,6*s,.6],[288,247,7*s,2,1.4],[291,249,8*s,.5]],7)
    loft([[264,234,4*s,.6],[267,235,5*s,1.6,1],[269,236,5*s,.4]],6)
  }
  // Wind-swept mane and tail
  loft([[298,244,-2,1],[318,250,-4,5,3],[340,260,-5,6,4],[366,274,-6,5],[381,276,-7,1]])
  loft([[445,283,-5,5],[461,278,-7,6],[476,286,-9,4],[495,287,-10,4.5],[513,293,-12,.7]])
  loft([[473,286,-9,2],[493,290,-8,3],[505,296,-6,.4]],7)
  for(const s of [-1,1]){
    const near=s===1
    const limb = (rows,n=10) => loft(rows.map(([x,y,z,...r])=>[x,y,z*s,...r]),n)
    // Shoulder, bent carpus and tucked hoof
    limb([[383,287,10,4],[369,291,17,13,10],[357,294,19,10,8],
      [349,near?286:298,20,6],[346,near?268:306,21,5]])
    const h=near?268:306
    limb([[346,h+5,21,3],[346,h,22,5],[338,h-4,23,4],[325,h-8,23,3],[320,h-9,23,3]])
    limb([[324,h-8,23,2.7],[319,h-9,23,5],[314,h-11,23,4.5]],8)
    const y=near?326:313
    limb([[423,294,7,4],[439,299,14,17,12],[449,309,15,14,10],
      [458,y-7,16,8],[470,y-4,17,6],[481,y-3,18,4]])
    limb([[476,y-3,18,4],[483,y-3,18,4.5],[493,y+1,19,3],[499,y+3,19,4]])
    limb([[496,y+2,19,3],[501,y+4,19,5],[506,y+7,19,4]],8)
  }

  // Low relief along the ribs and the shoulder of the upper wing.
  loft([[350,264,-4,2],[365,262,1,8,5],[385,266,2,9,6],[401,280,1,3]])
  // Flying figure
  loft([[339,147,0,2],[346,150,0,9],[357,154,0,13,14],[371,162,0,15,13],
    [384,170,0,12,10],[397,176,0,10,9],[408,181,0,12,12],
    [417,185,0,10,10],[423,187,0,4]],14,3)
  loft([[338,133,0,3],[342,144,0,6],[353,154,0,8]])
  loft([[338,122,0,2],[339,125,0,6],[338,131,0,8,7],[336,137,0,6,6],[335,142,0,3,4]],12)
  loft([[332,130,0,1],[331,133,0,2,3],[328,134,0,.5]],7)
  loft([[331,137,0,1],[332,141,0,2,3],[337,141,0,1]],7)
  loft([[361,157,6,3],[355,149,9,7],[349,138,13,6],[341,125,14,4],[336,119,14,4.3],
    [327,113,15,3.8],[316,107,16,2.1]])
  loft([[352,155,-10,5],[340,155,-13,6],[322,161,-15,4],
    [309,162,-16,4.4],[297,159,-16,3.8],[284,154,-16,2.2]])
  function hand(x,y,z,slope) {
    loft([[x,y,z,2],[x-5,y-2,z,3,1.7],[x-8,y-4,z,2.6,1.3]],8)
    for(let i=0;i<4;i++){
      const a=i-1.5
      loft([[x-6,y-3+a,z,.85],[x-10,y-5+a*1.5,z,.7],
        [x-16+Math.abs(a)*1.5,y-7-slope+a*2,z,.4]],5,1)
    }
    loft([[x-3,y-2,z,1],[x-5,y-5,z+1,.85],[x-7,y-7,z+1,.45]],6,1)
  }
  hand(316,107,16,0)
  hand(284,154,-16,3)
  loft([[401,180,3,3],[419,180,9,9],[433,186,10,7],[447,191,11,5],
    [455,192,12,5.4],[466,195,13,5.5],[479,200,14,3.5],[490,204,15,2.7]])
  loft([[487,203,15,2],[493,205,15,4],[499,210,15,3.5],[504,216,15,1.4]])
  loft([[400,179,-3,4],[409,192,-10,9],[421,201,-14,7],[433,211,-18,5],
    [441,217,-21,5],[454,221,-24,5.4],[465,224,-27,3.5],[475,229,-30,2.5]])
  loft([[473,228,-30,2],[478,230,-31,4],[483,237,-32,3.6],[486,247,-32,2]])

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry,material)
  mesh.castShadow = true
  return new THREE.Group().add(mesh)
}
