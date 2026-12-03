import * as THREE from './three.module.min.js';

const UP = new THREE.Vector3(0, 1, 0);

function koi(base, patches, size) {
  const fish = new THREE.Group();
  const baseMaterial = new THREE.MeshStandardMaterial({ color: base, roughness: 0.48 });
  const finMaterial = new THREE.MeshStandardMaterial({ color: base, side: THREE.DoubleSide, roughness: 0.53 });
  const body = new THREE.SphereGeometry(1, 44, 26);
  const colors = [];
  const position = body.getAttribute('position');
  const color = new THREE.Color();
  const baseColor = new THREE.Color(base);
  const orange = new THREE.Color(patches);
  const black = new THREE.Color('#272624');
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);
    const marking = Math.sin(11 * x + 3 * y) + Math.cos(8 * z - 4 * x) + .36 * Math.sin(21 * z + 9 * x);
    color.copy(baseColor).lerp(orange, THREE.MathUtils.smoothstep(marking, .37, .7));
    if (patches !== '#ffffff') color.lerp(black, THREE.MathUtils.smoothstep(marking + Math.sin(z * 6), 1.77, 2.25) * .85);
    colors.push(color.r, color.g, color.b);
    const taper = .89 + .23 * x;
    position.setXYZ(index, x * .64, y * .17 * taper, z * .23 * taper);
  }
  body.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  body.computeVertexNormals();
  fish.add(new THREE.Mesh(body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38 })));

  const stalk = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), baseMaterial);
  stalk.scale.set(.2, .065, .09);
  stalk.position.x = -.52;
  fish.add(stalk);
  const tail = new THREE.Group();
  tail.position.x = -.61;
  const tailShape = new THREE.Shape();
  tailShape.moveTo(.09, 0);
  tailShape.quadraticCurveTo(-.17, .05, -.46, .25);
  tailShape.quadraticCurveTo(-.39, .06, -.29, 0);
  tailShape.quadraticCurveTo(-.39, -.06, -.46, -.25);
  tailShape.quadraticCurveTo(-.17, -.05, .09, 0);
  const tailGeometry = new THREE.ShapeGeometry(tailShape, 16);
  tailGeometry.rotateX(Math.PI / 2);
  tail.add(new THREE.Mesh(tailGeometry, finMaterial));
  fish.add(tail);

  const finShape = new THREE.Shape();
  finShape.moveTo(.07, .02);
  finShape.quadraticCurveTo(.06, .35, -.27, .3);
  finShape.quadraticCurveTo(-.25, .13, -.12, 0);
  const finGeometry = new THREE.ShapeGeometry(finShape, 10);
  finGeometry.rotateX(Math.PI / 2);
  const eyes = new THREE.MeshStandardMaterial({ color: '#131410', roughness: .3 });
  for (const direction of [-1, 1]) {
    const fin = new THREE.Mesh(finGeometry, finMaterial);
    fin.position.set(.29, -.035, direction * .14);
    fin.scale.z = direction;
    fish.add(fin);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.026, 12, 8), eyes);
    eye.position.set(.5, .039, direction * .12);
    fish.add(eye);
  }
  fish.scale.setScalar(size);
  return { fish, tail };
}

