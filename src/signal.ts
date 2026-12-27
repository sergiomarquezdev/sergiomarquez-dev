// The same cubic curves define the resting poster and the pointer response.
export function draw(ctx: CanvasRenderingContext2D, dx = 0, dy = 0) {
	const w = ctx.canvas.width;
	ctx.setTransform(w / 960, 0, 0, w / 960, 0, 0);
	ctx.clearRect(0, 0, 960, 760);
	ctx.globalCompositeOperation = "lighter";
	const gradient = ctx.createLinearGradient(245, 80, 655, 685);
	for (const [p, c] of [
		[0, "#123dff"],
		[0.21, "#267aff"],
		[0.32, "#32cdff"],
		[0.43, "#145bff"],
		[0.59, "#172ada"],
		[0.7, "#1978ff"],
		[0.79, "#4ddaff"],
		[1, "#1351ff"],
	] as const)
		gradient.addColorStop(p, c);
	ctx.strokeStyle = gradient;
	for (let i = 0; i < 122; i++) {
		const t = i / 121,
			a = Math.sin(t * Math.PI),
			b = Math.sin(2 * t * Math.PI);
		const x = dx * a,
			y = dy * a;
		const line = new Path2D();
		line.moveTo(862 - 103 * t, 256 - 118 * t);
		line.bezierCurveTo(
			617 + 104 * t,
			-154 + 461 * t + y,
			115 + 130 * t + x,
			143 + 165 * t,
			281 + 152 * t + x,
			289 + 136 * t + y,
		);
		line.bezierCurveTo(
			447 + 132 * t + x,
			435 + 127 * t + y,
			837 - 216 * t,
			244 + 272 * t,
			650 - 86 * t + x,
			464 + 104 * t,
		);
		line.bezierCurveTo(
			463 + 64 * t + x,
			684 - 16 * t,
			208 + 29 * t,
			781 - 312 * t + y,
			100 + 100 * t,
			487 + 110 * t,
		);
		ctx.lineWidth = i % 5 === 0 ? 1.65 : 1.04;
		ctx.globalAlpha = (0.41 + 0.46 * Math.cos(9 * t) ** 2) * (0.5 + 0.5 * a);
		ctx.stroke(line);
		if (i % 8 === 0) {
			ctx.save();
			ctx.translate(480, 380);
			ctx.scale(1.04 + a * 0.29, 1.1 + 0.1 * b);
			ctx.translate(-480, -380);
			ctx.globalAlpha = 0.25;
			ctx.lineWidth = 0.85;
			ctx.stroke(line);
			ctx.restore();
		}
		if (i % 2 === 0) {
			ctx.save();
			ctx.translate(46 * b, 52 * b);
			ctx.setLineDash([1.15, 6 + 3 * a]);
			ctx.lineWidth = 1.6;
			ctx.globalAlpha = 0.43;
			ctx.stroke(line);
			ctx.restore();
		}
	}
}
