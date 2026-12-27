#version 300 es
precision highp float;
layout(location = 0) in vec4 position;
layout(location = 1) in vec4 motion;
uniform mat2 view;
uniform float pixels;
uniform float time;
uniform bool sky;
out vec3 ink;
out float shine;
flat out int kind;

float random(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(0.1031,0.1030,0.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}

void main() {
    float i = float(gl_VertexID);
    shine = 1.;
    if (sky) {
        float seed = random(vec2(i,0.14));
        vec2 pos = vec2(random(vec2(i,1.3)),random(vec2(i,2.1))) * 2. - 1.;
        pos += sin(time * 0.072 + vec2(i, i * 1.12)) * 0.018;
        float strength = (0.6 + 0.35 * sin(time * 1.22 + i)) * (0.19 + 0.94 * seed * seed);
        strength *= 1. - 0.6 * length(pos);
        gl_Position = vec4(pos,0.97,1.);
        kind = seed > 0.994 ? 2 : 0;
        gl_PointSize = kind == 2 ? 25. + 0.035 * pixels : 1. + seed * pixels * 0.0026;
        ink = vec3(1.,0.82,0.54) * strength;
        return;
    }
    float seed = motion.z;
    float glint = 0.5 + 0.5 * sin(4. * time + 70. * seed);
    float size = position.w * pixels;
    shine = 0.45 + 0.42 * glint + 0.32 * motion.w;
    float light = 0.32 + 0.92 * seed * glint + motion.w;
    kind = gl_VertexID % 22 == 0 ? 1 : seed > 0.997 ? 2 : 0;
    gl_PointSize = kind == 2 ? 0.105 * pixels : max(1.2, size * 2.);
    ink = mix(vec3(1.,0.46,0.12),vec3(1.,0.94,0.76),seed) * light;
    gl_Position = vec4(view * position.xy, -0.7 * position.z, 1.);
}
