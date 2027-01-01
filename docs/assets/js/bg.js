/* SESH 120 FPS - fixed WebGL background: converging light streams over deep navy.
   Shader concept adapted from ThreeUI's stream-convergence idea (MIT, Copyright (c) 2026 Meng To),
   recut for the SESH cobalt + cyan palette as a single WebGL1 fullscreen pass. */
(function () {
	'use strict';

	var canvas = document.getElementById('bg-canvas');
	if (!canvas) return;
	var root = document.documentElement;
	var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
	var reduce = !!(reduceQuery && reduceQuery.matches);

	var VERT = [
		'attribute vec2 a_pos;',
		'void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }'
	].join('\n');

	var FRAG = [
		'precision highp float;',
		'uniform float u_time;',
		'uniform vec2 u_res;',
		'uniform vec2 u_mouse;',
		'mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }',
		'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
		'void main() {',
		'  vec2 uv = gl_FragCoord.xy / u_res;',
		'  vec2 p = uv * 2.0 - 1.0;',
		'  p.x *= u_res.x / u_res.y;',
		'  vec2 m = u_mouse;',
		// deep navy base with a soft vertical falloff
		'  vec3 col = mix(vec3(0.010, 0.018, 0.040), vec3(0.004, 0.008, 0.020), clamp(uv.y * 0.9, 0.0, 1.0));',
		// two slow atmospheric pools of cobalt and cyan
		'  vec2 c1 = vec2(0.62 - m.x * 0.22, -0.42 - m.y * 0.16);',
		'  float a1 = exp(-dot(p - c1, p - c1) * 0.85);',
		'  col += vec3(0.018, 0.085, 0.270) * a1;',
		'  vec2 c2 = vec2(-0.78 + m.x * 0.14, -0.55 + m.y * 0.10);',
		'  float a2 = exp(-dot(p - c2, p - c2) * 1.35);',
		'  col += vec3(0.008, 0.105, 0.165) * a2 * 0.85;',
		// converging streams: five energy ribbons flowing through rotated space
		'  vec2 q = rot(-0.36) * (p + m * 0.06);',
		'  float t = u_time * 0.30;',
		'  vec3 streams = vec3(0.0);',
		'  for (int i = 0; i < 5; i++) {',
		'    float fi = float(i);',
		'    float y0 = -0.64 + fi * 0.32;',
		'    float y = q.y - y0 - sin(q.x * 1.7 + t * 1.5 + fi * 1.63) * 0.115',
		'            - sin(q.x * 4.1 - t * 0.9 + fi * 0.7) * 0.032;',
		'    float d = abs(y);',
		'    float core = smoothstep(0.015, 0.0, d);',
		'    float halo = exp(-d * 20.0) * 0.34 + exp(-d * 4.6) * 0.075;',
		'    float pulse = 0.52 + 0.48 * sin(q.x * 2.8 - t * 2.6 + fi * 2.1);',
		'    vec3 tint = mix(vec3(0.06, 0.30, 1.0), vec3(0.10, 0.74, 0.94), fi / 4.0);',
		'    float mask = smoothstep(1.75, 0.15, abs(q.x));',
		'    streams += (core * 0.85 + halo) * pulse * mask * tint;',
		'  }',
		'  col += streams * 0.34;',
		// sparse drifting dust points
		'  vec2 gp = p * 3.2 + vec2(t * 0.06, -t * 0.04);',
		'  vec2 cell = floor(gp * 7.0);',
		'  float h = hash(cell);',
		'  float tw = 0.45 + 0.55 * sin(u_time * (0.35 + h * 1.2) + h * 43.0);',
		'  float dust = smoothstep(0.05, 0.0, length(fract(gp * 7.0) - 0.5)) * step(0.968, h);',
		'  col += vec3(0.42, 0.72, 1.0) * dust * tw * 0.42;',
		// vignette keeps the edges dark and the copy readable
		'  float vg = smoothstep(1.55, 0.30, length(p * vec2(0.86, 1.02)));',
		'  col *= 0.36 + 0.64 * vg;',
		'  gl_FragColor = vec4(col, 1.0);',
		'}'
	].join('\n');

	var gl = null;
	try {
		gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }) ||
			canvas.getContext('experimental-webgl', { alpha: false, antialias: false, depth: false, stencil: false });
	} catch (e) {
		gl = null;
	}
	if (!gl) {
		root.classList.add('no-webgl');
		return;
	}

	var program = null;
	var buffer = null;
	var loc = {};
	var raf = 0;
	var running = false;
	var visible = true;
	var started = performance.now();
	var staticTime = 14.0;
	var mouse = { x: 0, y: 0 };
	var target = { x: 0, y: 0, active: false };

	function compile(type, source) {
		var sh = gl.createShader(type);
		gl.shaderSource(sh, source);
		gl.compileShader(sh);
		if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
			gl.deleteShader(sh);
			return null;
		}
		return sh;
	}

	function build() {
		var vs = compile(gl.VERTEX_SHADER, VERT);
		var fs = compile(gl.FRAGMENT_SHADER, FRAG);
		if (!vs || !fs) return false;
		var prog = gl.createProgram();
		gl.attachShader(prog, vs);
		gl.attachShader(prog, fs);
		gl.linkProgram(prog);
		if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
		program = prog;
		loc.time = gl.getUniformLocation(prog, 'u_time');
		loc.res = gl.getUniformLocation(prog, 'u_res');
		loc.mouse = gl.getUniformLocation(prog, 'u_mouse');
		buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
		var aPos = gl.getAttribLocation(prog, 'a_pos');
		gl.enableVertexAttribArray(aPos);
		gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
		return true;
	}

	function resize() {
		var dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.25 : 1.5);
		var w = Math.max(1, Math.floor(window.innerWidth * dpr));
		var h = Math.max(1, Math.floor(window.innerHeight * dpr));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		gl.viewport(0, 0, canvas.width, canvas.height);
	}

	function draw(elapsed) {
		if (!gl || !program) return;
		gl.useProgram(program);
		gl.uniform1f(loc.time, elapsed);
		gl.uniform2f(loc.res, canvas.width, canvas.height);
		gl.uniform2f(loc.mouse, mouse.x, mouse.y);
		gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
	}

	function frame(now) {
		raf = 0;
		if (!running || !visible) return;
		mouse.x += (target.x - mouse.x) * 0.045;
		mouse.y += (target.y - mouse.y) * 0.045;
		draw((now - started) * 0.001);
		raf = requestAnimationFrame(frame);
	}

	function start() {
		if (reduce) {
			resize();
			draw(staticTime);
			return;
		}
		if (running && !raf) raf = requestAnimationFrame(frame);
		if (running) return;
		running = true;
		started = performance.now() - staticTime * 1000;
		raf = requestAnimationFrame(frame);
	}

	function stop() {
		running = false;
		if (raf) { cancelAnimationFrame(raf); raf = 0; }
	}

	if (!build()) {
		root.classList.add('no-webgl');
		return;
	}
	resize();
	draw(staticTime);
	root.classList.add('has-webgl');

	window.addEventListener('resize', function () {
		resize();
		if (reduce) draw(staticTime);
	}, { passive: true });

	window.addEventListener('pointermove', function (e) {
		if (e.pointerType === 'touch') return;
		target.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
		target.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
	}, { passive: true });

	document.addEventListener('visibilitychange', function () {
		visible = !document.hidden;
		if (!visible) {
			if (raf) { cancelAnimationFrame(raf); raf = 0; }
		} else if (running && !reduce) {
			raf = requestAnimationFrame(frame);
		}
	});

	canvas.addEventListener('webglcontextlost', function (e) {
		e.preventDefault();
		visible = false;
		if (raf) { cancelAnimationFrame(raf); raf = 0; }
	}, false);
	canvas.addEventListener('webglcontextrestored', function () {
		if (build()) {
			resize();
			visible = true;
			start();
		}
	}, false);

	if (reduce) {
		root.classList.add('bg-still');
		draw(staticTime);
	} else {
		start();
	}

	if (reduceQuery && reduceQuery.addEventListener) {
		reduceQuery.addEventListener('change', function (e) {
			reduce = e.matches;
			root.classList.toggle('bg-still', reduce);
			if (reduce) { stop(); resize(); draw(staticTime); } else { start(); }
		});
	}
})();
