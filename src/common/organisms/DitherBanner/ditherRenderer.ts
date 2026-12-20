import { FRAGMENT_SHADER, VERTEX_SHADER } from './ditherShaders';

export interface DitherFrame {
  time: number;
  mouse: [number, number];
  dark: boolean;
}

/** Returns a draw function, or null when WebGL is not available. */
export function createDither(canvas: HTMLCanvasElement, pixel: number): ((frame: DitherFrame) => void) | null {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string): WebGLUniformLocation | null => gl.getUniformLocation(program, name);
  const [res, mouse, time, ca, cb, strength] = ['res', 'mouse', 'time', 'ca', 'cb', 'strength'].map(uniform);

  return (frame) => {
    const width = Math.ceil(canvas.clientWidth / pixel);
    const height = Math.ceil(canvas.clientHeight / pixel);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(res!, width, height);
    gl.uniform2f(mouse!, ...frame.mouse);
    gl.uniform1f(time!, frame.time);
    gl.uniform3fv(ca!, frame.dark ? [0.13, 0.77, 0.37] : [0.24, 0.8, 0.55]);
    gl.uniform3fv(cb!, frame.dark ? [0.02, 0.71, 0.83] : [0.2, 0.7, 0.85]);
    gl.uniform1f(strength!, frame.dark ? 0.24 : 0.3);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
