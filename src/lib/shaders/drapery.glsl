const vec2 CARD = vec2(4.0 / 3.0, 1.0);
const vec2 LEAN = vec2(-0.056, -0.136);

float relief(vec2 p) {
	vec2 d = p - uPointer * CARD;
	float r2 = dot(d, d);
	float calm = exp(-r2 * 8.0);
	float stir = min(length(uVelocity), 2.0);

	vec2 bent = p - d * calm * 0.72 - uVelocity * CARD * 0.05 * exp(-r2 * 2.5);
	float along = dot(bent, vec2(0.8, 0.6));
	float across = dot(bent, vec2(-0.6, 0.8));

	float phase = along * 9.2 + 0.95 * sin(across * 3.2 + uTime * 0.33) - uTime * 0.6;
	float roll = 0.5 + 0.5 * sin(phase + 0.5 * sin(phase));
	float billow = 0.5 + 0.5 * sin(across * 5.2 - along * 2.1 + uTime * 0.42);

	float lift = smoothstep(0.0, 1.0, uHover * 1.75 - sqrt(r2) * 0.45);
	return roll * (0.78 + 0.22 * billow) * (1.0 - 0.78 * calm) * (1.0 + 0.12 * stir) * lift;
}

float sheetInside(vec2 p, float size) {
	vec2 b = 0.5 * CARD * size - abs(p - 0.5 * CARD);
	return min(b.x, b.y);
}

vec4 effect(vec2 uv) {
	uv += (uv - 0.5) * 0.16 * uHover;
	if (uHover <= 0.0001) return plate(uv);

	float night = 1.0 - smoothstep(0.3, 0.6, dot(uPaper.rgb, vec3(0.299, 0.587, 0.114)));
	float size = 1.0 - 0.075 * uHover;
	float pixel = 1.0 / uSize.y;
	vec2 origin = uv * CARD + LEAN * 0.45 * uHover;

	float top = 1.26;
	float stride = top / 14.0;
	float above = top;
	float below = 0.0;
	for (int i = 1; i <= 14; i++) {
		float z = top - stride * float(i);
		if (relief(origin - LEAN * z) >= z) {
			below = z;
			break;
		}
		above = z;
	}
	for (int i = 0; i < 5; i++) {
		float z = 0.5 * (above + below);
		if (relief(origin - LEAN * z) >= z) below = z;
		else above = z;
	}

	float height = 0.5 * (above + below);
	vec2 p = origin - LEAN * height;
	float here = relief(p);
	vec2 slope = vec2(
		relief(p + vec2(0.004, 0.0)) - here,
		relief(p + vec2(0.0, 0.004)) - here
	) / 0.004;

	float shrink = max(1.0 + dot(slope, LEAN), 0.28);
	vec2 stepX = vec2(pixel, 0.0) - LEAN * slope.x * pixel / shrink;
	vec2 stepY = vec2(0.0, pixel) - LEAN * slope.y * pixel / shrink;
	float soften = smoothstep(0.0, 0.3, uHover);
	stepX *= soften;
	stepY *= soften;

	vec2 centre = 0.5 * CARD;
	vec2 base = (p - centre) / size + centre;
	vec4 art = plate((base - 0.125 * stepX - 0.375 * stepY) / CARD);
	art += plate((base + 0.375 * stepX - 0.125 * stepY) / CARD);
	art += plate((base + 0.125 * stepX + 0.375 * stepY) / CARD);
	art += plate((base - 0.375 * stepX + 0.125 * stepY) / CARD);
	art *= 0.25;

	vec3 normal = normalize(vec3(-slope * 0.17, 1.0));
	vec3 lamp = normalize(vec3(-0.55, -0.62, 0.8));
	float light = max(dot(normal, lamp), 0.0) / lamp.z;
	float gloss = pow(max(dot(normal, normalize(lamp + vec3(0.0, 0.0, 1.0))), 0.0), 34.0);
	float hollow = 0.8 + 0.2 * smoothstep(0.0, 0.7, here);

	float sheen = 0.13 * gloss + 0.07 * max(light - 0.9, 0.0);
	vec3 onNight = art.rgb * (0.34 + 0.68 * light) * hollow;
	onNight += vec3(0.92, 0.74, 0.44) * sheen;
	vec3 onDay = art.rgb * mix(vec3(0.72, 0.62, 0.59), vec3(1.0), smoothstep(0.05, 1.08, light));
	onDay = onDay * mix(1.0, hollow, 0.45) + vec3(0.05, 0.045, 0.035) * gloss;
	vec3 cloth = mix(onDay, onNight, night);

	float inside = sheetInside(p, size);
	float hem = 1.0 - smoothstep(0.8 * pixel, 2.6 * pixel, inside);
	vec3 hemInk = mix(vec3(0.6, 0.27, 0.25), vec3(0.72, 0.58, 0.35), night);
	cloth = mix(cloth, hemInk * (0.45 + 0.55 * min(light, 1.3)), hem * 0.6);

	vec2 fall = p - vec2(0.009, 0.015);
	float shade = smoothstep(-0.045, 0.018, sheetInside(fall, size));
	vec4 shadow = vec4(0.0, 0.0, 0.0, 0.3 * shade);

	float cover = smoothstep(-0.75 * pixel, 0.75 * pixel, inside);
	vec4 scene = mix(shadow, vec4(cloth, 1.0), cover);
	return mix(art, scene, smoothstep(0.0, 0.45, uHover));
}
