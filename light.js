'use strict';

// Coordinates are in the original landscape (1774 × 887), with the origin at top left.
// Only light is rendered. The full-resolution landscape stays in the document.
window.createLight = function createLight(canvas, poster) {
  const vertex = `
    attribute vec2 corner;
    uniform vec4 crop;
    varying vec2 p;
    void main() {
      p = crop.xy + corner * crop.zw;
      gl_Position = vec4(corner.x * 2. - 1., 1. - corner.y * 2., 0., 1.);
    }`;
  const fragment = `
    precision highp float;
    varying vec2 p;
    uniform sampler2D field, terrain;
    uniform vec3 state;
    uniform float mapped;
    #define t state.x
    #define wind state.y
    #define heat state.z

    // Two adjacent slices of a 3D lattice share one bilinear texture fetch.
    float noise(vec3 v) {
      vec3 i = floor(v), f = fract(v);
      f = f * f * (3. - 2. * f);
      vec2 uv = i.xy + vec2(37.,17.) * i.z + f.xy;
      vec2 pair = texture2D(field, (uv + .5) / 256.).rg;
      return mix(pair.x, pair.y, f.z);
    }
    float sq(float x) { return x * x; }
    float spot(vec2 v, vec2 radius) {
      vec2 d = v / radius;
      return exp(-dot(d, d));
    }
    vec3 flare(vec2 d) {
      return vec3(1.,.51,.18) * (spot(d, vec2(22.,19.)) * .72 +
          spot(d, vec2(119.,1.65)) * .52 + spot(d, vec2(53.,6.)) * .44);
    }
    // Project the view ray onto the stream. Wave scale grows towards the camera.
    vec3 water() {
      float depth = 188. / max(30., p.y - 614.);
      vec2 q = vec2((p.x - 1300.) * .013 * depth, depth * 33.);
      float swell = noise(vec3(q * vec2(.7,.44) + vec2(t * .17,t * .72), t * .18));
      float ripples = noise(vec3(q * vec2(2.4,1.9) + vec2(swell,t * 3.2), t * .55));
      float chop = noise(vec3(q * vec2(4.5,3.8) - vec2(.8,2.1) * t, 3.));
      float slope = ripples + .6 * (swell - .5) + .42 * (chop - .5);
      float glitter = smoothstep(.62, .92, slope);
      float mask = smoothstep(661.,683.,p.y) * (1. - smoothstep(843.,892.,p.y));
      // Reflected red light marks the channels between the rocks.
      if (mapped > .5) {
        vec3 rock = texture2D(terrain, p / vec2(1774.,887.)).rgb;
        mask *= smoothstep(.19,.62,rock.r) * smoothstep(.04,.31,rock.r - rock.b);
      } else {
        float mid = 1. - smoothstep(64.,154.,abs(p.x - 1300.));
        mask *= max(mid, spot(p - vec2(1100.,739.),vec2(88.,10.)));
      }
      float source = exp(-sq((p.x - 1301. + 33. * (swell - .5)) * depth / 85.));
      float flash = exp(-sq((p.y - 666. - 64. * t) / 27.));
      return mask * (.33 + source) * (.59 + .73 * heat + flash) *
          (vec3(.95,.36,.065) * glitter + vec3(.32,.08,.008) * sq(slope));
    }

    // Integrate several moving depths of valley mist. The ridge behind the
    // monument is shaded independently of the thin, backlit foreground layer.
    vec3 mist(float outside) {
      float margin = abs(p.x - 1300.);
      float band = spot(vec2(0.,p.y - 613.), vec2(1.,51.));
      float hills = smoothstep(1.,40.,outside) * (1. - smoothstep(591.,659.,p.y))
                  * smoothstep(232.,580.,p.y + .34 * margin);
      if (band + hills < .005) return vec3(0.);
      float d = 0.;
      vec3 r = vec3((p.x - 15. * t - 19. * wind) * .007,
                    (p.y + 7. * t) * .012, .089 * t);
      for (int j = 0; j < 3; j++) {
        float z = float(j);
        vec3 s = r * (1. + .43 * z) + vec3(z * 1.5, 0., z * 5.);
        float cloud = noise(s);
        s.xy += cloud * .7;
        cloud = cloud * .57 + .29 * noise(s * 2.63) + .14 * noise(s * 6.05);
        d += smoothstep(.39,.8,cloud) * (1. - .24 * z);
      }
      float scatter = .2 + .8 * exp(-max(0.,outside) * .006);
      float shade = smoothstep(72.,250.,margin) + .15;
      vec3 smoke = mix(vec3(.045,.054,.072),vec3(.236,.104,.056),scatter);
      return d * (hills * smoke + band * shade * vec3(.205,.079,.028))
            * (.5 + .54 * heat);
    }

    vec3 monument() {
      float y = p.y;
      float left = 1246. - .481 * (y - 73.);
      float right = 1375. + .491 * (y - 67.);
      float side = min(p.x - left, right - p.x);
      float cap = y - 73. + .055 * (p.x - 1246.);
      float base = 635. - .008 * (p.x - 980.) - y;
      float cut = max(1302. - .46 * (y - 224.) - p.x, p.x - 1302. - .482 * (y - 224.));
      float face = min(min(side,cut),min(cap,base));
      float inset = min(642. - y,min(p.x - 1301. + .5 * (y - 421.),1301. + .47 * (y - 421.) - p.x));
      float edge = max(face,inset);
      vec3 c = mist(-side - mix(8.,45.,smoothstep(70.,630.,y)));
      float burn = .38 + heat * .84;
      float ignition = exp(-sq((t - .60 + .00074 * (y - 223.)) / .29));
      if (edge > -145.) {
        // Vertical refraction channels in the molten glass, seen through the two cutouts.
        float lava = noise(vec3(p.x * .053, y * .012 + t * .56, t * .34));
        float vein = noise(vec3(p.x * .166, y * .005 + t * .85, 7.));
        float glow = smoothstep(-1.,3.,edge) * (.14 + sq(.77 * lava + .59 * vein));
        c += glow * (burn + ignition * 1.3) * vec3(.33,.171,.026);
        c += exp(-abs(edge) * .043) * vec3(.185,.044,.008) * (burn + ignition);
        // Uneven light climbs the two polished edges.
        float streak = 690. - mod(t * 116. + (p.x > 1300. ? 46. : 0.), 955.);
        float shine = exp(-sq((y - streak) / 68.)) * smoothstep(-5.,12.,cap) * smoothstep(-2.,9.,base);
        c += shine * exp(-abs(side) * .26) * vec3(1.,.72,.4);
        c += shine * exp(-abs(side) * .032) * vec3(.47,.185,.049);
      }
      vec2 tip = p - vec2(1302.,224.);
      c += flare(tip) * (.12 + .39 * heat + ignition);
      c += flare(p - vec2(1279. + 44. * sin(t * .96),70.)) * (.19 + .52 * heat);
      c += spot(tip,vec2(222.,185.)) * vec3(.17,.032,.003) * (heat + ignition);
      c += spot(p - vec2(1301.,643.),vec2(285.,36.)) * vec3(.32,.112,.009) * burn;
      return c * (1. - smoothstep(642.,666.,y));
    }
    void main() {
      vec3 c = p.y > 666. ? water() : monument();
      c *= smoothstep(620.,820.,p.x) * smoothstep(0.,35.,p.y);
      // Keep the explorer and the nearest edge of his reflection in silhouette.
      float explorer = (1. - smoothstep(8.,16.,abs(p.x - 1299.))) * smoothstep(605.,621.,p.y);
      c *= 1. - explorer * (1. - smoothstep(667.,688.,p.y));
      gl_FragColor = vec4(c,1.);
    }`;

  let gl, program, state, crop;
  let lastSize;
  function compile(kind, code) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  function texture(unit, name, wrap) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  }

  function init() {
    program = gl.createProgram();
    compile(gl.VERTEX_SHADER, vertex);
    compile(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    state = gl.getUniformLocation(program, 'state');
    crop = gl.getUniformLocation(program, 'crop');
    const corner = gl.getAttribLocation(program, 'corner');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0, 2,0, 0,2]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const data = new Uint8Array(256 * 256 * 4);
    let seed = 6258;
    for (let i = 0; i < data.length; i += 4) {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      data[i] = seed >>> 24;
      data[i + 3] = 255;
    }
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      data[4 * (y * 256 + x) + 1] = data[4 * (((y + 17) & 255) * 256 + ((x + 37) & 255))];
    }
    texture(0, 'field', gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    // Local file URLs have opaque origins. Use the analytic stream mask there.
    texture(1, 'terrain', gl.CLAMP_TO_EDGE);
    if (/^https?:$/.test(location.protocol)) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, poster);
      gl.uniform1f(gl.getUniformLocation(program, 'mapped'), 1);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    }
    canvas.hidden = false;
  }

  function resize(w, h, rect, quality) {
    lastSize = [w, h, rect, quality];
    if (canvas.hidden) return;
    const x = Math.max(0, rect.x + rect.width * .349);
    const y = Math.max(0, rect.y);
    const width = Math.min(w, rect.x + rect.width) - x;
    const height = Math.min(h, rect.y + rect.height) - y;
    const scale = Math.min(1.38, devicePixelRatio, Math.sqrt(740000 / (width * height))) * quality;
    Object.assign(canvas.style, {
      left: x + 'px', top: y + 'px', width: width + 'px', height: height + 'px'
    });
    canvas.width = Math.ceil(width * scale);
    canvas.height = Math.ceil(height * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const sx = 1774 / rect.width, sy = 887 / rect.height;
    gl.uniform4f(crop, (x - rect.x) * sx, (y - rect.y) * sy, width * sx, height * sy);
  }

  try {
    gl = canvas.getContext('webgl', {
      alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power'
    });
    if (!gl) return null;
    init();
  } catch (error) {
    canvas.hidden = true;
    console.warn('AIK Studio — light layer unavailable', error);
    return null;
  }

  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.hidden = true; });
  canvas.addEventListener('webglcontextrestored', () => {
    init();
    resize(...lastSize);
  });
  return { resize, draw(time, wind, energy) {
    if (canvas.hidden) return;
    gl.uniform3f(state, time, wind, energy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  } };
};
