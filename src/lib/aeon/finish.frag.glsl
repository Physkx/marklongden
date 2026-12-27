#version 300 es
precision highp float;
uniform highp sampler2D scene;
uniform bool paper;
uniform vec4 lens;
uniform vec3 flash;
out vec4 color;

vec3 crossing(vec2 p) {
    vec2 d = abs(p - lens.xy);
    float halo = 1. / (1. + 270. * dot(d,d));
    float star = 1. / (0.09 + 5600. * dot(d,d));
    float ray = exp(-d.y * 520. - d.x * 13.) + 0.64 * exp(-d.x * 570. - d.y * 26.);
    float strength = 0.34 + 0.66 * smoothstep(-0.25,0.27,lens.z);
    return strength * (vec3(0.8,0.37,0.095) * halo + vec3(1.,0.94,0.83) * (ray + star));
}

vec3 ripple(vec2 p) {
    if (flash.z >= 1.6) return vec3(0.);
    float d = length(p - flash.xy);
    float radius = 1.6 * (1. - exp(-1.6 * flash.z));
    float x = d - radius;
    float wave = exp(-abs(x) * 260.) + 0.44 * exp(-abs(x + 0.038) * 420.);
    float heat = 0.34 * exp(-abs(x) * 14.) + 1.2 * exp(-d * 8. - flash.z * 7.);
    return (vec3(0.96,0.61,0.27) * heat + vec3(0.97,0.81,0.51) * wave) * (1. - smoothstep(0.,1.6,flash.z));
}

void main() {
    vec2 uv = gl_FragCoord.xy / vec2(textureSize(scene,0));
    vec3 raw = textureLod(scene,uv,0.).rgb;
    vec3 near = textureLod(scene,uv,3.).rgb;
    vec3 mid = textureLod(scene,uv,5.).rgb;
    vec3 wide = textureLod(scene,uv,7.).rgb;
    vec3 amber = vec3(0.98,0.76,0.43);
    vec3 bloom = (near * near * 0.28 + mid * 0.26 + wide * 0.24) * amber;
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711056,0.00583715)))) - 0.5;
    vec3 ground = vec3(0.013,0.011,0.009) + vec3(0.021,0.013,0.007) * (1. - length(uv - 0.5));
    float border = smoothstep(0.10,0.24,uv.y) * (1. - smoothstep(0.76,0.92,uv.y));
    raw *= 0.06 + 0.94 * border;
    vec2 p = (gl_FragCoord.xy - vec2(textureSize(scene,0)) * 0.5) / lens.w;
    bloom += ripple(p) * border;
    vec3 flare = crossing(p) * border;
    vec3 rgb = ground + raw + bloom + flare;
    if (paper) {
        vec3 pigment = vec3(raw.b,raw.g,raw.r) * vec3(0.8,0.84,0.87);
        rgb = vec3(0.963,0.938,0.871) - pigment - bloom.bgr * 0.54;
        rgb = mix(rgb, vec3(1.,0.73,0.19), smoothstep(0.1,1.,flare.r)) + 0.54 * flare;
    }
    color = vec4(rgb + (0.023 + 0.055 * mid.r) * grain,1.);
}
