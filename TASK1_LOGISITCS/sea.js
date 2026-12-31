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
      new T.MeshBasicMaterial({ color: 0x12578a }),
    ),
  );
  // Painted deck with open service alleys, lashing bridges and six rows across.
  const deck = 0x003462;
  box(ship, deck, 0, 2, 0.1, 7.74, 39.9, 0.1);
  const colors = [
    0x0729bc, 0x0077df, 0xe30b18, 0xff7405, 0x03962a, 0xe6e5d8, 0xef0067,
  ];
  const bays = [
    "110212",
    "345340",
    "501261",
    "065231",
    "420122",
    "102125",
    "013546",
    "522310",
  ];
  const roof = document.createElement("canvas");
  roof.width = 128;
  roof.height = 512;
  const paint = roof.getContext("2d");
  paint.fillStyle = "#fff";
  paint.fillRect(0, 0, 128, 512);
  for (let i = 8; i < 506; i += 10) {
    paint.fillStyle = "#d8d8d8";
    paint.fillRect(5, i, 118, 1);
    paint.fillStyle = "#ededed";
    paint.fillRect(5, i + 1, 118, 3);
  }
  paint.strokeStyle = "#bbb";
  paint.lineWidth = 3;
  paint.strokeRect(1, 1, 126, 510);
  for (const x of [1, 120])
    for (const y of [1, 502]) {
      paint.fillStyle = "#999";
      paint.fillRect(x, y, 7, 9);
      paint.fillStyle = "#303030";
      paint.fillRect(x + 2, y + 2, 3, 5);
    }
  const slots = new T.InstancedMesh(
    new T.BoxGeometry(0.986, 4.37, 0.65),
    new T.MeshStandardMaterial({ map: new T.CanvasTexture(roof) }),
    48,
  );
  ship.add(slots);
  bays.forEach((bay, j) => {
    const y = -15.1 + j * 4.97 + (j > 5 ? 1.95 : 0);
    for (let i = 0; i < 6; i++) {
      const id = j * 6 + i;
      slots.setMatrixAt(
        id,
        new T.Matrix4().makeTranslation((i - 2.5) * 1.01, y, 0.67),
      );
      slots.setColorAt(id, new T.Color(colors[bay[i]]));
    }
    const bridge = y - 2.49;
    box(ship, 0x0c2a45, 0, bridge, 0.48, 7.66, 0.55, 0.13);
    box(ship, 0x2c72a4, 0, bridge, 0.59, 7.57, 0.32, 0.08);
    for (const x of [-3.37, -2.81, -0.23, 0.23, 2.81, 3.37]) {
      box(ship, 0x182a38, x, bridge, 0.74, 0.24, 0.37, 0.08);
      box(
        ship,
        Math.abs(x) > 3 ? 0xffbf41 : 0xd1dce0,
        x,
        bridge,
        0.83,
        0.13,
        0.23,
        0.18,
      );
    }
    for (const side of [-1, 1]) {
      box(ship, 0x125d95, 3.38 * side, y, 0.61, 0.45, 4.18, 0.18);
      box(ship, 0x051a30, 3.09 * side, y, 0.81, 0.08, 4.36, 0.15);
      box(ship, 0x9eafbf, 3.74 * side, y, 0.66, 0.06, 4.2, 0.13);
    }
  });
  for (const side of [-1, 1]) {
    box(ship, 0xfafcfa, side * 3.85, 2, 0.34, 0.065, 39.7, 0.15);
    for (let i = 0; i < 62; i++)
      box(
        ship,
        0x8b9aaa,
        side * 3.75,
        i * 0.639 - 17.35,
        0.57,
        0.18,
        0.068,
        0.13,
      );
    for (let i = 0; i < 3; i++) {
      box(
        ship,
        0x153c60,
        side * (0.61 + i * 0.68),
        -18.53,
        0.3,
        0.52,
        0.87,
        0.5,
      );
      box(
        ship,
        0xe2e5e6,
        side * (0.61 + i * 0.68),
        -18.53,
        0.68,
        0.19,
        0.64,
        0.21,
      );
      box(ship, 0x16608f, side * (0.51 + i * 0.67), -20, 0.52, 0.41, 1.2, 0.2);
    }
    box(ship, 0xff4b00, side * 3.4, 12.95, 0.86, 0.55, 0.86, 0.51);
    box(
      ship,
      0xc2d6dc,
      side * 0.65,
      -20.48,
      0.82,
      0.105,
      2.15,
      0.2,
    ).rotation.z = side * 0.47;
  }
  box(ship, 0xe2e6df, 0, 13.24, 0.8, 7.9, 1.79, 0.8);
  for (let i = 0; i < 20; i++)
    box(ship, 0x23425a, i * 0.375 - 3.55, 12.52, 1.25, 0.31, 0.24, 0.14);
  box(ship, 0x546777, 0, 13.43, 1.43, 2.21, 0.96, 0.52);
  box(ship, 0xffffff, 0, 13.5, 1.8, 0.28, 1.4, 0.5);
  box(ship, 0xffffff, 0, 13.5, 1.8, 3.3, 0.21, 0.5);
  box(ship, 0xffffff, 0, -20, 0.26, 0.19, 3, 0.3);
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
 // Advect the surface past the bow. Reduce unresolved detail during the ascent.
 vec2 w=p-vec2(0.,travel);
 float farView=smoothstep(30.,170.,size.y);
 vec2 water=w/(1.+farView*2.6);
 float swell=surf(water*.156);
 float wave=surf(water*vec2(.62,.48)+swell*5.);
 float f=surf(water*vec2(1.9,2.7)+wave*4.);
 float depth=smoothstep(.1,.92,swell*.55+wave*.45);
 vec3 sea=mix(vec3(.002,.024,.17),vec3(.005,.21,.87),depth);
 sea*=.64+.61*smoothstep(.16,.75,wave);
 vec2 uv=vUv-.5;
 float beam=exp(-abs(uv.x)*5.)*(.65-uv.y);
 sea+=vec3(.01,.065,.12)*beam;
 sea+=vec3(.25,.68,.95)*smoothstep(.65,.92,f+wave*.13)*(.08+beam*farView*.55);
 float y=p.y+23.;
 float hull=4.*sqrt(clamp(y/6.,0.,1.));
 float edge=abs(p.x)-hull;
 float churn=(wave-.5)*1.45+(f-.5)*.95;
 float curl=abs(edge-.026*y+churn);
 float trail=max(0.,y-45.);
 float turbulence=exp(-abs(edge)*.66)*.75+exp(-curl*2.4)*.56;
 float ripples=.5+.5*sin(3.65*y-3.*travel+abs(p.x)*2.+wave*4.);
 float bow=exp(-abs(edge-y*.124+churn*1.4)*1.55)*ripples;
 float wash=(turbulence+bow*.45)*smoothstep(-.3,1.2,y)*exp(-trail*.074);
 wash+=smoothstep(44.,48.,y)*exp(-abs(p.x)/(1.06+trail*.067))*exp(-trail*.041)*1.23;
 float foam=wash*(.36+smoothstep(.25,.82,f)*.83);
 sea=mix(sea,vec3(.06,.52,.89),clamp(foam*.92,0.,1.));
 sea+=vec3(.74,.51,.22)*smoothstep(.48,1.28,foam+churn*.43);
 sea*=1.-.58*smoothstep(.18,.75,length(uv));
 if(clouds>0.){
   vec2 sky=uv*vec2(1.37,1.);
   float mist=surf(sky*4.+vec2(travel*.093,travel*.026));
   float cloud=smoothstep(.36,.73,mist+.13*length(sky));
   float mask=smoothstep(.09,.5,length(sky));
   sea=mix(sea,vec3(.85,.85,1.),clouds*mask*cloud*.85*(1.-.49*smoothstep(.25,.5,abs(uv.y))));
   sea=mix(sea,vec3(.12,.24,.76),.18*clouds);
 }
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
  let seed = 3497;
  for (let i = 0; i < data.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = seed >>> 24;
  }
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
    // Measured deck occupancy stays nearly constant before the accelerated pullback.
    const from = Math.max(16.9, (12 * h) / w);
    const climb = Math.max(0, t - 10);
    const height =
      from *
      Math.exp(
        0.07 * ease(t, 9.35, 10.5) +
          climb * climb * 0.3 +
          0.255 * ease(t, 10.42, 11.58) * (1 - ease(t, 12, 13)),
      );
    const width = (height * w) / h;
    const center =
      -1.4 + 1.6 * ease(t, 9.32, 11.5) + height * 0.085 * ease(t, 12.62, 13);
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
    uniforms.clouds.value =
      ease(t, 11.84, 12.22) * (0.52 + 0.48 * ease(t, 12.61, 13));
    uniforms.offset.value = center;
    renderer.render(scene, camera);
  };
}
