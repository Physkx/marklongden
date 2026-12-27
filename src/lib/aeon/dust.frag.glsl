#version 300 es
precision highp float;
in vec3 ink;
in float shine;
flat in int kind;
out vec4 color;
void main() {
    vec2 p = gl_PointCoord * 2. - 1.;
    float d = dot(p,p);
    if (d > 1.) discard;
    if (kind == 1) {
        vec3 n = vec3(p,sqrt(1.-d));
        float f = max(0.,dot(n,vec3(-0.4,-0.69,0.6)));
        float b = exp(-25. * (n.y - 0.68) * (n.y - 0.68));
        vec3 metal = vec3(0.051,0.023,0.018) + vec3(0.88,0.51,0.20) * (f*f + 0.41*b + d*d*0.61);
        metal *= shine;
        metal += vec3(1.,0.8,0.54) * pow(max(0.,dot(n, vec3(0.71,0.68,0.18))),32.);
        metal += vec3(1.,0.94,0.78) * 1.3 * pow(f,24.);
        color = vec4(metal,1.);
    } else {
        float glow = 1. - d;
        if (kind == 2) {
            float ray = min(abs(p.x),abs(p.y));
            glow = (0.008 / (d + 0.003) + 0.74 * exp(-ray * 100.) * (1.-sqrt(d))) * (1. - d);
        }
        color = vec4(ink * glow,0.);
    }
}
