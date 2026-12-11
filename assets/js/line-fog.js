// A transparent, low-resolution WebGL layer follows the existing image transform.
(() => {
  const canvas = document.querySelector('.story__fog');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!canvas) return;

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;

  const vertexSource = `attribute vec2 position;
    varying vec2 uv;
    void main() { uv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }`;
  const fragmentSource = `precision mediump float;
    varying vec2 uv;
    uniform float time;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    void main() {
      vec2 p = vec2(uv.x, 1.0 - uv.y);
      float edge = 0.515 + abs(p.x - 0.51) * 0.275;
      float distanceToEdge = abs(p.y - edge);
      float band = exp(-distanceToEdge * distanceToEdge / 0.0015);
      float n = noise(vec2(p.x * 11.0 - time * 0.42, p.y * 22.0 + time * 0.105));
      n = 0.65 * n + 0.35 * noise(vec2(p.x * 24.0 + time * 0.22, p.y * 38.0 - time * 0.08));
      float ends = smoothstep(0.02, 0.19, p.x) * (1.0 - smoothstep(0.81, 0.98, p.x));
      float alpha = band * smoothstep(0.25, 0.68, n) * ends * 0.34;
      gl_FragColor = vec4(vec3(0.48, 0.73, 1.0) * alpha, alpha);
    }`;

  function shader(type, source) {
    const result = gl.createShader(type);
    gl.shaderSource(result, source);
    gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) { gl.deleteShader(result); return null; }
    return result;
  }
  const vertex = shader(gl.VERTEX_SHADER, vertexSource);
  const fragment = shader(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return;
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, 'time');

  let visible = false;
  let frame = 0;
  let lastFrame = -Infinity;
  function render(now) {
    frame = 0;
    if (!visible || document.hidden || motion.matches || gl.isContextLost()) return;
    if (lastFrame === -Infinity) {
      // Size the buffer once. CSS scales the masked layer during window resizing.
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * 0.5));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * 0.5));
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    }
    if (now - lastFrame >= 33) {
      lastFrame = now;
      gl.uniform1f(time, now / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    frame = requestAnimationFrame(render);
  }
  function update() {
    if (gl.isContextLost()) return;
    if (visible && !document.hidden && !motion.matches && !frame) frame = requestAnimationFrame(render);
    if ((!visible || document.hidden || motion.matches) && frame) { cancelAnimationFrame(frame); frame = 0; }
    canvas.style.visibility = motion.matches ? 'hidden' : '';
  }
  canvas.addEventListener('webglcontextlost', () => {
    canvas.hidden = true;
    cancelAnimationFrame(frame);
    frame = 0;
  });
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; update(); }).observe(canvas);
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);
})();
