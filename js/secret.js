(function () {
    const canvas = document.getElementById("gl");
    const errBox = document.getElementById("err");
    function fail(msg) { errBox.style.display = "block"; errBox.textContent = msg; console.error(msg); }

    const gl = canvas.getContext("webgl2", { antialias: false, depth: false, stencil: false, alpha: false });
    if (!gl) { fail("WebGL2 is not available in this browser / Wallpaper Engine build."); return; }

    // ── vertex: one fullscreen triangle ──
    const VERT = `#version 300 es
    in vec2 p;
    void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

    // ── fragment: the pattern shader (exported #version 300 es WebGL2) ──
    const FRAG = `#version 300 es
    precision highp float;
    precision highp int;
    uniform vec2  iResolution;
    uniform float iTime;
    out vec4 oColor;

    #define uResolution iResolution.xy
    #define uTime iTime

    #define time uTime
    const float noiseScale = 3.0;
    #define screenSize uResolution
    #define sampleOffset vec2(0.0)
    const float cellSize = 1.0;
    const float octaves = 5.0;
    const float gain = 0.7;

    #define morphPhase (uTime*0.04)
    #define scrollSpeed vec2(-0.05, -0.1)
    const vec2 loopD = vec2(0.0, 0.0);
    const float loopZ = 0.0;

    const vec4 PALETTE[110] = vec4[110](
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0,0.0,0.0,1.0),
    vec4(0.0219354,0.0163153,0.0274784,1.0),
    vec4(0.0438708,0.0326307,0.0549569,1.0),
    vec4(0.0658061,0.048946,0.0824353,1.0),
    vec4(0.0877415,0.0652614,0.109914,1.0),
    vec4(0.109677,0.0815767,0.137392,1.0),
    vec4(0.129765,0.0965181,0.162557,1.0),
    vec4(0.149853,0.11146,0.187721,1.0),
    vec4(0.169941,0.126401,0.212886,1.0),
    vec4(0.19003,0.141342,0.23805,1.0),
    vec4(0.210118,0.156284,0.263215,1.0),
    vec4(0.230206,0.171225,0.288379,1.0),
    vec4(0.250294,0.186167,0.313544,1.0),
    vec4(0.270382,0.201108,0.338708,1.0),
    vec4(0.290471,0.21605,0.363873,1.0),
    vec4(0.310559,0.230991,0.389037,1.0),
    vec4(0.330647,0.245932,0.414201,1.0),
    vec4(0.350735,0.260874,0.439366,1.0),
    vec4(0.370823,0.275815,0.46453,1.0),
    vec4(0.387864,0.28849,0.485877,1.0),
    vec4(0.404904,0.301164,0.507223,1.0),
    vec4(0.421944,0.313839,0.52857,1.0),
    vec4(0.438985,0.326513,0.549916,1.0),
    vec4(0.456025,0.339187,0.571262,1.0),
    vec4(0.471033,0.350351,0.590064,1.0),
    vec4(0.486042,0.361514,0.608865,1.0),
    vec4(0.50105,0.372677,0.627666,1.0),
    vec4(0.516059,0.38384,0.646467,1.0),
    vec4(0.531067,0.395003,0.665268,1.0),
    vec4(0.546075,0.406166,0.684069,1.0),
    vec4(0.561084,0.417329,0.70287,1.0),
    vec4(0.576092,0.428492,0.721671,1.0),
    vec4(0.591101,0.439656,0.740472,1.0),
    vec4(0.606109,0.450819,0.759273,1.0),
    vec4(0.621118,0.461982,0.778074,1.0),
    vec4(0.636126,0.473145,0.796875,1.0),
    vec4(0.636126,0.473145,0.796875,1.0),
    vec4(0.636126,0.473145,0.796875,1.0),
    vec4(0.636126,0.473145,0.796875,1.0),
    vec4(0.636126,0.473145,0.796875,1.0),
    vec4(0.636126,0.473145,0.796875,1.0),
    vec4(0.636126,0.473145,0.796875,1.0),
    vec4(0.636126,0.473145,0.796875,1.0)
    );
    vec4 paletteLookup(float x){
    int i = clamp(int(clamp(x,0.0,1.0)*256.0),0,255);
    return PALETTE[clamp(int(float(i)/255.0*110.0),0,109)];
    }

    #define MAX_OCTAVES 10
    #define MORPH_DESYNC_AMP   1.6
    #define MORPH_DESYNC_SCALE 2.5

    vec3 hash33(vec3 p) {
        p = fract(p * vec3(0.1031, 0.1030, 0.0973));
        p += dot(p, p.yxz + 33.33);
        return -1.0 + 2.0 * fract((p.xxy + p.yxx) * p.zyx);
    }

    float gnoise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        vec3 u = f * f * (3.0 - 2.0 * f);
        return mix(
            mix(mix(dot(hash33(i + vec3(0,0,0)), f - vec3(0,0,0)),
                    dot(hash33(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                mix(dot(hash33(i + vec3(0,1,0)), f - vec3(0,1,0)),
                    dot(hash33(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
            mix(mix(dot(hash33(i + vec3(0,0,1)), f - vec3(0,0,1)),
                    dot(hash33(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                mix(dot(hash33(i + vec3(0,1,1)), f - vec3(0,1,1)),
                    dot(hash33(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y),
            u.z);
    }

    float basisSample(vec3 p, vec2 d, float pz) {
        
        return gnoise3(p);
    }

    float fbm3(vec3 p) {
        float v = 0.0, a = 0.5, norm = 0.0;
        vec2  d  = loopD;
        float pz = loopZ;
        int oct = int(octaves + 0.5);
        for (int i = 0; i < MAX_OCTAVES; i++) {
            if (i >= oct) break;
            float sn = basisSample(p, d, pz);
            float t;
            {
                t = 1.0 - abs(sn);
                t = t * t;
            }
            v    += a * t;
            norm += a;
            p     = p * 2.0 + vec3(5.3, 1.7, 3.1);
            d    *= 2.0;
            pz   *= 2.0;
            a    *= gain;
        }
        return v / norm;
    }

    float whash2(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p.yx + 19.19);
        return fract((p.x + p.y) * 43.32);
    }
    float wnoise2(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(whash2(i + vec2(0.0, 0.0)), whash2(i + vec2(1.0, 0.0)), u.x),
                mix(whash2(i + vec2(0.0, 1.0)), whash2(i + vec2(1.0, 1.0)), u.x), u.y);
    }





    vec2 warpUV(vec2 uv) {
        return uv;
    }

    vec2 rotateUV(vec2 uv) {
        return uv;
    }

    float fieldN(vec2 uv, float mzExtra) {
        float mz = morphPhase + mzExtra;

        mz += MORPH_DESYNC_AMP * (wnoise2(uv * MORPH_DESYNC_SCALE) - 0.5);
        
        vec2 nsv = vec2(noiseScale);
        return fbm3(vec3(uv * nsv + time * scrollSpeed, mz));
    }

    vec4 shade(vec2 screen_coords) {
        vec2 block = floor((screen_coords + sampleOffset) / cellSize) * cellSize;
        vec2 uv0   = warpUV(block / screenSize);
        float mzAdd = 0.0, valAdd = 0.0;
        vec2 uvDisp = vec2(0.0);

        float n = fieldN(rotateUV(uv0 + uvDisp), mzAdd);
        n = clamp(n + valAdd, 0.0, 1.0);
        return paletteLookup(n);
    }


    void mainImage(out vec4 fragColor, in vec2 fragCoord){
    vec4 c = shade(vec2(fragCoord.x, iResolution.y - fragCoord.y));
    fragColor = vec4(c.rgb * c.a, 1.0);
    }

    void main() {
    vec4 c;
    mainImage(c, gl_FragCoord.xy);
    oColor = c;
    }`;

    // ── compile + link ──
    function compile(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error("Shader compile error:\n" + gl.getShaderInfoLog(sh));
        }
        return sh;
    }
    let prog;
    try {
        prog = gl.createProgram();
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error("Program link error:\n" + gl.getProgramInfoLog(prog));
        }
    } catch (e) { fail(String(e.message || e)); return; }

    gl.useProgram(prog);

    // fullscreen triangle
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes  = gl.getUniformLocation(prog, "iResolution");
    const uTime = gl.getUniformLocation(prog, "iTime");
    const uMouse = gl.getUniformLocation(prog, "iMouse");

    // buffer tracks the display size for crisp full-res; re-sized on window resize
    function resize() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width  = Math.max(1, Math.round(window.innerWidth  * dpr));
        canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, canvas.width, canvas.height);
    }

    window.addEventListener("resize", resize);
    resize();

    // feed the cursor into iMouse (Shadertoy-style bottom-left origin, in buffer pixels)
    function setMouse(e) {
        const mx = e.clientX / window.innerWidth  * canvas.width;
        const my = canvas.height - e.clientY / window.innerHeight * canvas.height;
        gl.uniform2f(uMouse, mx, my);
    }
    window.addEventListener("pointermove", setMouse);
    gl.uniform2f(uMouse, canvas.width * 0.5, canvas.height * 0.5);

    const start = performance.now();
    function frame(now) {
        gl.uniform1f(uTime, (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();

(function () {
  const canvas = document.getElementById("loginBG");
  const errBox = document.getElementById("errlogin");
  function fail(msg) { errBox.style.display = "block"; errBox.textContent = msg; console.error(msg); }

  const gl = canvas.getContext("webgl2", { antialias: false, depth: false, stencil: false, alpha: false });
  if (!gl) { fail("WebGL2 is not available in this browser / Wallpaper Engine build."); return; }

  const SEED_EPOCH = Math.random() * 64;

  const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

  const STEP_FRAG = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uState;
uniform vec2 driftStep;
uniform float flowStep;
uniform float freeze;
uniform float seedBurst;
uniform float seedEpoch;
uniform vec2 mousePos;
uniform float dragActive;
out vec4 oColor;

const float feed = 0.0105;
const float kill = 0.048;
const vec2 simMargin = vec2(1.5, 1.5);
const vec2 simTexel = vec2(0.00104167, 0.00185185);
const float hoverDragOnly = 1.0;
const float mixFeed = 0.08676;
const float mixKill = 0.05753;

const float hardEdge = 0.0;
const float simScale = 3.2;

#define screenSize vec2(640.0, 360.0)
const float polar = 0.0;

const float hoverEnable = 0.0;
const float hoverRadius = 35.0;
const float hoverDrawRadius = 5.0;

const float hoverMode = 1.0;
const float warpType = 0.0;

const float seedRadius = 8.0;
const float seedPitch = 0.0;
const float seedFill = 0.0;

const float flowType = 2.0;

const float mixSize = 0.76;
const float mixSharp = 0.55;

#define DIFF_V 0.5

#define DRAW_U       0.5
#define DRAW_V       0.25
#define DRAW_JITTER  0.05

vec2 geoUV(vec2 uv) {
    return uv;
}
vec2 geoInv(vec2 uv) {
    return uv;
}
vec2 geoVec(vec2 v) {
    return v;
}

vec2 warpUV(vec2 uv) {
    return uv;
}

vec2 rotateUV(vec2 uv) {
    return uv;
}

float mirror1(float x) { return 1.0 - abs(mod(x, 2.0) - 1.0); }
vec2 simUV(vec2 uv) {
    
    return vec2(mirror1(uv.x), mirror1(uv.y));
}

vec2 zoomUV(vec2 uv) {
    return 0.5 + (uv - 0.5) / (max(simScale, 1.0) * max(simMargin, vec2(1.0)));
}
vec2 simPoint(vec2 p) {
    
    return simUV(rotateUV(geoInv(warpUV(geoUV(zoomUV(p / screenSize)))))) / simTexel;
}

void plant(inout float u, inout float v, float amp, float tv) {
    u -= amp * max(u - DRAW_U, 0.0);
    v += amp * max(tv - v, 0.0);
}

float shash(vec2 p, float k) {
    p = fract(p * vec2(127.1, 311.7) + k * vec2(0.71, 0.37));
    p += dot(p, p.yx + 19.19 + k);
    return fract((p.x + p.y) * 43.32);
}

float drawV(vec2 px) { return DRAW_V + DRAW_JITTER * shash(px + 11.0, seedEpoch); }

#define SEED_PITCH 4.5

#define SEED_FILL 0.55

float spawnMask(vec2 px, float epoch) {
    vec2  org  = vec2(0.0);
    vec2  size = 1.0 / simTexel;
    
    vec2  q    = px - org;                       
    vec2  pic  = screenSize;
    vec2  c    = q - size * 0.5;
    {                       
        float r    = seedRadius > 0.0 ? seedRadius : max(0.035 * pic.y, 4.0);
        float p    = seedPitch  > 0.0 ? seedPitch  : SEED_PITCH;
        vec2  want = seedRadius > 0.0 ? vec2(r * p) : pic / vec2(8.0, 5.0);
        vec2  grid = max(floor(size / want), vec2(1.0));
        vec2  cell = size / grid;
        vec2  g    = floor(q / cell);
        float keep = seedFill > 0.0 ? seedFill : SEED_FILL;
        bool  tile = !(hardEdge > 0.5 && polar < 0.5 && warpType < 0.5);
        for (int dy = -1; dy <= 1; dy++) {
            for (int dx = -1; dx <= 1; dx++) {
                vec2 gc = g + vec2(float(dx), float(dy));

                vec2 gh = gc;
                if (tile) {
                    gh = mod(gc, grid);
                } else if (gc.x < 0.0 || gc.y < 0.0 || gc.x >= grid.x || gc.y >= grid.y) {
                    continue;
                }
                if (shash(gh, epoch) < 1.0 - keep) continue;
                vec2 jc = (gc + vec2(shash(gh + 3.1, epoch), shash(gh + 7.7, epoch))) * cell;
                if (!tile) jc = clamp(jc, vec2(r), size - vec2(r));
                if (length(q - jc) <= r) return 1.0;
            }
        }
        return 0.0;
    }
    vec2 grid = max(floor(size / (pic / vec2(10.0, 6.0))), vec2(1.0));
    vec2 cell = size / grid;                     
    vec2 ctr  = (floor(q / cell) + 0.5) * cell;
    return step(length(q - ctr), max(0.025 * pic.y, 3.0));
}

vec2 wrapT(sampler2D tex, vec2 p) {
    
    return texture(tex, fract(p)).rg;
}

#define FLOW_CORE   0.12
vec2 flowVec(vec2 uv) {
    float asp = screenSize.x / screenSize.y;
    vec2  c   = (uv - 0.5) * vec2(asp, 1.0);
    vec2  v   = vec2(0.0);
    {                
        float r = max(length(c), 1e-5);
        v = vec2(-c.y, c.x) / r * (FLOW_CORE / max(r, FLOW_CORE));
    }
    return v / vec2(asp, 1.0);
}

#define MIX_SHARP_TOP 0.75
#define MIX_SOFT      0.5
#define MIX_HARD      0.008

float mixMask(vec2 px) {
    
    vec2  size = 1.0 / simTexel;

    vec2  c    = (px - size * 0.5) * max(simScale, 1.0) / max(screenSize.y * 0.5, 1.0);
    float t;
    {                                   
        float r = max(mixSize, 1e-3);
        t = 0.5 + (r - length(c)) / (2.0 * r);             
    }
    float e = mix(MIX_SOFT, MIX_HARD, clamp(mixSharp / MIX_SHARP_TOP, 0.0, 1.0));
    return smoothstep(0.5 - e, 0.5 + e, t);
}

vec4 shade(sampler2D tex, vec2 tc, vec2 screen_coords) {
    vec2 base = tc + driftStep;
    
    if (flowType > 0.5 && flowStep != 0.0) base += geoVec(flowStep * flowVec(geoUV(tc)));
    vec2  c = wrapT(tex, base);
    float u = c.x, v = c.y;

    if (seedBurst > 0.5) {
        float m = spawnMask(screen_coords, seedEpoch);
        return vec4(mix(u, DRAW_U, m), mix(v, drawV(screen_coords), m), 0.0, 1.0);
    }

    if (freeze < 0.5) {
        vec2 lap = -c;
        lap += 0.20 * wrapT(tex, base + vec2( simTexel.x, 0.0));
        lap += 0.20 * wrapT(tex, base + vec2(-simTexel.x, 0.0));
        lap += 0.20 * wrapT(tex, base + vec2(0.0,  simTexel.y));
        lap += 0.20 * wrapT(tex, base + vec2(0.0, -simTexel.y));
        lap += 0.05 * wrapT(tex, base + simTexel);
        lap += 0.05 * wrapT(tex, base - simTexel);
        lap += 0.05 * wrapT(tex, base + vec2( simTexel.x, -simTexel.y));
        lap += 0.05 * wrapT(tex, base + vec2(-simTexel.x,  simTexel.y));

        float F = feed, K = kill;
        {
            float m = mixMask(screen_coords);
            F = mix(F, mixFeed, m);
            K = mix(K, mixKill, m);
        }
        float uvv = u * v * v;
        u = u + (lap.x - uvv + F * (1.0 - u));
        v = v + (DIFF_V * lap.y + uvv - (F + K) * v);

    }

    float hgate = hoverEnable * ((hoverDragOnly > 0.5) ? dragActive : 1.0);

    if (hgate > 0.5) {
        float hr = (hoverMode > 0.5) ? hoverDrawRadius : hoverRadius;
        float rr = max(hr, 1.0);
        float d  = length(screen_coords - simPoint(mousePos));
        { plant(u, v, step(d, rr), drawV(screen_coords)); }
    }

    return vec4(clamp(u, 0.0, 1.0), clamp(v, 0.0, 1.0), 0.0, 1.0);
}


void main(){
  vec2 sim = vec2(960.0, 540.0);
  vec2 uv = gl_FragCoord.xy / sim;
  oColor = shade(uState, uv, gl_FragCoord.xy);
}`;
  const DISP_FRAG = `#version 300 es
precision highp float;
precision highp int;

uniform sampler2D uState;
uniform vec2 uResolution;
out vec4 oColor;

const vec2 simMargin = vec2(1.5, 1.5);
const float paletteCells = 110.0;
const vec2 simTexel = vec2(0.00104167, 0.00185185);
#define screenSize uResolution
#define sampleOffset vec2(0.0)
const float cellSize = 1.0;

const float simScale = 3.2;

const float gloss = 0.8;
const float glossPalette = 0.0;
const float lightAngle = 45.0;
const float shine = 44.0;

const vec4 PALETTE[110] = vec4[110](
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0,0.0,0.0,0.0),
  vec4(0.0489328,0.0363958,0.0612981,0.0769231),
  vec4(0.0978655,0.0727915,0.122596,0.153846),
  vec4(0.146798,0.109187,0.183894,0.230769),
  vec4(0.195731,0.145583,0.245192,0.307692),
  vec4(0.244664,0.181979,0.30649,0.384615),
  vec4(0.293597,0.218375,0.367788,0.461538),
  vec4(0.342529,0.25477,0.429087,0.538462),
  vec4(0.391462,0.291166,0.490385,0.615385),
  vec4(0.440395,0.327562,0.551683,0.692308),
  vec4(0.489328,0.363958,0.612981,0.769231),
  vec4(0.53826,0.400353,0.674279,0.846154),
  vec4(0.587193,0.436749,0.735577,0.923077),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0),
  vec4(0.636126,0.473145,0.796875,1.0)
);
vec4 paletteLookup(float x){
  int i = clamp(int(clamp(x,0.0,1.0)*256.0),0,255);
  return PALETTE[clamp(int(float(i)/255.0*110.0),0,109)];
}

#define TAU 6.28318530718

vec2 geoUV(vec2 uv) {
    return uv;
}
vec2 geoInv(vec2 uv) {
    return uv;
}
vec2 zoomUV(vec2 uv) {
    return 0.5 + (uv - 0.5) / (max(simScale, 1.0) * max(simMargin, vec2(1.0)));
}

vec2 warpUV(vec2 uv) {
    return uv;
}

vec2 rotateUV(vec2 uv) {
    return uv;
}

float mirror1(float x) { return 1.0 - abs(mod(x, 2.0) - 1.0); }
vec2 simUV(vec2 uv) {
    
    return vec2(mirror1(uv.x), mirror1(uv.y));
}

#define ALIVE        0.375

#define RELIEF_SLOPE 6.0
#define LIGHT_Z      0.55
#define GLOSS_RIM    0.06

float fillAt(sampler2D tex, vec2 uv) {
    return clamp(texture(tex, uv).g * 2.5, 0.0, 1.0);
}

float domeAt(sampler2D tex, vec2 uv) {
    return sqrt(max(fillAt(tex, uv) - ALIVE, 0.0) / (1.0 - ALIVE));
}

float glossAt(sampler2D tex, vec2 uv) {
    
    float in_ = smoothstep(ALIVE, ALIVE + GLOSS_RIM, fillAt(tex, uv));
    if (in_ <= 0.0) return 0.0;
    vec2  e  = simTexel;
    float hx = domeAt(tex, fract(uv + vec2(e.x, 0.0))) - domeAt(tex, fract(uv - vec2(e.x, 0.0)));
    float hy = domeAt(tex, fract(uv + vec2(0.0, e.y))) - domeAt(tex, fract(uv - vec2(0.0, e.y)));
    vec3  n  = normalize(vec3(-hx * RELIEF_SLOPE, -hy * RELIEF_SLOPE, 1.0));
    float a  = lightAngle * TAU / 360.0;
    vec3  l  = normalize(vec3(cos(a), -sin(a), LIGHT_Z));
    vec3  h  = normalize(l + vec3(0.0, 0.0, 1.0));
    float sp = pow(max(dot(n, h), 0.0), max(shine, 1.0));
    return clamp(gloss * in_ * sp, 0.0, 1.0);
}

float scalarAt(sampler2D tex, vec2 uv) {
    return fillAt(tex, uv);
}

vec4 shade(sampler2D tex, vec2 texture_coords, vec2 screen_coords) {
    vec2 block = floor((screen_coords + sampleOffset) / cellSize) * cellSize;
    
    vec2 uv    = simUV(rotateUV(geoInv(warpUV(geoUV(zoomUV(block / screenSize))))));
    float n = scalarAt(tex, uv);

    {
        bool  fromPal = glossPalette > 0.5;
        float span    = (fromPal && paletteCells > 1.5)
                        ? (paletteCells - 1.0) / paletteCells : 1.0;
        vec4  hi      = fromPal ? paletteLookup(1.0) : vec4(1.0, 1.0, 1.0, 1.0);
        vec4  col     = mix(paletteLookup(n * span), hi, glossAt(tex, uv));
        
        return col;
    }
    return paletteLookup(n);
}


void main(){
  vec2 sc = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 uv = sc / vec2(960.0, 540.0);
  vec4 c = shade(uState, uv, sc);
  oColor = vec4(c.rgb * c.a, 1.0);
}`;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error("Shader compile error:\n" + gl.getShaderInfoLog(sh));
    }
    return sh;
  }
  function build(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error("Program link error:\n" + gl.getProgramInfoLog(p));
    }
    return p;
  }
  let stepProg, dispProg;
  try { stepProg = build(VERT, STEP_FRAG); dispProg = build(VERT, DISP_FRAG); }
  catch (e) { fail(String(e.message || e)); return; }

  // one fullscreen triangle, shared by both programs (same attribute slot)
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  for (const prog of [stepProg, dispProg]) {
    gl.useProgram(prog);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  const SW = 960, SH = 540;
  const CW = 640, CH = 360;
  const STEPS = 6, WARMUP = 60;
  const REF_FPS = 60, MAX_STEPS = 32, MAX_DT = 0.05;
  const WARP_SPEED = 0.5, MIX_MORPH = 0.02;
  const SCROLL_X = 0, SCROLL_Y = 0, WALLED = false;
  const FLOW_ON = true, FLOW_RATE = -0.005;

  // RGBA16F must be render-target-able; without the extension fall back to 8-bit, which is
  // exactly how the app degrades when the GPU has no float canvas (tiny per-step updates
  // quantise away, so the reaction looks coarser but still runs).
  const flt = gl.getExtension("EXT_color_buffer_float");
  if (!flt) console.warn("no EXT_color_buffer_float - falling back to 8-bit, reaction will be coarse");
  const IFMT = flt ? gl.RGBA16F : gl.RGBA8, TYPE = flt ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

  function target() {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, IFMT, SW, SH, 0, gl.RGBA, TYPE, null);
    // the sim is a torus: the step wraps every read, so repeat-wrap lets linear filtering
    // interpolate across the seam instead of clamping at it
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex: tex, fbo: fbo };
  }
  let src = target(), dst = target();

  // null-safe: a uniform the minimizer folded out has no location
  function U(prog, n) { return gl.getUniformLocation(prog, n); }
  function f1(l, v) { if (l) gl.uniform1f(l, v); }
  function f2(l, a, b) { if (l) gl.uniform2f(l, a, b); }
  function fv(l, a) { if (l) gl.uniform1fv(l, a); }
  function v2v(l, a) { if (l) gl.uniform2fv(l, a); }

  const sU = {};
  sU.driftStep = U(stepProg, "driftStep");
  sU.flowStep = U(stepProg, "flowStep");
  sU.freeze = U(stepProg, "freeze");
  sU.seedBurst = U(stepProg, "seedBurst");
  sU.seedEpoch = U(stepProg, "seedEpoch");
  sU.mousePos = U(stepProg, "mousePos");
  sU.dragActive = U(stepProg, "dragActive");
  sU.state = U(stepProg, "uState");
  const dU = {};
  dU.uResolution = U(dispProg, "uResolution");
  dU.state = U(dispProg, "uState");
  dU.res = U(dispProg, "uResolution");
  // PIXELS off: the display follows the window. The STEP viewport never does — it is the
  // sim grid, and resizing it would restart the simulation.
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width  = Math.max(1, Math.round(window.innerWidth  * dpr));
    canvas.height = Math.max(1, Math.round(window.innerHeight * dpr));
  }
  window.addEventListener("resize", resize);
  resize();

  let warpPhase = 0, mixPhase = 0;
  let mx = -9999, my = -9999, dragOn = 0;

  // one step: read src, write dst, swap
  function step(seed, freeze, drift, flow) {
    gl.useProgram(stepProg);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
    gl.viewport(0, 0, SW, SH);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    if (sU.state) gl.uniform1i(sU.state, 0);
    f1(sU.seedBurst, seed); f1(sU.freeze, freeze);
    f1(sU.warpPhase, warpPhase); f1(sU.mixPhase, mixPhase);
    f2(sU.driftStep, drift[0], drift[1]); f1(sU.flowStep, flow);
    f1(sU.seedEpoch, SEED_EPOCH);
    f2(sU.mousePos, mx, my); f1(sU.dragActive, dragOn);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const t = src; src = dst; dst = t;
  }

  function display() {
    gl.useProgram(dispProg);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    if (dU.state) gl.uniform1i(dU.state, 0);
    f1(dU.warpPhase, warpPhase);
    f2(dU.res, canvas.width, canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // seed: an empty substrate (u = 1, v = 0), then ONE frozen burst pass - all the SPAWN
  // geometry lives in the step shader - then the warm-up, so structure shows immediately
  gl.bindFramebuffer(gl.FRAMEBUFFER, src.fbo);
  gl.viewport(0, 0, SW, SH);
  gl.clearColor(1, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  step(1, 1, [0, 0], 0);
  for (let i = 0; i < WARMUP; i++) step(0, 0, [0, 0], 0);
  display();

  let last = performance.now(), stepAcc = 0, dtAcc = 0;
  function frame(now) {
    const dt = Math.min(MAX_DT, (now - last) / 1000); last = now;
    warpPhase += dt * WARP_SPEED; mixPhase += dt * MIX_MORPH;
    stepAcc += STEPS * REF_FPS * dt; dtAcc += dt;
    let n = Math.floor(stepAcc); stepAcc -= n;
    if (n > MAX_STEPS) { n = MAX_STEPS; stepAcc = 0; }
    const sdt = dtAcc; if (n > 0) dtAcc = 0;
    const drift = (WALLED || n <= 0) ? [0, 0] : [SCROLL_X * sdt / n, SCROLL_Y * sdt / n];
    const flow = (!FLOW_ON || n <= 0) ? 0 : FLOW_RATE * sdt / n;
    for (let i = 0; i < n; i++) step(0, 0, drift, flow);
    if (n <= 0) step(0, 1, [0, 0], 0);   // SPEED 0: a frozen pass, so cursor edits still land
    display();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();