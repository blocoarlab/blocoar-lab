// BLOCOAR LAB — impressora CoreXY contemporânea e impressão real da logomarca em 3D
const host = document.getElementById("printer-canvas");

function setPrinterStatus(message) {
  const el=document.getElementById("printer-status");
  if(el) el.textContent=message;
}
function showPrinterFallback(message) {
  if(!host) return;
  host.innerHTML=`<div class="printer-fallback" role="img" aria-label="Visualização alternativa da impressora BLOCOAR">
    <div class="fallback-frame"><i></i><b></b><span></span><em></em></div>
    <div class="fallback-bed"><i></i></div>
    <div class="fallback-object">BLOCOAR</div>
    <div class="fallback-caption">BLOCOAR / COREXY</div>
  </div>`;
  setPrinterStatus(message||"VISUALIZAÇÃO ALTERNATIVA");
}

async function startPrinter(){
  if(!host) return;
  try{
    const THREE=await import("three");
    const {SVGLoader}=await import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/SVGLoader.js");
    const status=document.getElementById("printer-status");
    const progressLabel=document.getElementById("printer-progress");
    const toggle=document.getElementById("print-toggle");
    const reset=document.getElementById("printer-reset");
    if(!status||!progressLabel||!toggle||!reset) throw new Error("Controles da impressora não encontrados.");

    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);
    const cameraTarget=new THREE.Vector3(0,2.05,0);
    camera.position.set(8.1,6.0,9.6);
    camera.lookAt(cameraTarget);

    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.15;
    host.replaceChildren(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xf4f5f3,0x30343a,2.1));
    const key=new THREE.DirectionalLight(0xffffff,3.1);
    key.position.set(5,9,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
    const fill=new THREE.DirectionalLight(0xb9d0dc,1.35);
    fill.position.set(-6,5,-5);scene.add(fill);
    const interior=new THREE.PointLight(0xe8f0ed,1.1,8);
    interior.position.set(0,3.8,1.2);scene.add(interior);

    const machine=new THREE.Group();scene.add(machine);
    const mat=(color,metalness=.2,roughness=.4,extra={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...extra});
    const black=mat(0x15191c,.72,.28);
    const graphite=mat(0x30373b,.7,.3);
    const alloy=mat(0xaeb7b9,.86,.22);
    const darkGlass=new THREE.MeshPhysicalMaterial({color:0x718087,metalness:.08,roughness:.16,transparent:true,opacity:.18,transmission:.28,thickness:.08,side:THREE.DoubleSide,depthWrite:false});
    const bedSurface=mat(0xd0d2ce,.35,.34);
    const white=mat(0xe8eae5,.12,.35);
    const screen=mat(0x13242a,.25,.18,{emissive:0x173b45,emissiveIntensity:.65});
    const led=mat(0xdcebe5,.1,.2,{emissive:0x9ccbb9,emissiveIntensity:1.5});

    function box(parent,w,h,d,material,x,y,z,cast=true){
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
      m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
    }
    function cylinder(parent,r,len,material,x,y,z,rx=0,ry=0,rz=0){
      const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,40),material);
      m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;parent.add(m);return m;
    }

    // Gabinete compacto, com moldura estrutural em alumínio e painéis fumê.
    box(machine,4.55,.34,3.95,black,0,.18,0);
    box(machine,4.43,.10,3.83,graphite,0,.40,0);
    box(machine,4.55,.22,3.95,black,0,4.35,0);
    for(const x of [-2.12,2.12]) for(const z of [-1.78,1.78]){
      box(machine,.13,4.05,.13,alloy,x,2.34,z);
      box(machine,.19,.07,.19,black,x,4.48,z);
    }
    // Laterais e traseira em vidro escurecido.
    box(machine,.025,3.72,3.42,darkGlass,-2.04,2.36,0,false);
    box(machine,.025,3.72,3.42,darkGlass,2.04,2.36,0,false);
    box(machine,4.08,3.72,.025,darkGlass,0,2.36,-1.72,false);
    // Porta frontal com perfis finos e puxador embutido.
    box(machine,4.12,3.72,.035,darkGlass,0,2.36,1.80,false);
    box(machine,.045,3.78,.07,alloy,-2.08,2.36,1.83);
    box(machine,.045,3.78,.07,alloy,2.08,2.36,1.83);
    box(machine,4.18,.055,.075,alloy,0,4.23,1.82);
    box(machine,4.18,.055,.075,alloy,0,.50,1.82);
    box(machine,.055,.48,.09,white,1.86,2.38,1.88);

    // Iluminação interna e base técnica frontal.
    box(machine,3.55,.035,.045,led,0,4.12,1.56,false);
    box(machine,3.55,.035,.045,led,0,4.12,-1.56,false);
    box(machine,4.2,.20,.12,graphite,0,.57,1.92);
    box(machine,.78,.55,.16,black,1.42,1.16,2.00);
    box(machine,.64,.39,.035,screen,1.42,1.16,2.095,false);
    box(machine,.34,.025,.012,led,1.42,1.27,2.117,false);
    box(machine,.42,.018,.012,alloy,1.42,1.08,2.117,false);

    // Mesa magnética, guias e eixo Z.
    const bed=new THREE.Group();machine.add(bed);
    box(bed,3.38,.13,2.92,graphite,0,.91,0);
    box(bed,3.30,.045,2.84,bedSurface,0,1.00,0);
    box(bed,3.12,.018,2.66,white,0,1.03,0,false);
    for(const x of [-1.42,1.42]) box(machine,.07,.12,3.0,alloy,x,.75,0);
    for(const x of [-1.85,1.85]) for(const z of [-1.48,1.48]) cylinder(machine,.105,.16,black,x,.12,z);

    // Pórtico CoreXY superior e cabeçote de impressão compacto.
    box(machine,3.48,.12,.13,alloy,0,3.77,-1.48);
    box(machine,3.48,.12,.13,alloy,0,3.77,1.48);
    box(machine,.12,.12,3.02,alloy,-1.72,3.77,0);
    box(machine,.12,.12,3.02,alloy,1.72,3.77,0);
    const carriage=new THREE.Group();machine.add(carriage);
    box(carriage,.78,.30,.58,graphite,0,3.56,0);
    box(carriage,.56,.22,.44,black,0,3.32,.02);
    box(carriage,.31,.20,.30,alloy,0,3.13,.05);
    box(carriage,.23,.16,.22,black,0,2.98,.05);
    cylinder(carriage,.075,.20,alloy,0,2.81,.05);
    cylinder(carriage,.025,.11,black,0,2.66,.05);
    for(let i=0;i<5;i++) box(carriage,.025,.12,.018,alloy,-.12+i*.06,3.57,.30,false);

    // Carretel lateral e guia de filamento.
    const spool=new THREE.Group();machine.add(spool);
    cylinder(spool,.48,.20,graphite,-1.52,3.82,-1.34,Math.PI/2);
    cylinder(spool,.18,.23,alloy,-1.52,3.82,-1.34,Math.PI/2);
    for(let i=0;i<7;i++) cylinder(spool,.405,.018,white,-1.52,3.82,-1.34+(i-3)*.027,Math.PI/2);
    const filament=new THREE.Mesh(new THREE.TorusGeometry(.035,.012,8,32),led);
    filament.position.set(-1.52,3.82,-1.10);filament.rotation.y=Math.PI/2;machine.add(filament);

    // Logomarca vetorial oficial: extrusão 3D de cada forma do SVG.
    let logoMesh;
    const response=await fetch("/assets/blocoar-wordmark.svg",{cache:"no-store"});
    if(!response.ok) throw new Error("Não foi possível carregar o SVG oficial da BLOCOAR.");
    const svgText=await response.text();
    const parsed=new SVGLoader().parse(svgText);
    const shapes=parsed.paths.flatMap(path=>SVGLoader.createShapes(path));
    if(!shapes.length) throw new Error("O SVG oficial não retornou formas para impressão.");
    const geometry=new THREE.ExtrudeGeometry(shapes,{depth:.12,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.008,bevelThickness:.008,curveSegments:12});
    geometry.computeBoundingBox();
    const bounds=geometry.boundingBox;
    const w=bounds.max.x-bounds.min.x;
    const h=bounds.max.y-bounds.min.y;
    if(!w||!h) throw new Error("A geometria da logomarca está vazia.");
    const fit=Math.min(2.62/w,.76/h);
    geometry.translate(-(bounds.min.x+bounds.max.x)/2,-(bounds.min.y+bounds.max.y)/2,-bounds.min.z);
    geometry.scale(fit,-fit,1);
    geometry.rotateX(-Math.PI/2);
    geometry.computeVertexNormals();
    const logoMaterial=mat(0x171a1b,.22,.34,{side:THREE.DoubleSide});
    logoMesh=new THREE.Mesh(geometry,logoMaterial);
    logoMesh.position.set(0,1.055,.02);
    logoMesh.scale.set(1,.025,1);
    logoMesh.castShadow=true;logoMesh.receiveShadow=true;
    machine.add(logoMesh);

    const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.ShadowMaterial({opacity:.22}));
    ground.rotation.x=-Math.PI/2;ground.position.y=-.02;ground.receiveShadow=true;scene.add(ground);
    machine.rotation.y=-.22;

    let progress=0;
    let running=true;
    let dragging=false;
    let lastX=0,lastY=0;
    let targetRotation=-.22,targetTilt=0;
    const defaultCamera=new THREE.Vector3(8.1,6.0,9.6);

    host.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;host.setPointerCapture?.(e.pointerId);});
    host.addEventListener("pointermove",e=>{
      if(!dragging)return;
      targetRotation+=(e.clientX-lastX)*.008;
      targetTilt=Math.max(-.16,Math.min(.16,targetTilt+(e.clientY-lastY)*.003));
      lastX=e.clientX;lastY=e.clientY;
    });
    const stopDrag=()=>{dragging=false;};
    host.addEventListener("pointerup",stopDrag);
    host.addEventListener("pointercancel",stopDrag);
    host.addEventListener("wheel",e=>{
      e.preventDefault();
      const offset=camera.position.clone().sub(cameraTarget);
      offset.multiplyScalar(e.deltaY>0?1.06:.94).clampLength(7.1,17);
      camera.position.copy(cameraTarget).add(offset);camera.lookAt(cameraTarget);
    },{passive:false});

    function resetPrint(){
      progress=0;running=false;logoMesh.scale.y=.025;
      carriage.position.x=0;bed.position.z=0;
      toggle.innerHTML='INICIAR IMPRESSÃO <span>↗</span>';
      status.textContent="SISTEMA EM ESPERA";progressLabel.textContent="00%";
    }
    toggle.addEventListener("click",()=>{
      if(progress>=1) resetPrint();
      running=!running;
      toggle.innerHTML=running?'PAUSAR IMPRESSÃO <span>Ⅱ</span>':'RETOMAR IMPRESSÃO <span>↗</span>';
      status.textContent=running?"IMPRIMINDO LOGOBLOCOAR":"IMPRESSÃO PAUSADA";
    });
    reset.addEventListener("click",()=>{
      targetRotation=-.22;targetTilt=0;camera.position.copy(defaultCamera);camera.lookAt(cameraTarget);
      machine.rotation.set(0,-.22,0);resetPrint();
    });

    const resize=()=>{
      const width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight);
      renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    };
    const observer=new ResizeObserver(resize);observer.observe(host);resize();
    let previous=0;
    function animate(time){
      requestAnimationFrame(animate);
      const dt=Math.min((time-previous)/1000||0,.05);previous=time;
      if(!dragging){
        machine.rotation.y+=(targetRotation-machine.rotation.y)*.035;
        machine.rotation.x+=(targetTilt-machine.rotation.x)*.035;
      }
      if(running){
        progress=Math.min(1,progress+dt*.04);
        logoMesh.scale.y=.025+progress*.975;
        const sweep=Math.sin(progress*Math.PI*12)*.5+.5;
        carriage.position.x=-1.25+sweep*2.5;
        bed.position.z=Math.sin(progress*Math.PI*6)*.075;
        progressLabel.textContent=String(Math.round(progress*100)).padStart(2,"0")+"%";
        if(progress>=1){
          running=false;status.textContent="LOGOBLOCOAR FINALIZADA";
          toggle.innerHTML='REINICIAR IMPRESSÃO <span>↻</span>';
        }
      }else if(progress===0){
        carriage.position.x=Math.sin(time*.00055)*.08;
      }
      renderer.render(scene,camera);
    }
    status.textContent="IMPRIMINDO LOGOBLOCOAR";
    progressLabel.textContent="00%";
    toggle.innerHTML='PAUSAR IMPRESSÃO <span>Ⅱ</span>';
    requestAnimationFrame(animate);
  }catch(error){
    console.error("BLOCOAR — falha na impressora 3D:",error);
    showPrinterFallback("ERRO AO CARREGAR IMPRESSORA");
  }
}
startPrinter();
