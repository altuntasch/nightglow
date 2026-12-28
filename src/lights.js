// Searchlight cones and the shadow that follows the player (see stepLights and stepShade in sim.js).
import * as THREE from 'three';
export class LightRenderer {
  constructor(scene) { this.scene = scene; this.m = []; this.g = null; }
  cone() {
    if (!this.g) { this.g = new THREE.BufferGeometry(); const N = 24, p = [], u = [], ix = []; for (let i = 0; i <= N; i++) { const v = i / N; p.push(-1, -v, 0, 1, -v, 0); u.push(-1, v, 1, v); if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } this.g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); this.g.setIndex(ix); this.g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 90); }
    const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uH: { value: 0 }, uT: { value: 0 }, uW: { value: .13 } }, side: THREE.DoubleSide,
      vertexShader: `uniform float uW;varying vec2 vU;void main(){vU=uv;float L=46.*uv.y;vec3 p=vec3(position.x*(.5+L*tan(uW)*1.04),-L,.2);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform float uK,uH,uT;varying vec2 vU;void main(){float x=abs(vU.x),e=smoothstep(1.,.86,x),edge=smoothstep(.80,.97,x)*smoothstep(1.,.985,x);float dust=.82+.18*sin(vU.y*40.-uT*3.+vU.x*7.);vec3 c=mix(vec3(1.,.90,.62),vec3(1.,.16,.34),uH);float f=(1.-.55*vU.y)*e;float a=f*(.11+.05*(1.-x))*dust+edge*(.22+.4*uH)*(1.-.4*vU.y);a*=1.+uH*(.9+.6*sin(uT*30.));gl_FragColor=vec4(c*a*uK,1.);}` });
    const m = new THREE.Mesh(this.g, mt); m.frustumCulled = false; m.renderOrder = 3; m.visible = false; this.scene.add(m); return m;
  }
  draw(s, t, en) {
    const L = s ? s.lights : []; for (let i = 0; i < Math.max(this.m.length, L.length); i++) { const l = L[i]; if (!l) { this.m[i].visible = false; continue; } const m = this.m[i] || (this.m[i] = this.cone()), u = m.material.uniforms; m.visible = l.on > .01; m.position.set(l.x, l.y, 0); m.rotation.z = l.a + Math.PI / 2; u.uK.value = l.on * (l.cool > 0 ? .5 : 1); u.uH.value = Math.min(1, l.heat * 1.2); u.uT.value = t; u.uW.value = l.w; }
    const q = s && s.shade; if (q) en.draw('golgegemi', q.x, q.y, -.1, 0, q.b, 1.12 * s.es, q.t, 0, .4, 0, .2 + .8 * q.k);
  }
}
