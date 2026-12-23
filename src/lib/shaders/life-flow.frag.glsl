layout(std140) uniform Frame {
	vec4 uView;
	vec4 uWas;
	vec4 uSpan;
	vec4 uTime;
	vec4 uLod;
	vec4 uStroke;
	vec4 uPush;
	vec4 uLamp;
	vec4 uPlant;
	vec4 uRamp[5];
};

uniform sampler2D uCells;
uniform sampler2D uNoise;
uniform sampler2D uState;
uniform sampler2D uVelocity;
uniform sampler2D uPressure;
uniform sampler2D uDye;
uniform sampler2D uNear;
uniform sampler2D uWide;
uniform sampler2D uScene;
uniform sampler2D uSource;
uniform vec2 uPixel;
uniform vec2 uStride;

out vec4 color;

#define origin uView.xy
#define cellPx uView.z
#define paper uView.w
#define fresh uWas.w
#define viewport uSpan.xy
#define board uSpan.zw
#define dt uTime.x
#define clock uTime.y
#define gain uTime.z
#define stroking uTime.w
#define simPx uLod.w
#define density uPush.z
#define elapsed uPush.w

float saturate(float x) {
	return clamp(x, 0.0, 1.0);
}

float settle(float tau) {
	return exp(-dt / tau);
}

vec4 stateAt(vec2 at, float lod) {
	return textureLod(uState, at / board, lod);
}

vec4 noise(vec2 at) {
	return texture(uNoise, at / NOISE_LATTICE);
}

float inside(vec2 at) {
	vec2 low = step(vec2(0.0), at);
	vec2 high = step(at, viewport);
	return low.x * low.y * high.x * high.y;
}

float brush(vec2 px, float radius) {
	vec2 run = uStroke.zw - uStroke.xy;
	float along = saturate(dot(px - uStroke.xy, run) / (dot(run, run) + 1e-3));
	float gap = length(px - uStroke.xy - run * along) / radius;
	return exp(-gap * gap) * stroking;
}

vec4 compass(vec2 heading) {
	vec4 way = max(vec4(heading.x, -heading.x, heading.y, -heading.y), 0.0);
	return way * way;
}

vec3 wake(vec4 way) {
	return vec3(0.6, 0.0, 0.055)
		+ vec3(0.55, 0.0, 0.62) * way.x
		+ vec3(0.6, 0.27, 0.0) * way.y
		+ vec3(0.1, 0.0, 0.34) * way.z
		+ vec3(0.6, 0.46, 0.04) * way.w;
}

vec3 soak(vec4 way) {
	return vec3(0.75, 2.2, 1.9)
		+ vec3(0.2, 1.2, -0.5) * way.x
		+ vec3(-0.45, -0.4, 1.4) * way.y
		+ vec3(1.0, 1.0, 0.4) * way.z
		+ vec3(-0.5, -1.2, 1.3) * way.w;
}

#ifdef STATE
void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	float code = floor(texture(uCells, uv).r * 255.0 + 0.5);
	float alive = step(BORN - 0.5, code);
	float born = alive * step(code, BORN + 0.5) * fresh;
	float died = step(DIED - 0.5, code) * (1.0 - alive) * fresh;
	float elder = saturate((code - BORN) / ELDER);
	float planted = step(distance(gl_FragCoord.xy, uPlant.xy), uPlant.z);
	vec4 old = textureLod(uState, uv, 0.0);
	color = vec4(
		mix(alive, old.r, settle(mix(FALL, RISE, alive))),
		max(old.g * settle(HEAT), born),
		max(old.b * settle(HEAT), (born + died) * planted),
		mix(old.a, mix(elder, old.a, settle(0.5)), alive)
	);
}
#endif

#ifdef VELOCITY
float drive(vec2 cell, vec2 offset) {
	return stateAt(cell + offset * max(0.8, simPx / cellPx), uLod.x).b;
}

