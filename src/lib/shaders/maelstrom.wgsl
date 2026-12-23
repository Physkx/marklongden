fn cardShape() -> vec2f {
	return vec2f(u.size.x / u.size.y, 1.0);
}

fn spin(v: vec2f, a: f32) -> vec2f {
	let c = cos(a);
	let s = sin(a);
	return vec2f(c * v.x - s * v.y, s * v.x + c * v.y);
}

fn cardEdge(q: vec2f) -> f32 {
	let b = abs(q) / (0.5 * cardShape());
	return max(b.x, b.y);
}

fn whirl(uv: vec2f, night: f32, ink: vec3f) -> vec4f {
	let d = (uv - u.pointer) * cardShape();
	let r2 = dot(d, d);
	let stir = min(length(u.velocity), 2.0);
	let breath = sin(u.time * 0.55);

	let twist = u.hover * (0.86 + 0.08 * breath + 0.2 * stir);
	let curl = (twist * log2(1.0 + 0.4 / (r2 + 0.00002))) * (0.5 * log(2.0));
	var sway = 0.24 * sin(u.time * 0.41) - 0.34;

	var q = spin(d, curl);
	var home = u.pointer;

	var scale = u.hover * (0.52 + 0.016 * breath);
	var zoom = 1.0;
	var edge = 0.0;
	var shadow = 0.0;
	var depth = 0.0;

	for (var i = 0; i < 6; i++) {
		let turned = spin(q, sway);
		let e = cardEdge(turned) / max(scale, 0.0001);
		if (e > 1.0) {
			shadow = 1.0 - smoothstep(1.0, 1.26, e);
			q *= 1.0 - 1.0 / (e * e * e * e);
			break;
		}
		zoom *= scale;
		q = turned / scale;
		home = vec2f(0.5);
		edge = (1.0 - e) * 0.5 * zoom * u.size.y;
		depth += 1.0;
		scale = 0.42;
		sway = 0.2 * sin(u.time * 0.41 - depth * 0.7);
	}

	var col = plate(home + q / cardShape());

	let facing = dot(d / sqrt(r2 + 0.00002), vec2f(0.6, 0.8));
	let gloom = shadow * shadow * (0.62 + 0.38 * facing);
	col = vec4f(col.rgb * (1.0 - gloom * mix(0.34, 0.6, night) * u.hover), col.a);

	if (depth > 0.5) {
		let rim = 1.0 - smoothstep(0.6, 1.9, edge);
		let glint = 0.5 - 0.5 * facing;
		col = mix(col, vec4f(ink, 1.0), rim * mix(0.4, 0.95, glint) * u.hover);
		col = mix(col, u.paper, 1.0 - exp(-0.09 * (depth - 1.0)));
	}

	let eye = smoothstep(0.004, 0.02, sqrt(r2));
	return mix(col, mix(u.paper, col, eye), u.hover);
}

fn effect(at: vec2f) -> vec4f {
	let q = 2.0 * at - 1.0;
	let uv = at + u.hover * 0.34 * q * q * q * q * q;
	if (u.hover <= 0.0001) { return plate(uv); }
	let night = 1.0 - smoothstep(0.3, 0.6, dot(u.paper.rgb, vec3f(0.299, 0.587, 0.114)));
	let ink = mix(vec3f(0.52, 0.17, 0.16), vec3f(0.86, 0.71, 0.43), night);
	let px = smoothstep(0.0, 0.3, u.hover) / u.size;
	var sum = whirl(uv + px * vec2f(-0.125, -0.375), night, ink);
	sum += whirl(uv + px * vec2f(0.375, -0.125), night, ink);
	sum += whirl(uv + px * vec2f(0.125, 0.375), night, ink);
	sum += whirl(uv + px * vec2f(-0.375, 0.125), night, ink);
	return sum * 0.25;
}
