const host = document.getElementById("printer-canvas");

function showPrinterFallback(message) {
  if (!host) return;
  host.innerHTML = `
    <div class="printer-fallback" role="img" aria-label="Impressora 3D fechada com a logomarca BLOCOAR sendo produzida">
      <div class="fallback-frame"><i></i><b></b><span></span><em></em></div>
      <div class="fallback-bed"><i></i></div>
      <div class="fallback-object">BLOCOAR</div>
      <div class="fallback-caption">BLOCOAR / COREXY LAB</div>
    </div>`;
  const status = document.getElementById("printer-status");
  if (status) status.textContent = message || "VISUALIZAÇÃO ILUSTRADA";
}

async function startPrinter() {
  if (!host) return;
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");
    const { SVGLoader } = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/SVGLoader.js");
    const status = document.getElementById("printer-status");
    const progressLabel = document.getElementById("printer-progress");
    const toggle = document.getElementById("print-toggle");
    const reset = document.getElementById("printer-reset");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
    camera.position.set(8.8, 6.8, 10.8);
    camera.lookAt(0, 2.25, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xf5f5f2, 0x383a3b, 2.0));
    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(5, 10, 7); keyLight.castShadow = true; scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xc5d4e0, 1.5);
    rimLight.position.set(-6, 5, -5); scene.add(rimLight);

    const machine = new THREE.Group(); scene.add(machine);
    const black = new THREE.MeshStandardMaterial({ color:0x111315, metalness:.72, roughness:.27 });
    const graphite = new THREE.MeshStandardMaterial({ color:0x303438, metalness:.68, roughness:.3 });
    const alloy = new THREE.MeshStandardMaterial({ color:0x9da5a7, metalness:.86, roughness:.2 });
    const glass = new THREE.MeshPhysicalMaterial({ color:0x9caab0, metalness:.08, roughness:.12, transparent:true, opacity:.13, transmission:.25, thickness:.08, side:THREE.DoubleSide, depthWrite:false });
    const bedMat = new THREE.MeshStandardMaterial({ color:0x565d60, metalness:.5, roughness:.42 });
    const white = new THREE.MeshStandardMaterial({ color:0xe5e5df, metalness:.15, roughness:.38 });
    const screenMat = new THREE.MeshStandardMaterial({ color:0x182126, emissive:0x1b3942, emissiveIntensity:.5, metalness:.25, roughness:.2 });

    function box(parent,w,h,d,mat,x,y,z, opts={}) {
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
      mesh.position.set(x,y,z); mesh.castShadow=opts.castShadow!==false; mesh.receiveShadow=true; parent.add(mesh); return mesh;
    }
    function cyl(parent,r1,r2,len,mat,x,y,z,rx=0,ry=0,rz=0) {
      const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,32),mat);
      mesh.position.set(x,y,z); mesh.rotation.set(rx,ry,rz); mesh.castShadow=true; parent.add(mesh); return mesh;
    }

    // Estrutura CoreXY fechada: gabinete, perfis e painéis transparentes.
    box(machine,4.9,.38,4.25,black,0,.28,0);
    box(machine,4.72,.12,4.08,graphite,0,.52,0);
    box(machine,4.9,.22,4.25,black,0,5.05,0);
    for(const x of [-2.28,2.28]) for(const z of [-1.94,1.94]) {
      box(machine,.16,4.72,.16,black,x,2.68,z);
      box(machine,.205,.08,.205,alloy,x,5.18,z);
    }
    // Laterais e traseira em vidro fumê; frente com porta ampla.
    box(machine,.035,4.25,3.72,glass,-2.18,2.72,0,{castShadow:false});
    box(machine,.035,4.25,3.72,glass,2.18,2.72,0,{castShadow:false});
    box(machine,4.35,4.25,.035,glass,0,2.72,-1.9,{castShadow:false});
    box(machine,4.55,.055,.055,alloy,0,4.83,1.91);
    box(machine,.055,4.18,.055,alloy,-2.23,2.72,1.91);
    box(machine,.055,4.18,.055,alloy,2.23,2.72,1.91);
    box(machine,4.5,.06,.08,alloy,0,.62,1.91);
    // Porta frontal em vidro com puxador lateral discreto.
    box(machine,4.34,4.08,.025,glass,0,2.72,1.925,{castShadow:false});
    box(machine,.045,.55,.09,alloy,2.02,2.72,1.98);

    // Plataforma aquecida e guias lineares.
    const bed=new THREE.Group(); machine.add(bed);
    box(bed,3.55,.16,3.12,alloy,0,.91,0);
    box(bed,3.42,.055,2.98,bedMat,0,1.02,0);
    for(const x of [-1.35,1.35]) box(machine,.07,.18,3.1,black,x,.72,0);
    for(const x of [-1.95,1.95]) for(const z of [-1.65,1.65]) cyl(machine,.12,.12,.18,black,x,.12,z);

    // Trilhos superiores e cabeça de impressão com ventilação frontal.
    box(machine,3.75,.13,.14,alloy,0,4.55,-1.55);
    box(machine,.13,.13,3.15,alloy,-1.82,4.55,0);
    box(machine,.13,.13,3.15,alloy,1.82,4.55,0);
    const carriage=new THREE.Group(); machine.add(carriage);
    box(carriage,.9,.28,.66,graphite,0,4.25,0);
    box(carriage,.58,.22,.48,black,0,4.05,.04);
    box(carriage,.32,.26,.34,alloy,0,3.86,.08);
    box(carriage,.25,.2,.27,black,0,3.68,.08);
    for(let i=0;i<5;i++) box(carriage,.035,.12,.012,alloy,-.13+i*.065,4.25,.336);
    cyl(carriage,.09,.018,.2,alloy,0,3.51,.08,0,0,0);
    // Carretel e caminho do filamento no teto.
    const spool=new THREE.Group(); machine.add(spool);
    cyl(spool,.56,.56,.22,graphite,-1.35,4.55,-1.35,Math.PI/2,0,0);
    cyl(spool,.19,.19,.25,alloy,-1.35,4.55,-1.35,Math.PI/2,0,0);
    for(let i=0;i<8;i++) cyl(spool,.48-i*.035,.48-i*.035,.018,white,-1.35,4.55,-1.35+(i-3.5)*.026,Math.PI/2,0,0);
    // Display touch na lateral frontal.
    box(machine,.62,.48,.12,black,1.72,1.12,2.08);
    box(machine,.49,.34,.035,screenMat,1.72,1.12,2.15);
    box(machine,.26,.025,.018,white,1.72,1.2,2.173);
    box(machine,.34,.018,.018,alloy,1.72,1.08,2.173);

    // Logotipo oficial em geometria 3D, extrudido diretamente do SVG da marca.
    let logoMesh=null;
    try {
      const response=await fetch("/assets/blocoar-wordmark.svg");
      if(!response.ok) throw new Error("SVG da marca indisponível");
      const svgText=await response.text();
      const loader=new SVGLoader();
      const parsed=loader.parse(svgText);
      const shapes=[];
      parsed.paths.forEach(path=>SVGLoader.createShapes(path).forEach(shape=>shapes.push(shape)));
      const geometry=new THREE.ExtrudeGeometry(shapes,{depth:.13,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.012,bevelThickness:.012});
      geometry.computeBoundingBox();
      const bounds=geometry.boundingBox;
      const width=bounds.max.x-bounds.min.x, height=bounds.max.y-bounds.min.y;
      const scale=Math.min(2.55/width,.74/height);
      geometry.translate(-(bounds.min.x+bounds.max.x)/2,-(bounds.min.y+bounds.max.y)/2,-bounds.min.z);
      geometry.scale(scale,-scale,1);
      geometry.rotateX(-Math.PI/2);
      const logoMat=new THREE.MeshStandardMaterial({color:0xe8e8e2,metalness:.18,roughness:.38,side:THREE.DoubleSide});
      logoMesh=new THREE.Mesh(geometry,logoMat);
      logoMesh.position.set(0,1.075,.05);
      logoMesh.castShadow=true; logoMesh.receiveShadow=true;
      logoMesh.scale.y=.025;
      machine.add(logoMesh);
    } catch(error) {
      console.warn("BLOCOAR: não foi possível extrudar o SVG da logomarca.",error);
      const fallback=box(machine,2.5,.12,.72,white,0,1.14,0);
      logoMesh=fallback; logoMesh.scale.y=.03;
    }

    const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.2}));
    ground.rotation.x=-Math.PI/2; ground.position.y=-.015; ground.receiveShadow=true; scene.add(ground);
    machine.position.y=-.1;
    machine.rotation.y=-.2;

    let running=false,progress=0,drag=false,lastX=0,lastY=0;
    let targetRotation=-.2,targetTilt=0;
    const defaultCamera=new THREE.Vector3(8.8,6.8,10.8);
    const pointerDown=e=>{drag=true;lastX=e.clientX;lastY=e.clientY;host.setPointerCapture?.(e.pointerId);};
    const pointerMove=e=>{
      if(!drag)return;
      targetRotation+=(e.clientX-lastX)*.009;
      targetTilt=Math.max(-.2,Math.min(.2,targetTilt+(e.clientY-lastY)*.004));
      lastX=e.clientX;lastY=e.clientY;
    };
    const pointerUp=()=>{drag=false;};
    host.addEventListener("pointerdown",pointerDown);
    host.addEventListener("pointermove",pointerMove);
    host.addEventListener("pointerup",pointerUp);
    host.addEventListener("pointercancel",pointerUp);
    const cameraTarget=new THREE.Vector3(0,2.25,0);
    host.addEventListener("wheel",e=>{
      e.preventDefault();
      const offset=camera.position.clone().sub(cameraTarget);
      offset.multiplyScalar(e.deltaY>0?1.07:.93);
      offset.clampLength(7.5,18);
      camera.position.copy(cameraTarget).add(offset);
      camera.lookAt(cameraTarget);
    },{passive:false});

    function resetPrint(){
      progress=0;running=false;
      if(logoMesh) {
        if(logoMesh.geometry?.type==="ExtrudeGeometry") logoMesh.scale.y=.025;
        else logoMesh.scale.y=.03;
      }
      carriage.position.x=0;bed.position.z=0;
      toggle.innerHTML='INICIAR IMPRESSÃO <span>↗</span>';
      status.textContent="SISTEMA EM ESPERA";progressLabel.textContent="00%";
    }
    toggle?.addEventListener("click",()=>{
      if(progress>=1) resetPrint();
      running=!running;
      toggle.innerHTML=running?'PAUSAR IMPRESSÃO <span>Ⅱ</span>':'INICIAR IMPRESSÃO <span>↗</span>';
      status.textContent=running?"IMPRIMINDO LOGOBLOCOAR":"IMPRESSÃO PAUSADA";
    });
    reset?.addEventListener("click",()=>{
      targetRotation=-.2;targetTilt=0;camera.position.copy(defaultCamera);camera.lookAt(cameraTarget);
      machine.rotation.y=-.2;resetPrint();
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
      if(!reduceMotion&&!drag) machine.rotation.y+=(targetRotation-machine.rotation.y)*.035;
      machine.rotation.x+=(targetTilt-machine.rotation.x)*.035;
      if(running){
        progress=Math.min(1,progress+dt*.045);
        if(logoMesh){
          if(logoMesh.geometry?.type==="ExtrudeGeometry") logoMesh.scale.y=.025+progress*.975;
          else logoMesh.scale.y=.03+progress*.97;
        }
        const sweep=Math.sin(progress*Math.PI*10)*.5+.5;
        carriage.position.x=-1.25+sweep*2.5;
        bed.position.z=Math.sin(progress*Math.PI*5)*.1;
        progressLabel.textContent=String(Math.round(progress*100)).padStart(2,"0")+"%";
        if(progress>=1){running=false;status.textContent="LOGOBLOCOAR FINALIZADA";toggle.innerHTML='REINICIAR IMPRESSÃO <span>↻</span>';}
      } else if(!reduceMotion&&progress===0) {
        carriage.position.x=Math.sin(time*.00065)*.1;
      }
      renderer.render(scene,camera);
    }
    requestAnimationFrame(animate);
  } catch(error) {
    console.error("BLOCOAR: falha ao iniciar a impressora 3D",error);
    showPrinterFallback("MODO DE VISUALIZAÇÃO ALTERNATIVO");
  }
}
startPrinter();
