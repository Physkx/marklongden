struct Frame {
	origin: vec2f,
	cellPx: f32,
	paper: f32,
	wasOrigin: vec2f,
	wasCellPx: f32,
	fresh: f32,
	viewport: vec2f,
	board: vec2f,
	dt: f32,
	clock: f32,
	gain: f32,
	stroking: f32,
	simLod: f32,
	dyeLod: f32,
	lightLod: f32,
	simPx: f32,
	strokeStart: vec2f,
	strokeEnd: vec2f,
	push: vec2f,
	density: f32,
	elapsed: f32,
	lamp: vec2f,
	lampOn: f32,
	plant: vec4f,
	ramp: array<vec4f, 5>,
}

struct Grid {
	pixel: vec2f,
	stride: vec2f,
}

@group(0) @binding(0) var<uniform> frame: Frame;
@group(0) @binding(1) var clamped: sampler;
@group(0) @binding(2) var tiled: sampler;
@group(0) @binding(3) var noiseMap: texture_2d<f32>;
@group(1) @binding(0) var<uniform> grid: Grid;
@group(1) @binding(1) var cellsMap: texture_2d<u32>;
@group(1) @binding(2) var stateMap: texture_2d<f32>;
@group(1) @binding(3) var velocityMap: texture_2d<f32>;
@group(1) @binding(4) var pressureMap: texture_2d<f32>;
@group(1) @binding(5) var dyeMap: texture_2d<f32>;
@group(1) @binding(6) var nearMap: texture_2d<f32>;
@group(1) @binding(7) var wideMap: texture_2d<f32>;
@group(1) @binding(8) var sceneMap: texture_2d<f32>;
@group(1) @binding(9) var sourceMap: texture_2d<f32>;

fn settle(tau: f32) -> f32 {
	return exp(-frame.dt / tau);
}

fn stateAt(at: vec2f, lod: f32) -> vec4f {
	return textureSampleLevel(stateMap, tiled, at / frame.board, lod);
}

fn velocityAt(uv: vec2f) -> vec4f {
	return textureSampleLevel(velocityMap, clamped, uv, 0.0);
}

fn pressureAt(uv: vec2f) -> vec2f {
	return textureSampleLevel(pressureMap, clamped, uv, 0.0).xy;
}

fn dyeAt(uv: vec2f) -> vec4f {
	return textureSampleLevel(dyeMap, clamped, uv, 0.0);
}

fn nearAt(uv: vec2f) -> f32 {
	return textureSampleLevel(nearMap, clamped, uv, 0.0).x;
}

fn sourceAt(uv: vec2f) -> vec4f {
	return textureSampleLevel(sourceMap, clamped, uv, 0.0);
}

fn noise(at: vec2f) -> vec4f {
	return textureSample(noiseMap, tiled, at / NOISE_LATTICE);
}

fn inside(at: vec2f) -> f32 {
	let low = step(vec2f(0.0), at);
	let high = step(at, frame.viewport);
	return low.x * low.y * high.x * high.y;
}

fn brush(px: vec2f, radius: f32) -> f32 {
	let run = frame.strokeEnd - frame.strokeStart;
	let along = saturate(dot(px - frame.strokeStart, run) / (dot(run, run) + 1e-3));
	let gap = length(px - (frame.strokeStart + run * along)) / radius;
	return exp(-gap * gap) * frame.stroking;
}

fn compass(heading: vec2f) -> vec4f {
	let way = max(vec4f(heading.x, -heading.x, heading.y, -heading.y), vec4f(0.0));
	return way * way;
}

fn wake(way: vec4f) -> vec3f {
	return vec3f(0.6, 0.0, 0.055)
		+ vec3f(0.55, 0.0, 0.62) * way.x
		+ vec3f(0.6, 0.27, 0.0) * way.y
		+ vec3f(0.1, 0.0, 0.34) * way.z
		+ vec3f(0.6, 0.46, 0.04) * way.w;
}

