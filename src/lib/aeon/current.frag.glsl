#version 300 es
precision highp float;
in vec3 normal;
in vec3 world;
in vec2 weave;
in float strand;
uniform float time;
out vec4 color;

float square(float x) { return x*x; }

void main() {
    float p = weave.x * 11. + weave.y * 15. - time * 6.6 + 1.7 * sin(weave.y * 7. - time * 2.9);
    float veins = sin(p + 1.5 * sin(p * 0.36)) + 0.46 * sin(2. * p + weave.y * 11. - time * 3.);
    vec3 n = normalize(normal + vec3(0.04, 0.06, 0.02) * veins);
    vec3 r = reflect(vec3(0., 0., -1.), n);
    float fresnel = pow(1. - clamp(n.z, 0., 1.), 3.);
    float f = r.y + 0.3 * r.x + 0.24 * sin(world.x * 5. + world.y * 4. + time * 0.42);
    float g = r.x - 0.36 * r.z + world.y;
    float key = 0.68 * exp(-square(5.2 * (f - 0.67))) + 0.95 * exp(-square(24. * (f - 0.41)));
    float edge = 0.88 * exp(-square(13. * (f + 0.88))) + 0.55 * exp(-square(36. * (f + 0.68)));
    float streak = exp(-square(13. * (g + 0.62))) * (0.34 + 0.66 * r.z * r.z);
    float spot = pow(max(0., dot(r, normalize(vec3(-0.6, 0.74, 0.62)))), 28.);
    float fire = pow(0.5 + 0.5 * sin(3.5 * r.y - 2.7 * r.x + world.x * 6. + time), 3.);
    float dust = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float band = 0.5 + 0.5 * sin(weave.y * 4. - 1.8 * time - 1.2 * r.y);
    float pool = 0.08 + 0.85 * smoothstep(0.18, 0.92, band);
    vec3 gold = vec3(0.058,0.033,0.025) + vec3(0.46,0.23,0.072) * (0.18 + 0.82 * fire);
    gold *= 0.61 + 0.24 * f + veins * 0.09;
    gold += vec3(0.85,0.45,0.16) * (key + edge + 0.77 * streak) * (0.21 + 0.79 * pool);
    gold += vec3(0.88,0.83,0.66) * (spot + 0.85 * square(key) + 0.64 * square(edge));
    gold += vec3(0.93,0.63,0.32) * (fresnel + smoothstep(4., 12., strand) * 0.27);
    gold += vec3(0.49,0.235,0.08) * (0.13 + 0.65 * smoothstep(0.82,1.,fire)) * pool;
    gold *= 0.60 + 0.46 * smoothstep(-0.3,0.3,world.z);
    float stipple = smoothstep(0.79, 0.99, dust);
    gold = gold * (0.74 + dust * 0.48) + stipple * (0.06 + 0.21 * pool) * vec3(1.,0.71,0.36);
    color = vec4(gold, 1.);
}
