const host = document.getElementById("printer-canvas");

function showPrinterFallback(message) {
  if (!host) return;
  host.innerHTML = `
    <div class="printer-fallback" role="img" aria-label="Ilustração de uma impressora 3D">
      <div class="fallback-frame"><i></i><b></b><span></span><em></em></div>
      <div class="fallback-bed"><i></i></div>
      <div class="fallback-object"></div>
      <div class="fallback-caption">BLOCOAR / FABRICAÇÃO DIGITAL</div>
    </div>`;
  const status = document.getElementById("printer-status");
  if (status) status.textContent = message || "VISUALIZAÇÃO ILUSTRADA";
}

async function startPrinter() {
if (!host) return;
let THREE;
try {
  THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
} catch (error) {
  console.error("BLOCOAR: não foi possível carregar Three.js", error);
  showPrinterFallback("MODO DE VISUALIZAÇÃO ALTERNATIVO");
  return;
}
try {
  const status = document.getElementById("printer-status");
  const progressLabel = document.getElementById("printer-progress");
  const toggle = document.getElementById("print-toggle");
  const reset = document.getElementById("printer-reset");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(7.8, 5.8, 9.5);
  camera.lookAt(0, 2.15, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xf5f5f2, 0x555550, 2.1));
  const keyLight = new THREE.DirectionalLight(0xffffff, 3.1);
  keyLight.position.set(5, 9, 7); keyLight.castShadow = true; scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xbfc5ce, 1.4);
  rimLight.position.set(-6, 4, -5); scene.add(rimLight);

  const machine = new THREE.Group(); scene.add(machine);
  const black = new THREE.MeshStandardMaterial({color:0x171717,metalness:.72,roughness:.28});
  const dark = new THREE.MeshStandardMaterial({color:0x343434,metalness:.68,roughness:.32});
  const silver = new THREE.MeshStandardMaterial({color:0xaaaead,metalness:.82,roughness:.22});
  const white = new THREE.MeshStandardMaterial({color:0xe8e8e2,metalness:.12,roughness:.48});
  const accent = new THREE.MeshStandardMaterial({color:0x777975,metalness:.5,roughness:.38});
  const bedMat = new THREE.MeshStandardMaterial({color:0x555653,metalness:.35,roughness:.55});
  const filamentMat = new THREE.MeshStandardMaterial({color:0xd7d7d0,metalness:.12,roughness:.65});

  function box(parent, w,h,d, material, x,y,z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
  }
  function cylinder(parent, r1,r2,len, material,x,y,z, rx=0,ry=0,rz=0) {
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,32),material);
    mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.castShadow=true;parent.add(mesh);return mesh;
  }

  // Base, feet and build plate
  box(machine,4.8,.34,3.8,black,0,.32,0);
  box(machine,4.45,.10,3.45,dark,0,.55,0);
  for(const x of [-1.95,1.95]) for(const z of [-1.48,1.48]) cylinder(machine,.19,.19,.22,black,x,.12,z);
  const bed = new THREE.Group(); machine.add(bed);
  box(bed,3.35,.16,2.65,silver,0,.76,0);
  box(bed,3.18,.06,2.48,bedMat,0,.87,0);
  for(let x=-1.35;x<=1.36;x+=.45) box(bed,.012,.008,2.35,accent,x,.906,0);
  for(let z=-1.0;z<=1.01;z+=.4) box(bed,3.05,.008,.012,accent,0,.907,z);

  // Vertical gantry and upper crossbar
  for(const x of [-1.85,1.85]) {
    box(machine,.18,4.25,.18,black,x,2.72,-1.38);
    box(machine,.25,.18,.24,silver,x,4.86,-1.38);
  }
  box(machine,3.95,.22,.24,black,0,4.78,-1.38);
  box(machine,3.55,.075,.09,silver,0,4.62,-1.38);
  // Rear braces and front side rails
  for(const x of [-1.85,1.85]) box(machine,.10,3.75,.10,dark,x,2.65,1.35);

  // X carriage and moving print head
  const carriage = new THREE.Group(); machine.add(carriage);
  box(carriage,.82,.28,.44,dark,0,3.98,-1.19);
  box(carriage,.35,.18,.5,silver,0,3.76,-1.16);
  box(carriage,.2,.35,.24,black,0,3.55,-1.16);
  cylinder(carriage,.13,.13,.22,black,0,3.34,-1.16);
  const nozzle = cylinder(carriage,.075,.018,.22,filamentMat,0,3.18,-1.16);
  nozzle.rotation.x=Math.PI/2;
  const extruder = box(carriage,.42,.25,.36,black,0,4.12,-1.16);
  // Spool on the upper side
  const spoolGroup=new THREE.Group();machine.add(spoolGroup);
  cylinder(spoolGroup,.67,.67,.28,dark,1.48,4.25,-1.18,Math.PI/2,0,0);
  cylinder(spoolGroup,.22,.22,.31,silver,1.48,4.25,-1.18,Math.PI/2,0,0);
  for(let i=0;i<7;i++){
    const ring=cylinder(spoolGroup,.57-i*.045,.57-i*.045,.018,filamentMat,1.48,4.25,-1.18+(i-3)*.035,Math.PI/2,0,0);
  }
  // Control screen
  box(machine,.68,.54,.12,black,1.95,1.05,1.82);
  box(machine,.48,.31,.025,new THREE.MeshStandardMaterial({color:0xbfc2bb,emissive:0x353a35}),1.95,1.07,1.895);

  // Print object, built as stacked layers
  const printObject=new THREE.Group(); machine.add(printObject);
  const objectMat=new THREE.MeshStandardMaterial({color:0xd7d7d0,metalness:.12,roughness:.42});
  const layerMeshes=[];
  const layerCount=24;
  for(let i=0;i<layerCount;i++){
    const h=.045, y=.95+i*h;
    const layer=box(printObject,1.12-(i*.012),h,1.05-(i*.009),objectMat,-.15,y,.12);
    layer.visible=false;layerMeshes.push(layer);
  }
  // Subtle ground shadow
  const ground= new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.22}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.015;ground.receiveShadow=true;scene.add(ground);
  machine.position.y=-.08;
  machine.rotation.y=-.18;

  let running=false, progress=0, drag=false, lastX=0,lastY=0;
  let targetRotation=-.18, targetTilt=0;
  const defaultCamera=new THREE.Vector3(7.8,5.8,9.5);
  const pointerDown=(e)=>{drag=true;lastX=e.clientX;lastY=e.clientY;host.setPointerCapture?.(e.pointerId);};
  const pointerMove=(e)=>{
    if(!drag)return;
    targetRotation+=(e.clientX-lastX)*.009;
    targetTilt=Math.max(-.28,Math.min(.28,targetTilt+(e.clientY-lastY)*.004));
    lastX=e.clientX;lastY=e.clientY;
  };
  const pointerUp=()=>{drag=false;};
  host.addEventListener("pointerdown",pointerDown);
  host.addEventListener("pointermove",pointerMove);
  host.addEventListener("pointerup",pointerUp);
  host.addEventListener("pointercancel",pointerUp);
  host.addEventListener("wheel",(e)=>{
    e.preventDefault();
    camera.position.multiplyScalar(e.deltaY>0?1.055:.95);
    camera.position.clampLength(7.5,17);
  },{passive:false});

  toggle?.addEventListener("click",()=>{
    if (progress >= 1) {
      progress = 0;
      layerMeshes.forEach(m => m.visible = false);
    }
    running=!running;
    toggle.innerHTML=running?'PAUSAR IMPRESSÃO <span>Ⅱ</span>':'INICIAR IMPRESSÃO <span>↗</span>';
    status.textContent=running?"IMPRESSÃO EM ANDAMENTO":"IMPRESSÃO PAUSADA";
    if(!running && progress>=1){progress=0;layerMeshes.forEach(m=>m.visible=false);}
  });
  reset?.addEventListener("click",()=>{
    targetRotation=-.18;targetTilt=0;camera.position.copy(defaultCamera);camera.lookAt(0,2.15,0);
    machine.rotation.y=-.18;progress=0;running=false;layerMeshes.forEach(m=>m.visible=false);
    toggle.innerHTML='INICIAR IMPRESSÃO <span>↗</span>';status.textContent="SISTEMA EM ESPERA";progressLabel.textContent="00%";
  });

  const resize=()=>{
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  };
  const observer=new ResizeObserver(resize);observer.observe(host);resize();

  let previous=0;
  function animate(time){
    requestAnimationFrame(animate);
    const dt=Math.min((time-previous)/1000||0,.05);previous=time;
    if(!reduceMotion && !drag) machine.rotation.y+=(targetRotation-machine.rotation.y)*.035;
    machine.rotation.x+=(targetTilt-machine.rotation.x)*.035;
    if(running){
      progress=Math.min(1,progress+dt*.055);
      const visible=Math.floor(progress*layerCount);
      layerMeshes.forEach((m,i)=>m.visible=i<visible);
      const travel=(Math.sin(progress*Math.PI*8)*.5+.5);
      carriage.position.x=-1.45+travel*2.9;
      bed.position.z=Math.sin(progress*Math.PI*4)*.22;
      progressLabel.textContent=String(Math.round(progress*100)).padStart(2,"0")+"%";
      if(progress>=1){running=false;status.textContent="PEÇA FINALIZADA";toggle.innerHTML='REINICIAR IMPRESSÃO <span>↻</span>';}
    } else if(!reduceMotion && progress===0) {
      carriage.position.x=Math.sin(time*.0007)*.12;
    }
    renderer.render(scene,camera);
  }
  requestAnimationFrame(animate);
} catch (error) {
  console.error("BLOCOAR: falha ao iniciar a impressora 3D", error);
  showPrinterFallback("MODO DE VISUALIZAÇÃO ALTERNATIVO");
}
}

startPrinter();