fn soak(way: vec4f) -> vec3f {
	return vec3f(0.75, 2.2, 1.9)
		+ vec3f(0.2, 1.2, -0.5) * way.x
		+ vec3f(-0.45, -0.4, 1.4) * way.y
		+ vec3f(1.0, 1.0, 0.4) * way.z
		+ vec3f(-0.5, -1.2, 1.3) * way.w;
}

@fragment fn halve(@builtin(position) position: vec4f) -> @location(0) vec4f {
	return sourceAt(position.xy * grid.pixel);
}

@fragment fn state(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = position.xy * grid.pixel;
	let code = f32(textureLoad(cellsMap, vec2u(position.xy), 0).r);
	let alive = step(BORN - 0.5, code);
	let born = alive * step(code, BORN + 0.5) * frame.fresh;
	let died = step(DIED - 0.5, code) * (1.0 - alive) * frame.fresh;
	let elder = saturate((code - BORN) / ELDER);
	let planted = step(distance(position.xy, frame.plant.xy), frame.plant.z);
	let old = textureSampleLevel(stateMap, tiled, uv, 0.0);
	return vec4f(
		mix(alive, old.r, settle(mix(FALL, RISE, alive))),
		max(old.g * settle(HEAT), born),
		max(old.b * settle(HEAT), (born + died) * planted),
		mix(old.a, mix(elder, old.a, settle(0.5)), alive)
	);
}

fn drive(cell: vec2f, offset: vec2f) -> f32 {
	return stateAt(cell + offset * max(0.8, frame.simPx / frame.cellPx), frame.simLod).b;
}

@fragment fn velocity(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = position.xy * grid.pixel;
	let px = uv * frame.viewport;
	let cell = frame.origin + px / frame.cellPx;
	let before = (cell - frame.wasOrigin) * frame.wasCellPx;
	let beforeUv = before / frame.viewport;
	let past = before - velocityAt(beforeUv).xy * frame.dt;
	var flow = velocityAt(past / frame.viewport).xy * inside(past) * exp(-frame.dt * DRAG);

	let east = velocityAt(beforeUv + vec2f(grid.pixel.x, 0.0)).z;
	let west = velocityAt(beforeUv - vec2f(grid.pixel.x, 0.0)).z;
	let south = velocityAt(beforeUv + vec2f(0.0, grid.pixel.y)).z;
	let north = velocityAt(beforeUv - vec2f(0.0, grid.pixel.y)).z;
	let slope = vec2f(abs(east) - abs(west), abs(south) - abs(north));
	let lean = slope / (length(slope) + 0.02);
	flow += vec2f(lean.y, -lean.x) * velocityAt(beforeUv).z * (frame.simPx * frame.dt) * CONFINE;

	let shove = vec2f(
		drive(cell, vec2f(1.0, 0.0)) - drive(cell, vec2f(-1.0, 0.0)),
		drive(cell, vec2f(0.0, 1.0)) - drive(cell, vec2f(0.0, -1.0))
	);
	flow += shove * (stateAt(cell, frame.simLod).b * frame.gain * frame.gain * (PUSH * frame.dt));

	let eddy = px / 260.0 + vec2f(0.0, frame.clock * 0.05);
	flow += vec2f(
		noise(eddy + vec2f(0.0, 0.1)).x - noise(eddy - vec2f(0.0, 0.1)).x,
		noise(eddy - vec2f(0.1, 0.0)).x - noise(eddy + vec2f(0.1, 0.0)).x
	) * (CURL * frame.dt);

	return vec4f(mix(flow, frame.push, brush(px, BRUSH) * 0.55), 0.0, 1.0);
}

@fragment fn divergence(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = position.xy * grid.pixel;
	let dx = vec2f(grid.pixel.x, 0.0);
	let dy = vec2f(0.0, grid.pixel.y);
	let spread = (velocityAt(uv + dx).x + velocityAt(uv + dy).y)
		- (velocityAt(uv - dx).x + velocityAt(uv - dy).y);
	let swell = stateAt(frame.origin + uv * frame.viewport / frame.cellPx, frame.simLod).b * frame.gain * frame.simPx * SWELL;
	return vec4f(pressureAt(uv).x * 0.8, spread * 0.5 - swell, 0.0, 1.0);
}

