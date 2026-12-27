#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D path;
uniform mat2 view;
uniform float time;
uniform int sides;
uniform int first;
out vec3 normal;
out vec3 world;
out vec2 weave;
out float strand;

const float tau = 6.2831853;

vec4 node(int i) {
    return texelFetch(path, ivec2(i & (textureSize(path, 0).x - 1), 0), 0);
}

void main() {
    int i = gl_VertexID / 2;
    int thread = first + gl_InstanceID / sides;
    float id = float(thread);
    float angle = tau * float(gl_InstanceID % sides + gl_VertexID % 2) / float(sides);
    float t = tau * float(i) / float(textureSize(path, 0).x) + time * 0.32;
    vec4 point = node(i);
    vec3 tangent = normalize(node(i+1).xyz - node(i-1).xyz);
    vec3 across = normalize(vec3(-tangent.y, tangent.x, 0.));
    vec3 up = cross(tangent, across);
    float twist = t * 3. - time * 1.37 + 0.65 * sin(t * 5. - time * 1.93);
    float a = angle + twist;
    float seed = id * 2.39996;
    float w = point.w;
    vec3 centre = point.xyz;
    if (thread > 0) {
        float curl = seed + twist * (mod(id, 2.) < 1. ? -1. : 1.) + 0.42 * sin(6. * t - 3. * time + seed);
        float spread = 0.5 + 0.5 * sin((2. + mod(id, 4.)) * t - time * 1.46 + seed);
        float range = thread <= 4 ? w * 0.81 + 0.045 * spread : w + (0.018 + 0.007 * id) * spread;
        centre += range * (across * sin(curl) + up * cos(curl));
        float width = 0.5 + 0.5 * sin(t * 5. - time * 2.61 + seed);
        w = thread <= 4 ? w * (0.074 + 0.35 * width * width) : (0.00045 + 0.0025 * width * width);
    }
    float ridge = 0.14 * sin(3. * angle + t * 7. - time * 3.) + 0.07 * cos(5. * angle - t * 4. + time * 1.5);
    float swell = 1. + 0.055 * sin(12. * t - 5. * time + seed) + 0.037 * sin(19. * t - 7. * time);
    vec3 side = cos(a) * across + sin(a) * up;
    vec3 along = -sin(a) * across + cos(a) * up;
    world = centre + w * swell * (1. + ridge) * side;
    float slope = 0.42 * cos(3. * angle + t * 7. - time * 3.) - 0.35 * sin(5. * angle - t * 4. + time * 1.5);
    float taper = (node(i+1).w - node(i-1).w) / max(0.001, length(node(i+1).xyz - node(i-1).xyz));
    normal = side - along * slope - tangent * clamp(taper, -0.85, 0.85) * (thread > 0 ? 0.24 : 1.);
    weave = vec2(angle, t);
    strand = id;
    gl_Position = vec4(view * world.xy, -world.z * 0.7, 1.);
}