void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	vec2 px = uv * viewport;
	vec2 cell = origin + px / cellPx;
	vec2 before = (cell - uWas.xy) * uWas.z;
	vec2 beforeUv = before / viewport;
	vec2 from = before - texture(uVelocity, beforeUv).xy * dt;
	vec2 flow = texture(uVelocity, from / viewport).xy * inside(from) * exp(-dt * DRAG);

	float east = texture(uVelocity, beforeUv + vec2(uPixel.x, 0.0)).z;
	float west = texture(uVelocity, beforeUv - vec2(uPixel.x, 0.0)).z;
	float south = texture(uVelocity, beforeUv + vec2(0.0, uPixel.y)).z;
	float north = texture(uVelocity, beforeUv - vec2(0.0, uPixel.y)).z;
	vec2 slope = vec2(abs(east) - abs(west), abs(south) - abs(north));
	vec2 lean = slope / (length(slope) + 0.02);
	flow += vec2(lean.y, -lean.x) * texture(uVelocity, beforeUv).z * simPx * dt * CONFINE;

	vec2 shove = vec2(
		drive(cell, vec2(1.0, 0.0)) - drive(cell, vec2(-1.0, 0.0)),
		drive(cell, vec2(0.0, 1.0)) - drive(cell, vec2(0.0, -1.0))
	);
	flow += shove * stateAt(cell, uLod.x).b * gain * gain * PUSH * dt;

	vec2 eddy = px / 260.0 + vec2(0.0, clock * 0.05);
	flow += vec2(
		noise(eddy + vec2(0.0, 0.1)).x - noise(eddy - vec2(0.0, 0.1)).x,
		noise(eddy - vec2(0.1, 0.0)).x - noise(eddy + vec2(0.1, 0.0)).x
	) * CURL * dt;

	color = vec4(mix(flow, uPush.xy, brush(px, BRUSH) * 0.55), 0.0, 1.0);
}
#endif

#ifdef DIVERGENCE
void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	vec2 dx = vec2(uPixel.x, 0.0);
	vec2 dy = vec2(0.0, uPixel.y);
	float spread = texture(uVelocity, uv + dx).x - texture(uVelocity, uv - dx).x
		+ texture(uVelocity, uv + dy).y - texture(uVelocity, uv - dy).y;
	float swell = stateAt(origin + uv * viewport / cellPx, uLod.x).b * gain * simPx * SWELL;
	color = vec4(texture(uPressure, uv).x * 0.8, spread * 0.5 - swell, 0.0, 1.0);
}
#endif

#ifdef RELAX
vec2 tap(vec2 uv, float x, float y) {
	return texture(uPressure, uv + uPixel * vec2(x, y)).xy;
}

void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	vec2 here = tap(uv, 0.0, 0.0);
	float axis = tap(uv, 1.0, 0.0).y + tap(uv, -1.0, 0.0).y + tap(uv, 0.0, 1.0).y + tap(uv, 0.0, -1.0).y;
	float diagonal = tap(uv, 1.0, 1.0).x + tap(uv, 1.0, -1.0).x + tap(uv, -1.0, 1.0).x + tap(uv, -1.0, -1.0).x;
	float far = tap(uv, 2.0, 0.0).x + tap(uv, -2.0, 0.0).x + tap(uv, 0.0, 2.0).x + tap(uv, 0.0, -2.0).x;
	float p = (here.x * 4.0 + diagonal * 2.0 + far - axis) / 16.0 - here.y / 4.0;
	vec2 rim = step(vec2(1.0), min(uv, 1.0 - uv) / uPixel);
	color = vec4(p * rim.x * rim.y, here.y, 0.0, 1.0);
}
#endif

#ifdef PROJECT
void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	vec2 dx = vec2(uPixel.x, 0.0);
	vec2 dy = vec2(0.0, uPixel.y);
	vec2 climb = vec2(
		texture(uPressure, uv + dx).x - texture(uPressure, uv - dx).x,
		texture(uPressure, uv + dy).x - texture(uPressure, uv - dy).x
	);
	float spin = texture(uVelocity, uv + dx).y - texture(uVelocity, uv - dx).y
		- texture(uVelocity, uv + dy).x + texture(uVelocity, uv - dy).x;
	color = vec4(clamp(texture(uVelocity, uv).xy - climb * 0.5, -1600.0, 1600.0), spin * 0.5 / simPx, 1.0);
}
#endif

#ifdef DYE
vec4 tap(vec2 at) {
	return texture(uDye, at / viewport);
}

