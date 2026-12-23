import * as THREE from 'three';

export function createGlass(renderer, opts = {}) {
  const o = { mid: 0.34, clear: 0.85, lift: 0, bloom: 0.12, grain: 0.02, focus: 0, aperture: 0, max: 6, ratio: 1.5, samples: 2, auto: true, onScale: null, ...opts };
  renderer.setPixelRatio(Math.min(devicePixelRatio, o.ratio));
  const size = new THREE.Vector2();
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, samples: o.samples, generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
  });
  const deep = o.aperture > 0;
  if (deep) target.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  const u = {
    tDepth: { value: target.depthTexture || null }, uNear: { value: 0.1 }, uFar: { value: 100 },
    uLens: { value: new THREE.Vector3(o.focus, o.aperture, 0) },
    tScene: { value: target.texture }, uRes: { value: size }, uTime: { value: 0 }, uPx: { value: 1 },
    uRect: { value: Array.from({ length: o.max }, () => new THREE.Vector4()) },
    uShape: { value: Array.from({ length: o.max }, () => new THREE.Vector2()) },
    uLook: { value: new THREE.Vector4(o.mid, o.clear, o.lift, o.bloom) }, uGrain: { value: o.grain },
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D tScene, tDepth; uniform vec3 uLens; uniform float uNear, uFar; uniform vec2 uRes; uniform float uTime, uPx, uGrain;
      uniform vec4 uRect[${o.max}]; uniform vec2 uShape[${o.max}]; uniform vec4 uLook;
      vec3 at(vec2 p, float lod){ return textureLod(tScene, vec2(p.x, uRes.y - p.y) / uRes, lod).rgb; }
      vec3 soft(vec2 p, float lod){
        float s = exp2(lod) * .5;
        return .25 * (at(p + vec2(s, s), lod) + at(p + vec2(-s, s), lod) + at(p + vec2(s, -s), lod) + at(p - s, lod));
      }
      float haze(vec2 p){
        float z = textureLod(tDepth, vec2(p.x, uRes.y - p.y) / uRes, 0.).x;
        float dist = uNear * uFar / (uFar - z * (uFar - uNear));
        return uLens.y * clamp(abs(dist - uLens.x) / max(dist, .001), 0., 1.) * 5.;
      }
      vec3 sharp(vec2 p){
        if (uLens.y <= 0.) return at(p, 0.);
        float c = min(haze(p), 5.);
        if (c < .05) return at(p, 0.);
        vec3 s = at(p, 0.) * .02; float reach = exp2(c) * 1.1, sum = .02;
        for (int k = 0; k < 12; k++) {
          float a = float(k) * 2.39996, m = sqrt((float(k) + .5) / 12.) * reach;
          vec2 q = p + vec2(cos(a), sin(a)) * m;
          float w = clamp(haze(q) / c, 0., 1.); w *= w;
          s += at(q, max(c - 2.5, 0.)) * w; sum += w;
        }
        return s / sum;
      }
      vec3 rushed(vec2 p){
        vec2 dir = p - uRes * .5; float e = dot(dir, dir) / dot(uRes, uRes) * 4., k = uLens.z * e;
        if (abs(k) < .0005) return sharp(p);
        vec3 s = vec3(0.);
        for (int i = 0; i < 12; i++) {
          float t = (float(i) + .5) / 12. - .5;
          s += vec3(at(p - dir * k * (t + .06), 1.).r, at(p - dir * k * t, 1.).g, at(p - dir * k * (t - .06), 1.).b);
        }
        return s / 12.;
      }
      vec3 halo(vec2 p){ return uLook.w * (soft(p, 3.) * .10 + soft(p, 4.) * .08 + soft(p, 5.) * .07 + soft(p, 6.) * .05); }
      float sd(vec2 p, vec2 h, float r){ vec2 c = abs(p) - h + r; return length(max(c, 0.)) + min(max(c.x, c.y), 0.) - r; }
      vec2 fold(vec2 p, vec2 h){ vec2 span = h * 4.; return h - abs(mod(p + h, span) - h * 2.); }
      vec2 outward(vec2 p, vec2 h, float r){
        vec2 c = abs(p) - h + r, k = max(c, 0.);
        vec2 side = c.x > c.y ? vec2(1., 0.) : vec2(0., 1.);
        return sign(p) * (min(c.x, c.y) > 0. ? k / max(length(k), .001) : side);
      }
      float bend(float d, float tall){ return 1. - .93 / (1. + exp(1.7 * (d / tall + .035) / .145)); }
      void main(){
        vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
        vec3 aura = halo(p), col = rushed(p) + aura;
        for (int i = 0; i < ${o.max}; i++) {
          vec4 q = uRect[i]; if (uShape[i].y <= 0.) continue;
          vec2 h = q.zw * .5, mid = q.xy + h, l = p - mid; float r = min(uShape[i].x, min(h.x, h.y));
          float d = sd(l, h, r); if (d > 1.) continue;
          float small = min(q.z, q.w); bool card = small > 110. * uPx;
          float tall = card ? 44. * uPx : small;
          vec3 sum = vec3(0.);
          for (int k = 0; k < 16; k++) {
            vec2 a = l + vec2(fract(float(k) * .618034 + .5), (float(k) + .5) / 16.) - .5;
            vec2 off = (card ? outward(a, h, r) : vec2(a.x / h.x, 1.)) * bend(sd(a, h, r), tall) * 1.18 * tall;
            sum += vec3(at(mid + fold(a + off, h), 0.).r, at(mid + fold(a + off * .97, h), 0.).g, at(mid + fold(a + off * .94, h), 0.).b);
          }
          float b = smoothstep(.06, .5, bend(d, tall));
          float glow = smoothstep(.01, .5, dot(soft(p, 5.), vec3(.2126, .7152, .0722)));
          float top = clamp(.5 - l.y / h.y * .5, 0., 1.), s = d / (.16 * tall);
          float hair = clamp(d + uPx + .5, 0., 1.);
          vec3 body = (sum / 16. + aura) * mix(uLook.x, uLook.y, b) + uLook.z;
          body += hair * mix(.05, .12, top) * (1. + glow) + .05 * exp(-s * s) * glow;
          col = mix(col, body, clamp(.5 - d, 0., 1.) * uShape[i].y);
        }
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(p + fract(uTime) * 91., vec2(12.9898, 78.233))) * 43758.5453) - .5) * uGrain;
      }`,
  }));
  quad.frustumCulled = false;
  const post = new THREE.Scene().add(quad), cam = new THREE.Camera();
  let panes = [];
  const refresh = () => { panes = [...document.querySelectorAll('[data-glass]')].slice(0, o.max).map(el => [el, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0]); };
  refresh();
  let last = 0, skip = 40, gaps = [], pace = 0, blur = true, slow = false, moved = 0;
  addEventListener('scroll', () => { moved = performance.now(); }, { passive: true, capture: true });
  const lower = () => {
    const ratio = renderer.getPixelRatio();
    if (ratio > 1) renderer.setPixelRatio(Math.max(1, ratio * .88));
    else if (blur && deep && pace > 30) blur = false;
    else return;
    o.onScale?.(renderer.getPixelRatio());
  };
  const tune = () => {
    const now = performance.now(), gap = now - last; last = now;
    if (slow && now - moved > 250) { slow = false; gaps = []; skip = 20; lower(); return; }
    if (gap > 250 || skip-- > 0) return;
    gaps.push(gap); if (gaps.length < 40) return;
    gaps.sort((a, b) => a - b); pace = gaps[20]; const spread = gaps[35] - gaps[4]; gaps = [];
    slow = pace > 13 && (pace >= 17.5 || spread >= 6);
  };
  return {
    refresh, look: u.uLook.value, lens: u.uLens.value,
    stats: () => ({ frame: +pace.toFixed(1), ratio: +renderer.getPixelRatio().toFixed(2), blur: blur && deep, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
    render(scene, camera, time = 0) {
      if (o.auto) tune();
      if (!blur || !deep) u.uLens.value.y = 0;
      renderer.getDrawingBufferSize(size);
      if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
      const box = renderer.domElement.getBoundingClientRect(), k = size.x / box.width, ky = size.y / box.height;
      u.uNear.value = camera.near; u.uFar.value = camera.far; u.uPx.value = k; u.uTime.value = time;
      for (let i = 0; i < o.max; i++) {
        const [el, radius] = panes[i] || [];
        const b = el && el.getBoundingClientRect();
        const alpha = b && b.width ? parseFloat(getComputedStyle(el).opacity) : 0;
        if (b) u.uRect.value[i].set((b.left - box.left) * k, (b.top - box.top) * ky, b.width * k, b.height * ky);
        u.uShape.value[i].set(radius * k || 0, alpha);
      }
      renderer.info.autoReset = false; renderer.info.reset();
      renderer.setRenderTarget(target); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(post, cam);
    },
  };
}
