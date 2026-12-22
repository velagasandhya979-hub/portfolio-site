/** Names browsers give when the processor has to do the graphics chip's work. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function isSoftware(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return SOFTWARE.test(info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "");
}

/** Whether this device draws 3D with a graphics chip. Asks a throwaway canvas once. */
export function hasGraphicsChip() {
  const gl = document.createElement("canvas").getContext("webgl2");
  if (!gl) return false;
  const chip = !isSoftware(gl);
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return chip;
}