void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	vec2 px = uv * viewport;
	vec2 cell = origin + px / cellPx;
	vec2 flow = texture(uVelocity, uv).xy;
	vec2 from = (cell - uWas.xy) * uWas.z - flow * dt;
	vec4 ring = 0.25 * (tap(from + vec2(4.0, 0.0)) + tap(from - vec2(4.0, 0.0)) + tap(from + vec2(0.0, 4.0)) + tap(from - vec2(0.0, 4.0)));
	vec4 kept = mix(ring, tap(from), exp(-dt * DIFFUSE)) * inside(from);
	float life = kept.w / max(kept.x, 1e-4);
	float left = max(life - elapsed / SMOKE_LIFE, 0.0);
	kept = vec4(kept.xyz, kept.x * left) * pow(left / max(life, 1e-4), 1.5);

	float strand = noise(cell * 0.9 + clock * 0.7).y * 1.6 + 0.2;
	float amount = stateAt(cell, uLod.y).b * PLANT_IN * gain * strand * dt;
	float speed = length(flow);
	vec2 heading = flow / (speed + 1.0) * smoothstep(4.0, 70.0, speed);
	kept += vec4(1.0, heading, 1.0) * amount;
	kept += vec4(1.0, uPush.xy / (length(uPush.xy) + 1.0), 1.0) * brush(px, BRUSH * 0.74) * dt * BRUSH_IN;
	color = kept / max(1.0, kept.x / 3.0);
}
#endif

#ifdef LIGHT
void main() {
	vec4 s = stateAt(origin + gl_FragCoord.xy * uPixel * viewport / cellPx, uLod.z);
	color = vec4((s.g * s.g * 1.6 + s.r * 0.05) * gain, 0.0, 0.0, 1.0);
}
#endif

#ifdef BLUR
void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	vec4 sum = vec4(0.0);
	for (int i = 0; i < 17; i++) sum += texture(uSource, uv + uStride * float(i - 8)) * KERNEL[i];
	color = sum;
}
#endif

#ifdef SCENE
float nudge(vec2 uv, vec2 by) {
	return texture(uNear, uv + by / viewport).x;
}

