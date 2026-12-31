import * as T from "three";
import { group, box, batchBoxes } from "./models";
import { ease } from "./motion";
function vessel(parent) {
  const ship = group(parent);
  const hull = new T.Shape();
  hull.moveTo(-4, 22);
  hull.lineTo(-4, -16);
  hull.quadraticCurveTo(-4, -21, 0, -23);
  hull.quadraticCurveTo(4, -21, 4, -16);
  hull.lineTo(4, 22);
  hull.quadraticCurveTo(0, 23, -4, 22);
  ship.add(
    new T.Mesh(
      new T.ShapeGeometry(hull),
      new T.MeshBasicMaterial({ color: 0x85a7ae }),
    ),
  );
  box(ship, 0x283d47, 0, 2, 0.1, 7.75, 40, 0.1);
  const colors = [
    0xca1508, 0x0046de, 0xff9a00, 0xe8dfda, 0x01805a, 0x17203a, 0x1879e9,
    0xe81825,
  ];
  const slots = new T.InstancedMesh(
    new T.BoxGeometry(0.84, 3.22, 0.5),
    new T.MeshStandardMaterial(),
    80,
  );
  ship.add(slots);
  for (let j = 0; j < 10; j++) {
    const y = -15.8 + j * 3.84 + (j >= 8 ? 2.45 : 0);
    for (let i = 0; i < 8; i++) {
      const id = j * 8 + i;
      slots.setMatrixAt(
        id,
        new T.Matrix4().makeTranslation((i - 3.5) * 0.91, y, 0.54),
      );
      slots.setColorAt(
        id,
        new T.Color(colors[(i * 3 + j * 5 + Math.floor((id * id) / 31)) % 8]),
      );
    }
    box(ship, 0x9eafb7, 0, y + 1.83, 0.45, 7.9, 0.12, 0.3);
  }
  for (const s of [-1, 1]) {
    box(ship, 0xfafcfa, s * 3.85, 2, 0.34, 0.1, 39.8, 0.15);
    for (let i = 0; i < 37; i++)
      box(ship, 0x799099, s * 3.7, i - 16, 0.42, 0.16, 0.14, 0.23);
    box(ship, 0x3a5265, s * 1.52, -19, 0.24, 1.3, 1.3, 0.4);
    box(ship, 0xd6e2df, s * 1.52, -19, 0.58, 0.68, 0.68, 0.47);
    box(ship, 0xff4600, s * 3, 13.85, 0.86, 1, 0.7, 0.5);
  }
  box(ship, 0xe2e6df, 0, 14, 0.8, 7.9, 2.18, 0.8);
  box(ship, 0x23425a, 0, 13.26, 1.25, 7.5, 0.28, 0.14);
  box(ship, 0x546777, 0, 14, 1.43, 3, 1.24, 0.52);
  box(ship, 0xffffff, 0, 14, 1.8, 0.28, 1.4, 0.5);
  box(ship, 0xffffff, 0, -20, 0.26, 0.33, 3, 0.3);
  batchBoxes(ship);
  return ship;
}
const fragmentShader = `
uniform sampler2D grain;
uniform vec2 size;
uniform float offset;
uniform float travel;
uniform float clouds;
varying vec2 vUv;
float n(vec2 p){return texture2D(grain,p/256.).r;}
float surf(vec2 p){
 float v=0.;
 float amp=.5;
 for(int i=0;i<6;i++){
 v+=n(p)*amp;
 p=mat2(1.74,1.23,-1.23,1.74)*p;
 amp*=.52;
 }
 return v;
}
void main(){
 vec2 p=(vUv-.5)*size;
 p.y+=offset;
 vec2 w=p+vec2(0.,travel);
 float wave=surf(w*vec2(.64,1.3));
 float f=surf(w*vec2(2.,4.)+wave*6.);
 float light=pow(f,4.)*2.2;
 vec3 sea=mix(vec3(.008,.038,.21),vec3(.025,.27,.88),wave*.91+light);
 sea+=vec3(.43,.52,.68)*smoothstep(.69,.89,f);
 float y=p.y+23.;
 float hull=4.*sqrt(clamp(y/6.,0.,1.));
 float edge=abs(p.x)-hull;
 float wash=wave*1.7+f*.92-1.33;
 float d=abs(edge-y*.036+wash*1.8);
 float foam=exp(-d*1.65)*1.45+exp(-abs(edge-y*.13+wash)*1.8)*.42;
 foam+=smoothstep(43.,47.,y)*exp(-abs(p.x)*.25)*1.6;
 foam*=smoothstep(-.5,1.,y)*exp(-max(0.,y-44.)*.022);
 sea=mix(sea,vec3(.38,.86,1.),clamp(foam,0.,1.));
 sea+=smoothstep(.56,1.,foam+wash*.8)*.55;
 if(clouds>0.){
 vec2 uv=vUv-.5;
 float fog=surf(uv*6.+vec2(travel*.014,0.));
 sea=mix(sea,vec3(.96,.94,1.),clouds*.66*smoothstep(.34,.86,fog)*smoothstep(.07,.57,length(uv)));
 }
 sea*=1.-clouds*.55*smoothstep(.1,.46,abs(vUv.y-.5));
 gl_FragColor=vec4(sea,1.);
}`;
export function ocean(renderer) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  camera.position.z = 60;
  vessel(scene);
  scene.add(new T.AmbientLight(0xffffff, 1.38));
  const sun = new T.DirectionalLight(0xffffff, 2.65);
  sun.position.set(-4, 4, 8);
  scene.add(sun);
  const data = new Uint8Array(256 * 256);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 256;
  const noise = new T.DataTexture(data, 256, 256, T.RedFormat);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.magFilter = noise.minFilter = T.LinearFilter;
  noise.needsUpdate = true;
  const uniforms = {
    grain: { value: noise },
    offset: { value: 0 },
    size: { value: new T.Vector2() },
    travel: { value: 0 },
    clouds: { value: 0 },
  };
  const water = new T.Mesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      uniforms,
      fragmentShader,
      vertexShader: `
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    }),
  );
  scene.add(water);
  return (t, w, h) => {
    const height =
      Math.max(14, (11 * h) / w) * Math.exp(2.55 * ease(t, 9.7, 13));
    const width = (height * w) / h;
    const center =
      height * 0.16 * ease(t, 11.3, 13) - 12 * (1 - ease(t, 9.2, 11.1));
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.position.y = water.position.y = center;
    camera.updateProjectionMatrix();
    water.position.z = -1;
    water.scale.set(width, height, 1);
    uniforms.size.value.set(width, height);
    uniforms.travel.value = (t - 9) * 7;
    uniforms.clouds.value = ease(t, 12.25, 13);
    uniforms.offset.value = center;
    renderer.render(scene, camera);
  };
}
