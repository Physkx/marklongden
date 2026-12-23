#define CARD vec2(uSize.x / uSize.y, 1.0)

vec2 spin(vec2 v, float a) {
	float c = cos(a);
	float s = sin(a);
	return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

float cardEdge(vec2 q) {
	vec2 b = abs(q) / (0.5 * CARD);
	return max(b.x, b.y);
}

vec4 whirl(vec2 uv, float night, vec3 ink) {
	vec2 d = (uv - uPointer) * CARD;
	float r2 = dot(d, d);
	float stir = min(length(uVelocity), 2.0);
	float breath = sin(uTime * 0.55);

	float twist = uHover * (0.86 + 0.08 * breath + 0.2 * stir);
	float curl = twist * 0.5 * log(1.0 + 0.4 / (r2 + 0.00002));
	float sway = 0.24 * sin(uTime * 0.41) - 0.34;

	vec2 q = spin(d, curl);
	vec2 home = uPointer;

	float scale = uHover * (0.52 + 0.016 * breath);
	float zoom = 1.0;
	float edge = 0.0;
	float shadow = 0.0;
	float depth = 0.0;

	for (int i = 0; i < 6; i++) {
		vec2 turned = spin(q, sway);
		float e = cardEdge(turned) / max(scale, 0.0001);
		if (e > 1.0) {
			shadow = 1.0 - smoothstep(1.0, 1.26, e);
			q *= 1.0 - 1.0 / (e * e * e * e);
			break;
		}
		zoom *= scale;
		q = turned / scale;
		home = vec2(0.5);
		edge = (1.0 - e) * 0.5 * zoom * uSize.y;
		depth += 1.0;
		scale = 0.42;
		sway = 0.2 * sin(uTime * 0.41 - depth * 0.7);
	}

	vec4 col = plate(home + q / CARD);

	float facing = dot(d / sqrt(r2 + 0.00002), vec2(0.6, 0.8));
	float gloom = shadow * shadow * (0.62 + 0.38 * facing);
	col.rgb *= 1.0 - gloom * mix(0.34, 0.6, night) * uHover;

	if (depth > 0.5) {
		float rim = 1.0 - smoothstep(0.6, 1.9, edge);
		float glint = 0.5 - 0.5 * facing;
		col = mix(col, vec4(ink, 1.0), rim * mix(0.4, 0.95, glint) * uHover);
		col = mix(col, uPaper, 1.0 - exp(-0.09 * (depth - 1.0)));
	}

	float eye = smoothstep(0.004, 0.02, sqrt(r2));
	return mix(col, mix(uPaper, col, eye), uHover);
}

vec4 effect(vec2 uv) {
	vec2 q = 2.0 * uv - 1.0;
	uv += uHover * 0.34 * q * q * q * q * q;
	if (uHover <= 0.0001) return plate(uv);
	float night = 1.0 - smoothstep(0.3, 0.6, dot(uPaper.rgb, vec3(0.299, 0.587, 0.114)));
	vec3 ink = mix(vec3(0.52, 0.17, 0.16), vec3(0.86, 0.71, 0.43), night);
	vec2 px = smoothstep(0.0, 0.3, uHover) / uSize;
	vec4 sum = whirl(uv + px * vec2(-0.125, -0.375), night, ink);
	sum += whirl(uv + px * vec2(0.375, -0.125), night, ink);
	sum += whirl(uv + px * vec2(0.125, 0.375), night, ink);
	sum += whirl(uv + px * vec2(-0.375, 0.125), night, ink);
	return sum * 0.25;
}