fn relaxTap(uv: vec2f, x: f32, y: f32) -> vec2f {
	return pressureAt(uv + grid.pixel * vec2f(x, y));
}

@fragment fn relax(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = position.xy * grid.pixel;
	let here = relaxTap(uv, 0.0, 0.0);
	let axis = relaxTap(uv, 1.0, 0.0).y + relaxTap(uv, -1.0, 0.0).y
		+ relaxTap(uv, 0.0, 1.0).y + relaxTap(uv, 0.0, -1.0).y;
	let diagonal = relaxTap(uv, 1.0, 1.0).x + relaxTap(uv, 1.0, -1.0).x
		+ relaxTap(uv, -1.0, 1.0).x + relaxTap(uv, -1.0, -1.0).x;
	let far = relaxTap(uv, 2.0, 0.0).x + relaxTap(uv, -2.0, 0.0).x
		+ relaxTap(uv, 0.0, 2.0).x + relaxTap(uv, 0.0, -2.0).x;
	let p = (here.x * 4.0 + diagonal * 2.0 + far - axis) / 16.0 - here.y / 4.0;
	let rim = step(vec2f(1.0), min(uv, 1.0 - uv) / grid.pixel);
	return vec4f(p * rim.x * rim.y, here.y, 0.0, 1.0);
}

@fragment fn project(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = position.xy * grid.pixel;
	let dx = vec2f(grid.pixel.x, 0.0);
	let dy = vec2f(0.0, grid.pixel.y);
	let climb = vec2f(
		pressureAt(uv + dx).x - pressureAt(uv - dx).x,
		pressureAt(uv + dy).x - pressureAt(uv - dy).x
	);
	let spin = velocityAt(uv + dx).y - (velocityAt(uv - dx).y + velocityAt(uv + dy).x)
		+ velocityAt(uv - dy).x;
	let flow = clamp(velocityAt(uv).xy - climb * 0.5, vec2f(-1600.0), vec2f(1600.0));
	return vec4f(flow, spin * 0.5 / frame.simPx, 1.0);
}

@fragment fn dye(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = position.xy * grid.pixel;
	let px = uv * frame.viewport;
	let cell = frame.origin + px / frame.cellPx;
	let flow = velocityAt(uv).xy;
	let past = (cell - frame.wasOrigin) * frame.wasCellPx - flow * frame.dt;
	let ring = 0.25 * (
		dyeAt((past + vec2f(4.0, 0.0)) / frame.viewport)
		+ dyeAt((past - vec2f(4.0, 0.0)) / frame.viewport)
		+ dyeAt((past + vec2f(0.0, 4.0)) / frame.viewport)
		+ dyeAt((past - vec2f(0.0, 4.0)) / frame.viewport)
	);
	var kept = mix(ring, dyeAt(past / frame.viewport), exp(-frame.dt * DIFFUSE)) * inside(past);
	let life = kept.w / max(kept.x, 1e-4);
	let left = max(life - frame.elapsed / SMOKE_LIFE, 0.0);
	kept = vec4f(kept.xyz, kept.x * left) * pow(left / max(life, 1e-4), 1.5);

	let strand = noise(cell * 0.9 + frame.clock * 0.7).y * 1.6 + 0.2;
	let amount = stateAt(cell, frame.dyeLod).b * PLANT_IN * frame.gain * strand * frame.dt;
	let speed = length(flow);
	let heading = flow / (speed + 1.0) * smoothstep(4.0, 70.0, speed);
	kept += vec4f(1.0, heading, 1.0) * amount;
	kept += vec4f(1.0, frame.push / (length(frame.push) + 1.0), 1.0) * (brush(px, BRUSH * 0.74) * frame.dt) * BRUSH_IN;
	return kept / max(1.0, kept.x / 3.0);
}

@fragment fn light(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let s = stateAt(frame.origin + position.xy * grid.pixel * frame.viewport / frame.cellPx, frame.lightLod);
	return vec4f((s.g * s.g * 1.6 + s.r * 0.05) * frame.gain, 0.0, 0.0, 1.0);
}

