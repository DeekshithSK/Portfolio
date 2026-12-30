// Each quad bounds an orthographic cylinder. The fragment shader intersects the
// front plane and curved wall directly, so the rim stays smooth at any size.
const vertex = `#version 300 es
uniform vec2 viewport;
uniform vec2 centre;
uniform float radius;
uniform vec2 bank;
out vec2 point;

void main() {
  point = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * 1.46;
  vec2 pixel = centre + mat2(bank.x, bank.y, -bank.y, bank.x) * point * radius;
  gl_Position = vec4(pixel / viewport * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`

const fragment = `#version 300 es
precision highp float;
uniform vec2 spin;
uniform vec2 bank;
uniform float radius;
in vec2 point;
out vec4 frag;

const float halfDepth = .202;
const vec3 violet = vec3(.55, .26, .84);
const vec3 lilac = vec3(.82, .55, .99);
const vec3 pearl = vec3(1.1, .86, 1.3);
const vec3 ink = vec3(.023, .009, .045);

float band(float x, float centre, float width, float blur) {
  return 1. - smoothstep(width - blur, width + blur, abs(x - centre));
}

// Long light panels reflected by the cylindrical wall. The dark gaps and
// secondary bands are the reflections from the opposite side of the glass.
vec3 wall(vec3 reflected, float depth, float y, float cosine, float side) {
  float h = reflected.y * .87 + reflected.x * bank.y * .43 + y * .14;
  float light = reflected.z - reflected.x * .44;
  float split = depth * side + .18 * reflected.x + cosine * .92 - .09 * y;
  float panel = smoothstep(-.36, -.32, -light + .15 * cosine);
  float key = band(h + .035 * depth * side, -.75, .16, .035);
  float fill = band(h, .81, .17, .018);
  float luminous = .43 * key + .46 * fill + .14 * band(h, -.38, .12, .07);
  float shine = band(h, -.62, .038, .015) + .7 * band(h, .71, .029, .012);
  vec3 base = mix(vec3(.42,.21,.65), lilac, .46 - .27 * y + .24 * reflected.x);
  base += vec3(.13,.105,.12) * sin(4. * h + reflected.x);
  base += lilac * .24 * band(y, -.85, .09, .07);
  base *= 1. - .46 * band(h, .07, .102, .019);
  vec3 color = mix(ink, base, max(panel, smoothstep(.43, .62, cosine)));
  color += pearl * (luminous + shine * .29) * (.1 + .9 * panel);
  float seam = band(split, -.22, .105, .026) + band(split, .7, .04, .022);
  vec3 inside = mix(ink, lilac, smoothstep(.31, .36, reflected.z - .33 * h));
  color = mix(color, inside, (.93 - .42 * cosine) * seam);
  color += lilac * .37 * band(split, -.35, .018, .008);
  color += lilac * .50 * band(h, .09, .017, .008) * band(split, .2, .48, .02);
  color += pearl * .45 * smoothstep(.91, .99, abs(depth));
  return color;
}

// The face reflects broad, softer light sources. Refract the view ray into
// the disc to find the inner edge of the rear face (index of refraction 1.5).
vec3 face(vec2 uv, float c, float s, float side, float aa) {
  float r = length(uv);
  float z = 2. * c * c - 1.;
  vec2 reflection = 2. * s * c * side * bank;
  vec2 view = vec2(uv.x * side, uv.y);
  vec2 field = mat2(bank.x, bank.y, -bank.y, bank.x) * view;
  float x = reflection.x + .36 * field.x;
  float y = reflection.y + .42 * field.y;
  float panel = smoothstep(-.09, .045, x - .31 + .36 * z + .23 * y);
  float softbox = smoothstep(-.13, .10, z + x * .35 - .79 + .22 * field.x);
  vec3 glass = mix(vec3(.145,.074,.255), vec3(.32,.18,.53), .5 + .44 * z + .18 * field.x);
  glass = mix(glass, vec3(.81,.50,.87), panel * .78);
  glass = mix(glass, vec3(.76,.58,.84), softbox * .8);
  glass += vec3(.16,.115,.19) * smoothstep(.065, .15, y + .26 * z);
  glass += vec3(.13,.077,.105) * smoothstep(.0,.08, -y - .34);
  glass *= 1. - .27 * smoothstep(.24, .76, s);
  glass *= 1. - .34 * smoothstep(.21, .31, y - .19 * field.x - .12 * z);
  glass += lilac * (.085 * r * r + .12 * pow(s, 6.));

  float offset = 2. * halfDepth * s / sqrt(2.25 - s * s);
  float back = length(uv + vec2(offset, 0.));
  vec2 normal = uv / max(.001,r);
  float shine = dot(normal, vec2(.94, -.34 * side));
  float gleam = band(normal.y, -.1 + .33 * s, .52, .13) * smoothstep(.24, .9, shine) * smoothstep(.0, .5, s);
  vec3 internal = mix(violet * .43, lilac, .5 + .43 * sin(normal.y * 7. + z * 5.));
  internal += pearl * (.24 * gleam + .2 * band(normal.y, -.67, .13, .05));
  glass = mix(glass, internal, .78 * smoothstep(1. - aa, 1. + aa, back));
  glass *= 1. - .33 * band(back, .986, .013, aa);
  glass += lilac * .31 * band(back, 1.025, .012, aa);

  float bevel = smoothstep(.888 - aa, .91 + aa, r);
  vec3 border = mix(violet, pearl, .48 + .45 * sin(normal.y * 8. + z * 4.));
  border *= .74 + .22 * sin(normal.y * 3. + z * 9.);
  border += pearl * (gleam + .26 * band(normal.y, -.83, .065, .03));
  border *= 1. - .37 * band(r, .918, .012, aa);
  border += pearl * .36 * smoothstep(.975 - aa, .99, r);
  float strip = smoothstep(.69, .8, -normal.x) * smoothstep(.22, .5, s);
  border += pearl * .84 * strip * band(normal.y, -.18 + .45 * z, .40, .034);
  return mix(glass, border, bevel);
}

void main() {
  float c = max(.0001, abs(spin.x));
  float s = abs(spin.y);
  float side = spin.x * spin.y < 0. ? -1. : 1.;
  vec2 p = vec2(point.x * side, point.y);
  float aa = 1. / radius;
  float shift = halfDepth * s;
  float chord = sqrt(max(.0, 1. - p.y * p.y));
  vec2 q = vec2(max(0., abs(p.x) - shift), p.y);
  vec2 ellipse = vec2(q.x / c, q.y);
  float d = (length(ellipse) - 1.) * max(.001, length(ellipse)) / max(.001, length(vec2(ellipse.x / c, ellipse.y)));
  d = max(d, max(abs(p.y) - 1., abs(p.x) - shift - c));
  if (d > .43) discard;
  float opacity = 1. - smoothstep(-aa * .8, aa * .8, d);
  vec3 color = vec3(0.);
  if (opacity > 0.) {
    float depth = clamp((p.x + c * chord) / max(shift,.0001), -1., 1.);
    vec3 normal = vec3(-chord * c * side, p.y, chord * s);
    vec3 reflected = reflect(vec3(0.,0.,-1.), normal);
    vec2 uv = vec2((p.x - shift) / c, p.y);
    float seam = (p.x - shift + c * chord);
    float front = smoothstep(-aa, aa, seam) * smoothstep(.0, aa * 1.5, c);
    if (front < 1.) color = wall(reflected, depth, p.y, c, side);
    if (front > 0.) color = mix(color, face(uv, c, s, side, aa), front);
    color += pearl * .26 * band(seam, 0., .009, aa);
    color += lilac * .16 * smoothstep(-.022, 0., d);
  }

  // Soft bloom just outside the bright edges, without a screen-sized blur pass.
  float distanceToRim = abs(d);
  float glint = .4 + .6 * pow(abs(sin(3. * p.y + .7 * spin.x * spin.y + c * 2.)), 3.);
  float bloom = (.53 * exp(-distanceToRim * 36.) + .22 * exp(-distanceToRim * 8.)) * glint;
  bloom *= 1. - smoothstep(.26, .43, distanceToRim);
  frag = vec4(color * opacity + vec3(.65,.29,1.) * bloom, opacity + (1. - opacity) * bloom);
}`

export function createGlassRenderer(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Glass discs', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return null
  }

  const location = name => gl.getUniformLocation(program, name)
  const viewport = location('viewport')
  const centre = location('centre')
  const radius = location('radius')
  const bank = location('bank')
  const spin = location('spin')
  gl.useProgram(program)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  return {
    begin() {
      const { width, height } = gl.canvas
      gl.viewport(0, 0, width, height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(viewport, width, height)
    },
    disc(x, y, size, angle, tilt) {
      gl.uniform2f(centre, x, y)
      gl.uniform1f(radius, size)
      gl.uniform2f(spin, Math.cos(angle), Math.sin(angle))
      gl.uniform2f(bank, Math.cos(tilt), Math.sin(tilt))
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() { gl.deleteProgram(program) },
  }
}