void main() {
	vec2 uv = gl_FragCoord.xy * uPixel;
	vec2 px = uv * viewport;
	vec2 cell = origin + px / cellPx;
	float glow = texture(uNear, uv).x;
	float raw = glow + texture(uWide, uv).x * 1.4;
	float lit = raw / (raw * 0.45 + 1.0) * sqrt(gain);
	vec2 toward = vec2(
		nudge(uv, vec2(14.0, 0.0)) - nudge(uv, vec2(-14.0, 0.0)),
		nudge(uv, vec2(0.0, 14.0)) - nudge(uv, vec2(0.0, -14.0))
	);
	vec2 sun = toward / (length(toward) + 0.01);

	vec2 p = px / 170.0 + clock * vec2(0.03, -0.05);
	vec4 n1 = noise(p);
	vec4 n2 = noise(p * 2.3 + n1.xy * 1.4 + vec2(5.2, clock * 0.06));
	vec4 n3 = noise(p * 5.7 + n2.zw * 1.6 + vec2(clock * -0.05, 9.1));
	vec4 n4 = noise(p * 13.0 + n3.xy * 1.3);
	vec2 warp = ((n1.xy - 0.5) * 37.0 + (n2.xy - 0.5) * 27.0 + (n3.zw - 0.5) * 15.0 + (n4.xy - 0.5) * 6.0) * WARP;
	vec2 smokeUv = (px + warp) / viewport;
	vec4 plume = texture(uDye, smokeUv);
	vec2 fall = vec2(
		texture(uDye, smokeUv + vec2(4.0, 0.0) / viewport).x,
		texture(uDye, smokeUv + vec2(0.0, 4.0) / viewport).x
	) - plume.x;
	float steep = length(fall);
	vec4 way = compass(plume.yz / (plume.x + 0.03));
	float youth = plume.w / (plume.x + 0.03);
	float wisps = smoothstep(0.22, 0.82, n3.y * 0.6 + n4.z * 0.4);
	float veil = 1.0 - exp(-plume.x * mix(0.4, 1.55, wisps) * THICK);
	float relief = saturate(steep * 6.0);
	float facing = -dot(fall, sun) / (steep + 0.01);
	float shade = mix(1.0, saturate(facing * 0.5 + 0.5) * 0.9 + 0.3, relief);
	vec3 kindled = mix(wake(way), vec3(1.15, 0.4, 0.03), saturate(youth * glow));
	vec3 smoke = kindled * (
		pow(veil, 2.4) * (lit * GLOW + 0.16) * shade
		+ relief * veil * saturate(facing) * (lit + 0.12) * RIM
	);

	vec2 base = floor(cell);
	vec2 spot = fract(cell);
	float field = 0.0;
	float settled = 0.0;
	float heat = 0.0;
	float age = 0.0;
	float spark = 0.0;
	vec2 slope = vec2(0.0);
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 offset = vec2(i, j) + 0.5;
			vec4 s = stateAt(base + offset, 0.0);
			vec2 d = spot - offset;
			float q = max(0.0, 1.0 - dot(d, d) / REACH);
			float size = s.r * (s.g * 0.14 + 1.0);
			float k = q * q * q * size;
			field += k;
			slope += d * q * q * size * (-6.0 / REACH);
			heat += k * s.g;
			age += k * s.a;
			settled += k * smoothstep(0.55, 0.95, s.r);
			float turn = fract(dot(base + offset, vec2(0.7548777, 0.5698403))) * 6.2831853;
			float lucky = step(0.62, fract(turn * 5.13)) * step(s.g, 0.985);
			float trail = s.g * 0.42;
			for (int arm = 0; arm < 2; arm++) {
				float spin = turn + float(arm) * 2.4;
				vec2 ray = vec2(cos(spin), sin(spin));
				float tip = (1.0 - s.g) * (arm == 0 ? 1.05 : 0.756) + 0.36;
				float along = clamp(dot(d, ray), tip - trail, tip);
				float width = ((along - tip) / (trail + 0.01) + 1.0) * 0.05 + 0.008;
				spark += (1.0 - smoothstep(0.0, width, length(d - ray * along))) * s.g * s.g * lucky;
			}
		}
	}
	heat /= field + 1e-3;
	age /= field + 1e-3;
	float cover = saturate((field - SURFACE) / (length(slope) + 0.05) * cellPx * density + 0.5);
	float dome = saturate((field - SURFACE) / (1.1 - SURFACE));
	vec3 n = normalize(vec3(slope * -0.27 / sqrt(dome + 0.02), 1.0));
	vec3 r = vec3(n.xy * n.z * 2.0, n.z * n.z * 2.0 - 1.0);
	float fresnel = pow(1.0 - n.z, 3.0);

	float sway = sin(clock * 0.23) * 0.16;
	vec3 gaze = r + vec3((uv - 0.5) * vec2(0.55, 0.4), 0.0);
	vec3 eye = normalize(gaze);
	float up = -gaze.y;
	float key = smoothstep(0.84, 0.97, dot(eye, normalize(vec3(sway - 0.4, -0.66, 0.63))));
	float strip = smoothstep(0.9, 0.985, dot(eye, normalize(vec3(0.74, 0.46, 0.49))));
	float sky = smoothstep(-0.5, 0.9, up);
	float horizon = smoothstep(0.02, 0.1, up) * (1.0 - smoothstep(0.14, 0.42, up));
	float bounce = 1.0 - smoothstep(-0.8, -0.3, up);
	vec3 lampRay = vec3(uLamp.xy - px, 110.0);
	float lampFall = uLamp.z * exp(length(lampRay) / -240.0);
	float lampSpec = pow(saturate(dot(r, normalize(lampRay))), 18.0) * lampFall;
	float studio = sky * 0.34 + 0.02 + horizon * 0.62 + bounce * 0.2 + key * 2.6 + strip * 0.9 + lampSpec * 2.4;

	vec4 mirror = texture(uDye, (px + n.xy * 64.0) / viewport);
	float mirrorVeil = 1.0 - exp(-mirror.x * THICK);
	vec3 mirrored = wake(compass(mirror.yz / (mirror.x + 0.03))) * mirrorVeil * mirrorVeil * (lit + 0.2);
	vec3 gold = mix(uRamp[3].rgb * vec3(1.75, 1.6, 1.3), uRamp[2].rgb * vec3(1.5, 1.05, 0.7), age);
	vec3 metal = mix(gold, vec3(1.0, 0.93, 0.8), fresnel)
		* (studio + mirrored * REFLECT + vec3(1.0, 0.42, 0.1) * saturate(dot(n.xy, sun)) * lit * 1.4);
	float hot = heat * heat;
	float young = (1.0 - age) * (1.0 - age);
	vec3 fire = vec3(1.0, 0.38, 0.03) * (hot * FIRE + young * EMBER * 0.2)
		+ vec3(1.0, 0.72, 0.3) * pow(hot, 3.0) * FLASH;
	vec3 beads = metal * (1.0 - hot * 0.5) + fire * (dome * 0.6 + 0.4);

	float close = smoothstep(6.0, 12.0, cellPx);
	float pin = (1.0 - smoothstep(0.5, 1.4, length(spot - 0.5) * cellPx)) * close;
	float contact = smoothstep(0.08, SURFACE, settled);
	float flying = spark * close;
	vec3 pins = uRamp[3].rgb * pin * (lit * 0.5 + lampFall * 0.4 + 0.018);
	vec3 night = mix((uRamp[0].rgb + pins + smoke) * (1.0 - contact * 0.6), beads + smoke * 0.08, cover)
		+ vec3(1.0, 0.5, 0.12) * flying * SPARK;

	float fibre = noise(px / 5.3).w + noise(px / 61.0).z - 1.0;
	vec3 sheet = mix(uRamp[0].rgb, uRamp[1].rgb, pin * 0.7) * (fibre * 0.045 + 1.0);
	float pool = veil * (wisps * 0.9 + 0.35) + relief * veil * 0.5;
	vec3 wash = sheet * exp(-soak(way) * pool * 1.15);
	vec3 lacquer = mix(
		mix(uRamp[3].rgb, uRamp[4].rgb * 0.8, saturate(age + 0.25)),
		vec3(0.78, 0.075, 0.03),
		saturate(hot * 1.1)
	) * (sky * 0.5 + 0.62) + vec3(0.95, 0.93, 0.9) * (key * 0.62 + strip * 0.22 + fresnel * 0.3 + lampSpec * 0.4);
	vec3 day = mix(wash * (1.0 - contact * contact * 0.34), lacquer, cover)
		* (1.0 - vec3(0.05, 0.55, 0.7) * saturate(flying));

	color = vec4(mix(night, day, paper), 1.0);
}
#endif