export function startPond(stage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#18251c');
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 65);
  const light = new THREE.HemisphereLight('#fff5de', '#35564a', 2.3);
  const sun = new THREE.DirectionalLight('#ffe0aa', 2.1);
  sun.position.set(4, 9, 2);
  scene.add(light, sun);

  const uniforms = { time: { value: 0 }, night: { value: 0 } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 grid; void main(){grid=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      uniform float time;
      uniform float night;
      varying vec2 grid;
      void main(){
        vec2 p=grid;
        float a=sin(p.x*2.1+p.y*1.7+time*.54+sin(p.y*1.3-time*.31));
        float b=sin(p.y*3.2-p.x*.8+time*.64+sin(p.x*1.8+time*.2));
        float c=sin((a+b)*4.6+p.x*.52-p.y*.79);
        float caustic=pow(0.5+0.5*c,10.0)*.11;
        float pool=exp(-length(p*vec2(.13,.21)));
        vec3 deep=mix(vec3(.055,.13,.112),vec3(.025,.049,.056),night);
        vec3 glow=mix(vec3(.13,.31,.25),vec3(.11,.20,.19),night);
        gl_FragColor=vec4(deep+glow*pool+vec3(.43,.61,.52)*(caustic+(.5+.5*a)*.023)*pool,1.);
      }`
  }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = -.33;
  scene.add(water);

  const school = [
    ['#fff0d6', '#e95119', 1.23], ['#ffbd65', '#dc4517', 1.07],
    ['#eee7da', '#b94622', .97], ['#f8ab37', '#f66b25', .84],
    ['#efeae1', '#ffffff', .86], ['#edae67', '#be5029', 1.05],
    ['#fff0db', '#dd671c', .78]
  ].map(([base, patches, size], index) => {
    const entry = koi(base, patches, size);
    scene.add(entry.fish);
    return { ...entry, index };
  });

  const rockGeometry = new THREE.IcosahedronGeometry(1, 1);
  const stones = ['#333e32', '#4a5140', '#59604b', '#282f29'].map(color => new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  for (let index = 0; index < 42; index++) {
    const angle = index * Math.PI * 2 / 42;
    const rock = new THREE.Mesh(rockGeometry, stones[index % stones.length]);
    rock.position.set(Math.cos(angle) * (6.6 + .26 * Math.sin(index * 6)), -.18, Math.sin(angle) * (3.8 + .24 * Math.cos(index * 3)));
    rock.scale.set(.4 + .25 * Math.abs(Math.sin(index * 9)), .28 + .27 * Math.abs(Math.cos(index * 3)), .33 + .32 * Math.abs(Math.sin(index * 5)));
    rock.rotation.set(index * 2, index * .17, index * .72);
    scene.add(rock);
  }

  const lilies = new THREE.MeshStandardMaterial({ color: '#637352', side: THREE.DoubleSide, roughness: .8 });
  const pad = new THREE.CircleGeometry(.28, 24, .38, Math.PI * 1.81);
  pad.rotateX(-Math.PI / 2);
  for (let index = 0; index < 12; index++) {
    const leaf = new THREE.Mesh(pad, lilies);
    const side = index < 6 ? 1 : -1;
    leaf.position.set(side * (4.35 + .6 * Math.sin(index * 2.4)), -.16, side * (1.1 + .66 * Math.cos(index * 2)));
    leaf.scale.setScalar(.65 + .4 * Math.abs(Math.cos(index)));
    leaf.rotation.y = index * 1.1;
    scene.add(leaf);
  }

  const rippleGeometry = new THREE.RingGeometry(.974, 1, 72);
  rippleGeometry.rotateX(-Math.PI / 2);
  const ripples = [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reducedMotion.matches;
  let night = false;
  let angle = .08;
  let elevation = .95;
  let elapsed = 0;
  let previous;
  let drag;
  let inView = false;
  let frame;
  const ray = new THREE.Raycaster();
  const surface = new THREE.Plane(UP, -.24);

  function ripple(x, z) {
    const mesh = new THREE.Mesh(rippleGeometry, new THREE.MeshBasicMaterial({ color: '#ded8a8', transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    mesh.position.set(x, .24, z);
    ripples.push({ mesh, age: 0 });
    scene.add(mesh);
    draw(0);
  }

  function draw(seconds) {
    elapsed += seconds;
    uniforms.time.value = elapsed;
    camera.position.set(12.9 * Math.cos(elevation) * Math.sin(angle), 12.9 * Math.sin(elevation), 12.9 * Math.cos(elevation) * Math.cos(angle));
    camera.lookAt(0, -.12, 0);
    for (const { fish, tail, index } of school) {
      const t = elapsed * (.19 + index * .013) + index * 2.38;
      const xRadius = 2.4 + (index % 4) * .62;
      const zRadius = 1.18 + (index % 3) * .46;
      fish.position.set(Math.cos(t) * xRadius, -.07 + .045 * Math.sin(t * 3), Math.sin(t) * zRadius);
      fish.rotation.y = -Math.atan2(Math.cos(t) * zRadius, -Math.sin(t) * xRadius);
      tail.rotation.y = Math.sin(elapsed * 5.7 + index) * .37;
    }
    for (let index = ripples.length - 1; index >= 0; index--) {
      const entry = ripples[index];
      entry.age += seconds;
      entry.mesh.scale.setScalar(playing ? .22 + entry.age * 1.6 : .55);
      entry.mesh.material.opacity = .7 * Math.max(0, 1 - entry.age / 1.6);
      if (entry.age < 1.6 && ripples.length <= 12) continue;
      scene.remove(entry.mesh);
      entry.mesh.material.dispose();
      ripples.splice(index, 1);
    }
    renderer.render(scene, camera);
  }

  function tick(now) {
    if (!playing || !inView) {
      frame = undefined;
      previous = undefined;
      return;
    }
    draw(previous === undefined ? 0 : Math.min((now - previous) / 1000, .05));
    previous = now;
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    if (playing && inView && frame === undefined) frame = requestAnimationFrame(tick);
  }

  const lighting = document.querySelector('#pond-light');
  lighting.addEventListener('click', () => {
    night = !night;
    uniforms.night.value = Number(night);
    light.intensity = night ? 1.45 : 2.3;
    sun.intensity = night ? .75 : 2.1;
    lighting.textContent = night ? 'Daylight' : 'Evening lighting';
    draw(0);
  });
  const motion = document.querySelector('#pond-motion');
  const updateMotion = () => { motion.textContent = playing ? 'Pause motion' : 'Play motion'; };
  motion.addEventListener('click', () => { playing = !playing; updateMotion(); schedule(); });
  reducedMotion.addEventListener('change', event => { playing = !event.matches; updateMotion(); schedule(); });
  updateMotion();

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, elevation, moved: false };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.moved ||= Math.hypot(dx, dy) > 5;
    if (!drag.moved) return;
    angle = drag.angle - dx * .007;
    elevation = THREE.MathUtils.clamp(drag.elevation + dy * .004, .52, 1.44);
    draw(0);
  });
  stage.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) {
      const bounds = stage.getBoundingClientRect();
      const point = new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2);
      ray.setFromCamera(point, camera);
      const hit = ray.ray.intersectPlane(surface, new THREE.Vector3());
      if (hit) ripple(hit.x, hit.z);
    }
    drag = undefined;
  });
  stage.addEventListener('lostpointercapture', () => { drag = undefined; });
  stage.addEventListener('keydown', event => {
    const controls = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] };
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      ripple(0, 0);
    } else if (Object.hasOwn(controls, event.key)) {
      event.preventDefault();
      const [x, y] = controls[event.key];
      angle += x;
      elevation = THREE.MathUtils.clamp(elevation + y, .52, 1.44);
      draw(0);
    }
  });

  stage.replaceChildren(renderer.domElement);
  stage.dataset.ready = '';
  lighting.hidden = motion.hidden = false;
  const resize = () => {
    camera.aspect = stage.clientWidth / Math.max(stage.clientHeight, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    draw(0);
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(stage);
}