@fragment fn blur(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let uv = position.xy * grid.pixel;
	var sum = vec4f(0.0);
	for (var i = 0; i < 17; i++) {
		sum += sourceAt(uv + grid.stride * f32(i - 8)) * KERNEL[i];
	}
	return sum;
}

@fragment fn scene(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let clock = frame.clock;
	let uv = position.xy * grid.pixel;
	let px = uv * frame.viewport;
	let cell = frame.origin + px / frame.cellPx;
	let glow = nearAt(uv);
	let raw = glow + textureSampleLevel(wideMap, clamped, uv, 0.0).x * 1.4;
	let lit = raw / (raw * 0.45 + 1.0) * sqrt(frame.gain);
	let toward = vec2f(
		nearAt(uv + vec2f(14.0, 0.0) / frame.viewport) - nearAt(uv + vec2f(-14.0, 0.0) / frame.viewport),
		nearAt(uv + vec2f(0.0, 14.0) / frame.viewport) - nearAt(uv + vec2f(0.0, -14.0) / frame.viewport)
	);
	let sun = toward / (length(toward) + 0.01);

	let p = px / 170.0 + clock * vec2f(0.03, -0.05);
	let n1 = noise(p);
	let n2 = noise(p * 2.3 + n1.xy * 1.4 + vec2f(5.2, clock * 0.06));
	let n3 = noise(p * 5.7 + n2.zw * 1.6 + vec2f(clock * -0.05, 9.1));
	let n4 = noise(p * 13.0 + n3.xy * 1.3);
	let warp = ((n1.xy - 0.5) * 37.0 + (n2.xy - 0.5) * 27.0 + (n3.zw - 0.5) * 15.0 + (n4.xy - 0.5) * 6.0) * WARP;
	let smokeUv = (px + warp) / frame.viewport;
	let plume = dyeAt(smokeUv);
	let fall = vec2f(
		dyeAt(smokeUv + vec2f(4.0, 0.0) / frame.viewport).x,
		dyeAt(smokeUv + vec2f(0.0, 4.0) / frame.viewport).x
	) - plume.x;
	let steep = length(fall);
	let way = compass(plume.yz / (plume.x + 0.03));
	let youth = plume.w / (plume.x + 0.03);
	let wisps = smoothstep(0.22, 0.82, n3.y * 0.6 + n4.z * 0.4);
	let veil = 1.0 - exp(-plume.x * mix(0.4, 1.55, wisps) * THICK);
	let relief = saturate(steep * 6.0);
	let facing = -dot(fall, sun) / (steep + 0.01);
	let shade = mix(1.0, saturate(facing * 0.5 + 0.5) * 0.9 + 0.3, relief);
	let kindled = mix(wake(way), vec3f(1.15, 0.4, 0.03), saturate(youth * glow));
	let smoke = kindled * (
		pow(veil, 2.4) * (lit * GLOW + 0.16) * shade
		+ relief * veil * saturate(facing) * (lit + 0.12) * RIM
	);

	let base = floor(cell);
	let spot = fract(cell);
	var field = 0.0;
	var settled = 0.0;
	var heat = 0.0;
	var age = 0.0;
	var spark = 0.0;
	var slope = vec2f(0.0);
	for (var j = -1; j <= 1; j++) {
		for (var i = -1; i <= 1; i++) {
			let offset = vec2f(f32(i), f32(j)) + 0.5;
			let s = stateAt(base + offset, 0.0);
			let d = spot - offset;
			let q = max(0.0, 1.0 - dot(d, d) / REACH);
			let size = s.r * (s.g * 0.14 + 1.0);
			let k = q * q * q * size;
			field += k;
			slope += d * q * q * size * (-6.0 / REACH);
			heat += k * s.g;
			age += k * s.a;
			settled += k * smoothstep(0.55, 0.95, s.r);
			let turn = fract(dot(base + offset, vec2f(0.7548777, 0.5698403))) * 6.2831853;
			let lucky = step(0.62, fract(turn * 5.13)) * step(s.g, 0.985);
			let trail = s.g * 0.42;
			for (var arm = 0; arm < 2; arm++) {
				let spin = turn + f32(arm) * 2.4;
				let ray = vec2f(cos(spin), sin(spin));
				let tip = (1.0 - s.g) * select(0.756, 1.05, arm == 0) + 0.36;
				let along = clamp(dot(d, ray), tip - trail, tip);
				let width = ((along - tip) / (trail + 0.01) + 1.0) * 0.05 + 0.008;
				spark += (1.0 - smoothstep(0.0, width, length(d - ray * along))) * s.g * s.g * lucky;
			}
		}
	}
	heat /= field + 1e-3;
	age /= field + 1e-3;
	let cover = saturate((field - SURFACE) / (length(slope) + 0.05) * frame.cellPx * frame.density + 0.5);
	let dome = saturate((field - SURFACE) / (1.1 - SURFACE));
	let n = normalize(vec3f(slope * -0.27 / sqrt(dome + 0.02), 1.0));
	let r = vec3f(n.xy * n.z * 2.0, n.z * n.z * 2.0 - 1.0);
	let fresnel = pow(1.0 - n.z, 3.0);

	let sway = sin(clock * 0.23) * 0.16;
	let gaze = r + vec3f((uv - 0.5) * vec2f(0.55, 0.4), 0.0);
	let eye = normalize(gaze);
	let up = -gaze.y;
	let key = smoothstep(0.84, 0.97, dot(eye, normalize(vec3f(sway - 0.4, -0.66, 0.63))));
	let strip = smoothstep(0.9, 0.985, dot(eye, normalize(vec3f(0.74, 0.46, 0.49))));
	let sky = smoothstep(-0.5, 0.9, up);
	let horizon = smoothstep(0.02, 0.1, up) * (1.0 - smoothstep(0.14, 0.42, up));
	let bounce = 1.0 - smoothstep(-0.8, -0.3, up);
	let lampRay = vec3f(frame.lamp - px, 110.0);
	let lampFall = frame.lampOn * exp(length(lampRay) / -240.0);
	let lampSpec = pow(saturate(dot(r, normalize(lampRay))), 18.0) * lampFall;
	let studio = sky * 0.34 + 0.02 + horizon * 0.62 + bounce * 0.2 + key * 2.6 + strip * 0.9 + lampSpec * 2.4;

	let mirror = dyeAt((px + n.xy * 64.0) / frame.viewport);
	let mirrorVeil = 1.0 - exp(-mirror.x * THICK);
	let mirrored = wake(compass(mirror.yz / (mirror.x + 0.03))) * mirrorVeil * mirrorVeil * (lit + 0.2);
	let gold = mix(frame.ramp[3].rgb * vec3f(1.75, 1.6, 1.3), frame.ramp[2].rgb * vec3f(1.5, 1.05, 0.7), age);
	let metal = mix(gold, vec3f(1.0, 0.93, 0.8), fresnel)
		* (studio + mirrored * REFLECT + vec3f(1.0, 0.42, 0.1) * saturate(dot(n.xy, sun)) * lit * 1.4);
	let hot = heat * heat;
	let young = (1.0 - age) * (1.0 - age);
	let fire = vec3f(1.0, 0.38, 0.03) * (hot * FIRE + young * EMBER * 0.2)
		+ vec3f(1.0, 0.72, 0.3) * pow(hot, 3.0) * FLASH;
	let beads = metal * (1.0 - hot * 0.5) + fire * (dome * 0.6 + 0.4);

	let close = smoothstep(6.0, 12.0, frame.cellPx);
	let pin = (1.0 - smoothstep(0.5, 1.4, length(spot - 0.5) * frame.cellPx)) * close;
	let contact = smoothstep(0.08, SURFACE, settled);
	let flying = spark * close;
	let pins = frame.ramp[3].rgb * pin * (lit * 0.5 + lampFall * 0.4 + 0.018);
	let night = mix((frame.ramp[0].rgb + pins + smoke) * (1.0 - contact * 0.6), beads + smoke * 0.08, cover)
		+ vec3f(1.0, 0.5, 0.12) * flying * SPARK;

	let fibre = noise(px / 5.3).w + noise(px / 61.0).z - 1.0;
	let sheet = mix(frame.ramp[0].rgb, frame.ramp[1].rgb, pin * 0.7) * (fibre * 0.045 + 1.0);
	let pool = veil * (wisps * 0.9 + 0.35) + relief * veil * 0.5;
	let wash = sheet * exp(-soak(way) * pool * 1.15);
	let lacquer = mix(
		mix(frame.ramp[3].rgb, frame.ramp[4].rgb * 0.8, saturate(age + 0.25)),
		vec3f(0.78, 0.075, 0.03),
		saturate(hot * 1.1)
	) * (sky * 0.5 + 0.62) + vec3f(0.95, 0.93, 0.9) * (key * 0.62 + strip * 0.22 + fresnel * 0.3 + lampSpec * 0.4);
	let day = mix(wash * (1.0 - contact * contact * 0.34), lacquer, cover)
		* (1.0 - vec3f(0.05, 0.55, 0.7) * saturate(flying));

	return vec4f(mix(night, day, frame.paper), 1.0);
}

