type Three = typeof import("three");

// Jedno z trzech ramion z logo-znak.svg, w układzie z osią Y skierowaną w górę.
// Środek obrotu znaku leży nieco poniżej środka jego prostokąta.
export function createFlowMark(THREE: Three) {
  const arm = new THREE.Shape();
  arm.moveTo(-40.83, -33.7);
  arm.bezierCurveTo(-23.1, -1.6, 23.1, -1.6, 40.83, -33.7);
  arm.lineTo(18.31, -46.7);
  arm.lineTo(4.83, -23.35);
  arm.bezierCurveTo(2.68, -19.63, -2.68, -19.63, -4.83, -23.35);
  arm.lineTo(-18.31, -46.7);
  arm.closePath();

  const geometry = new THREE.ExtrudeGeometry(arm, {
    depth: 9, curveSegments: 48, bevelSegments: 12, bevelSize: 1.25, bevelThickness: 1.75,
  });
  geometry.translate(0, 0, -4.5);

  // Odbicia jasnych płaszczyzn studia i wstęgi, bez zewnętrznej mapy HDR.
  const material = new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vPoint;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vPoint = mat3(modelViewMatrix) * position / length(modelViewMatrix[0].xyz) / 55.;
        vNormalView = normalMatrix * normal;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vNormalView;
      varying vec3 vPoint;
      float strip(float x, float width) {
        return exp(-abs(x) / width);
      }
      void main() {
        // Wypukła powierzchnia każdego ramienia odbija osobny fragment otoczenia.
        vec3 n = normalize(vNormalView);
        vec2 p = vPoint.xy;
        float radius = length(p);
        vec2 bow = p * (.68 - radius) * .68;
        n = normalize(n + vec3(bow, 0.) * abs(n.z));
        vec3 r = reflect(vec3(0.,0.,-1.), n);
        float h = r.y * .53 + r.x * .22 + p.y * .55 - p.x * .23;
        float seam = h + .13 * sin(4. * p.x + r.x * 2.) + .06;
        vec3 navy = vec3(.016,.054,.17);
        vec3 blue = vec3(.035,.31,.74);
        vec3 ice = vec3(.68,.92,1.);
        vec3 col = mix(navy, blue, smoothstep(-.7,.45,seam));
        col = mix(col, ice, smoothstep(.18,.73,h));
        col = mix(col, vec3(.94,.99,1.), strip(seam-.22,.15));
        col = mix(col, navy, .86 * strip(seam-.14,.035));
        col += vec3(.13,.5,.75) * strip(seam+.34,.09);
        col += vec3(.68,.88,1.) * strip(h-.82,.042);
        float light = r.x + .4*r.y + .28*p.y;
        col += vec3(.48,.68,.87) * strip(light+.93,.085);
        col += vec3(.62,.76,.9) * strip(light+.65,.029);
        col += .54 * strip(light-.38,.075);
        col += vec3(.3,.57,.85) * pow(1.-abs(n.z),3.);
        // Kompresja świateł zachowuje niebieskie refleksy na krawędziach.
        col = col / (1. + max(col - .72, 0.) * .62);
        gl_FragColor = vec4(col, 1.);
      }`,
  });
  const group = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.z = i * Math.PI * 2 / 3;
    group.add(mesh);
  }
  return {
    group,
    expand(amount: number) {
      group.children.forEach(arm => {
        arm.position.set(Math.sin(arm.rotation.z) * amount, -Math.cos(arm.rotation.z) * amount, 0);
      });
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
