/* Three.js hero scene */
(function(){
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = window.matchMedia('(max-width: 640px)').matches;
  const snoiseGLSL = `
    vec3 mod289(vec3 x){return x - floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x - floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
    float snoise(vec3 v){
      const vec2 C = vec2(1.0/6.0, 1.0/3.0);
      const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      float n_ = 0.142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_);
      vec4 x = x_ * ns.x + ns.yyyy;
      vec4 y = y_ * ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0) * 2.0 + 1.0;
      vec4 s1 = floor(b1) * 2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m *= m;
      return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
    }
  `;

  function initHero3D(){
    const container = document.getElementById('heroVisual');
    const canvas = document.getElementById('heroCanvas');
    const fallback = document.getElementById('heroFallbackBlob');
    if (!container || !canvas) return;
    if (typeof THREE === 'undefined' || prefersReduced) { if (fallback) fallback.classList.add('show'); return; }
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
    catch (e) { if (fallback) fallback.classList.add('show'); return; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 4.2;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2));
    const geometry = new THREE.IcosahedronGeometry(1.5, isSmall ? 3 : 4);
    const uniforms = { uTime:{value:0}, uStrength:{value:0.22}, uColorA:{value:new THREE.Color('#7B61FF')}, uColorB:{value:new THREE.Color('#4A6FF5')} };
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader:`uniform float uTime; uniform float uStrength; varying float vNoise; ${snoiseGLSL} void main(){ float n=snoise(position*1.1+uTime*0.15); vNoise=n; vec3 displaced=position+normal*n*uStrength; gl_Position=projectionMatrix*modelViewMatrix*vec4(displaced,1.0); }`, fragmentShader:`uniform vec3 uColorA; uniform vec3 uColorB; varying float vNoise; void main(){ float m=clamp((vNoise+1.0)*0.5,0.0,1.0); vec3 color=mix(uColorA,uColorB,m); gl_FragColor=vec4(color,0.9); }`, wireframe:true, transparent:true });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    let targetRotX = 0, targetRotY = 0;
    container.addEventListener('mousemove', (e) => { const rect=container.getBoundingClientRect(); const x=(e.clientX-rect.left)/rect.width*2-1; const y=(e.clientY-rect.top)/rect.height*2-1; targetRotY=x*0.6; targetRotX=-y*0.4; });
    let scrollProgress = 0;
    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.create({ trigger:'.hero', start:'top top', end:'bottom top', scrub:true, onUpdate:(self)=>{scrollProgress=self.progress;} });
    const clock = new THREE.Clock();
    function animate(){ requestAnimationFrame(animate); uniforms.uTime.value += clock.getDelta(); mesh.rotation.y += (targetRotY-mesh.rotation.y)*0.06+0.0015; mesh.rotation.x += (targetRotX-mesh.rotation.x)*0.06; mesh.position.y=-scrollProgress*1.2; mesh.scale.setScalar(1-scrollProgress*0.25); renderer.render(scene,camera); }
    animate();
    window.addEventListener('resize', () => { if (!container.clientWidth || !container.clientHeight) return; camera.aspect=container.clientWidth/container.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(container.clientWidth,container.clientHeight); });
  }
  initHero3D();
})();