#if defined(BRIGHT) || defined(NARROW) || defined(WIDEN)
vec3 tap(float x, float y) {
	return texture(uSource, gl_FragCoord.xy * uPixel + uStride * vec2(x, y)).rgb;
}
#endif

#if defined(BRIGHT) || defined(NARROW)
void main() {
	vec3 c = (tap(0.0, 0.0) * 4.0 + tap(1.0, 1.0) + tap(-1.0, 1.0) + tap(1.0, -1.0) + tap(-1.0, -1.0)) / 8.0;
#ifdef BRIGHT
	float peak = max(max(c.r, c.g), c.b);
	c = min(c * saturate((peak - BLOOM_FLOOR) / (BLOOM_FLOOR + 0.2)), 12.0) * (1.0 - paper);
#endif
	color = vec4(c, 1.0);
}
#endif

#ifdef WIDEN
void main() {
	vec3 cross = tap(-1.0, 0.0) + tap(1.0, 0.0) + tap(0.0, -1.0) + tap(0.0, 1.0);
	vec3 corners = tap(-0.5, 0.5) + tap(0.5, 0.5) + tap(0.5, -0.5) + tap(-0.5, -0.5);
	color = vec4((cross + corners * 2.0) / 12.0 * 0.72, 1.0);
}
#endif

#ifdef OUTPUT
float speckle(vec2 at) {
	return fract(fract(dot(at, vec2(0.06711056, 0.00583715))) * 52.9829189);
}

void main() {
	vec2 at = vec2(gl_FragCoord.x, 1.0 / uPixel.y - gl_FragCoord.y);
	vec2 uv = at * uPixel;
	vec3 raw = texture(uScene, uv).rgb;
	vec2 centre = uv - 0.5;
	vec3 c = (raw + texture(uSource, uv).rgb * BLOOM) * (1.0 - dot(centre, centre) * 0.55);
	float peak = max(max(max(c.r, c.g), c.b), 1e-4);
	vec3 burnt = mix(c / peak, vec3(1.0, 0.88, 0.66), smoothstep(2.4, 10.0, peak) * 0.85) * (1.0 - exp(-peak * EXPOSURE));
	vec3 shown = clamp(mix(burnt, raw, paper), 0.0, 1.0);
	vec3 srgb = mix(shown * 12.92, pow(shown, vec3(1.0 / 2.4)) * 1.055 - 0.055, step(0.0031308, shown));
	vec2 grit = floor(at) + floor(fract(clock * 7.13) * 61.0) * 5.588238;
	color = vec4(srgb + (speckle(grit) + speckle(grit + 23.7) - 1.0) * GRAIN / 255.0, 1.0);
}
#endif