fn tap(position: vec4f, x: f32, y: f32) -> vec3f {
	return sourceAt(position.xy * grid.pixel + grid.stride * vec2f(x, y)).rgb;
}

fn shrink(position: vec4f) -> vec3f {
	return (tap(position, 0.0, 0.0) * 4.0 + tap(position, 1.0, 1.0) + tap(position, -1.0, 1.0)
		+ tap(position, 1.0, -1.0) + tap(position, -1.0, -1.0)) / 8.0;
}

@fragment fn bright(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let c = shrink(position);
	let peak = max(max(c.r, c.g), c.b);
	let kept = min(c * saturate((peak - BLOOM_FLOOR) / (BLOOM_FLOOR + 0.2)), vec3f(12.0));
	return vec4f(kept * (1.0 - frame.paper), 1.0);
}

@fragment fn narrow(@builtin(position) position: vec4f) -> @location(0) vec4f {
	return vec4f(shrink(position), 1.0);
}

@fragment fn widen(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let edges = tap(position, -1.0, 0.0) + tap(position, 1.0, 0.0) + tap(position, 0.0, -1.0) + tap(position, 0.0, 1.0);
	let corners = tap(position, -0.5, 0.5) + tap(position, 0.5, 0.5) + tap(position, 0.5, -0.5) + tap(position, -0.5, -0.5);
	return vec4f((edges + corners * 2.0) / 12.0 * 0.72, 1.0);
}

