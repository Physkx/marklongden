const CARD = vec2f(4.0 / 3.0, 1.0);
const LEAN = vec2f(-0.056, -0.136);

fn relief(p: vec2f) -> f32 {
	let d = p - u.pointer * CARD;
	let r2 = dot(d, d);
	let calm = exp(-r2 * 8.0);
	let stir = min(length(u.velocity), 2.0);

	let bent = p - (d * calm * 0.72 + u.velocity * CARD * 0.05 * exp(-r2 * 2.5));
	let along = dot(bent, vec2f(0.8, 0.6));
	let across = dot(bent, vec2f(-0.6, 0.8));

	let phase = along * 9.2 + 0.95 * sin(across * 3.2 + u.time * 0.33) - u.time * 0.6;
	let roll = 0.5 + 0.5 * sin(phase + 0.5 * sin(phase));
	let billow = sin(across * 5.2 - along * 2.1 + u.time * 0.42);

	let lift = smoothstep(0.0, 1.0, u.hover * 1.75 - sqrt(r2) * 0.45);
	return roll * (0.89 + 0.11 * billow) * (1.0 - 0.78 * calm) * (1.0 + 0.12 * stir) * lift;
}

fn sheetInside(p: vec2f, size: f32) -> f32 {
	let b = 0.5 * CARD * size - abs(p - 0.5 * CARD);
	return min(b.x, b.y);
}

fn rise(low: f32, span: f32, x: f32) -> f32 {
	let t = saturate((x - low) / span);
	return t * t * (3.0 - 2.0 * t);
}

fn effect(at: vec2f) -> vec4f {
	let uv = at + (at - 0.5) * 0.16 * u.hover;
	if (u.hover <= 0.0001) { return plate(uv); }

	let night = 1.0 - smoothstep(0.3, 0.6, dot(u.paper.rgb, vec3f(0.299, 0.587, 0.114)));
	let size = 1.0 - 0.075 * u.hover;
	let pixel = 1.0 / u.size.y;
	let origin = uv * CARD + LEAN * 0.45 * u.hover;

	let top = 1.26;
	let stride = top / 14.0;
	var above = top;
	var below = 0.0;
	for (var i = 1; i <= 14; i++) {
		let z = top - stride * f32(i);
		if (relief(origin - LEAN * z) >= z) {
			below = z;
			break;
		}
		above = z;
	}
	for (var i = 0; i < 5; i++) {
		let z = 0.5 * (above + below);
		if (relief(origin - LEAN * z) >= z) { below = z; } else { above = z; }
	}

	let height = 0.5 * (above + below);
	let p = origin - LEAN * height;
	let here = relief(p);
	let slope = vec2f(
		relief(vec2f(p.x + 0.004, p.y)) - here,
		relief(vec2f(p.x, p.y + 0.004)) - here
	) / 0.004;

	let shrink = max(1.0 + dot(slope, LEAN), 0.28);
	let soften = smoothstep(0.0, 0.3, u.hover);
	let stepX = (vec2f(pixel, 0.0) - LEAN * (slope.x * pixel) / shrink) * soften;
	let stepY = (vec2f(0.0, pixel) - LEAN * slope.y * pixel / shrink) * soften;

	let centre = 0.5 * CARD;
	let base = (p - centre) / size + centre;
	var art = plate((base - (0.125 * stepX + 0.375 * stepY)) / CARD);
	art += plate((base + 0.375 * stepX - 0.125 * stepY) / CARD);
	art += plate((base + 0.125 * stepX + 0.375 * stepY) / CARD);
	art += plate((base - 0.375 * stepX + 0.125 * stepY) / CARD);
	art *= 0.25;

	let normal = normalize(vec3f(-slope * 0.17, 1.0));
	let lamp = normalize(vec3f(-0.55, -0.62, 0.8));
	let light = max(dot(normal, lamp), 0.0) / lamp.z;
	let gloss = pow(max(dot(normal, normalize(lamp + vec3f(0.0, 0.0, 1.0))), 0.0), 34.0);
	let hollow = 0.8 + 0.2 * smoothstep(0.0, 0.7, here);

	let sheen = 0.13 * gloss + 0.07 * max(light - 0.9, 0.0);
	let onNight = art.rgb * (0.34 + 0.68 * light) * hollow + vec3f(0.92, 0.74, 0.44) * sheen;
	var onDay = art.rgb * mix(vec3f(0.72, 0.62, 0.59), vec3f(1.0), smoothstep(0.05, 1.08, light));
	onDay = onDay * mix(1.0, hollow, 0.45) + vec3f(0.05, 0.045, 0.035) * gloss;
	var cloth = mix(onDay, onNight, night);

	let inside = sheetInside(p, size);
	let hem = 1.0 - rise(0.8 * pixel, 1.8 * pixel, inside);
	let hemInk = mix(vec3f(0.6, 0.27, 0.25), vec3f(0.72, 0.58, 0.35), night);
	cloth = mix(cloth, hemInk * (0.45 + 0.55 * min(light, 1.3)), hem * 0.6);

	let fall = p - vec2f(0.009, 0.015);
	let shade = smoothstep(-0.045, 0.018, sheetInside(fall, size));
	let shadow = vec4f(0.0, 0.0, 0.0, 0.3 * shade);

	let cover = rise(-0.75 * pixel, 1.5 * pixel, inside);
	let scene = mix(shadow, vec4f(cloth, 1.0), cover);
	return mix(art, scene, smoothstep(0.0, 0.45, u.hover));
}