fn speckle(at: vec2f) -> f32 {
	return fract(fract(dot(at, vec2f(0.06711056, 0.00583715))) * 52.9829189);
}

@fragment fn output(@builtin(position) position: vec4f) -> @location(0) vec4f {
	let at = position.xy;
	let uv = at * grid.pixel;
	let raw = textureSampleLevel(sceneMap, clamped, uv, 0.0).rgb;
	let centre = uv - 0.5;
	let c = (raw + sourceAt(uv).rgb * BLOOM) * (1.0 - dot(centre, centre) * 0.55);
	let peak = max(max(max(c.r, c.g), c.b), 1e-4);
	let burnt = mix(c / peak, vec3f(1.0, 0.88, 0.66), smoothstep(2.4, 10.0, peak) * 0.85) * (1.0 - exp(-peak * EXPOSURE));
	let shown = clamp(mix(burnt, raw, frame.paper), vec3f(0.0), vec3f(1.0));
	let srgb = mix(shown * 12.92, pow(shown, vec3f(1.0 / 2.4)) * 1.055 - 0.055, step(vec3f(0.0031308), shown));
	let grit = floor(at) + floor(fract(frame.clock * 7.13) * 61.0) * 5.588238;
	return vec4f(srgb + (speckle(grit) + speckle(grit + 23.7) - 1.0) * GRAIN / 255.0, 1.0);
}
