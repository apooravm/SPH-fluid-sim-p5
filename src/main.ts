import p5 from "p5";
import { Grid } from "./grid";
import { Particle } from "./particle";
import { Vec2 } from "./utils";

let WIDTH = 200;
let HEIGHT = 200;

const sketch = (p: p5) => {
	let speed = 0.09;
	let dt: number;
	// smothing rad
	let h: number = 10;
	let grid = new Grid(WIDTH, HEIGHT, h, h);

	let p_rad = 0.9;
	let particles: Particle[] = []
	let MAX_PARTICLES = 400;
	for (let i = 0; i < MAX_PARTICLES; i++) {
		let p = new Particle(Math.floor(Math.random() * WIDTH), Math.floor(Math.random() * HEIGHT), p_rad, WIDTH, HEIGHT)
		particles.push(p);
	}

	let minD = Infinity;
	let maxD = -Infinity;
	let minP = Infinity;
	let maxP = -Infinity;

	let total_density = 0;
	let particleCountSlider: p5.Element;
	let mu_slider: p5.Element;
	let x_axis_wall_slider: p5.Element;

	let neighbours: Particle[] = [];

	let X_WALL = 0;

	let CURR_PARTICLES: number;
	p.setup = () => {
		p.createCanvas(WIDTH, HEIGHT);
		p.frameRate(60);

		particleCountSlider = p.createSlider(20, 500, MAX_PARTICLES, 20);
		mu_slider = p.createSlider(0.1, 1.1, 0.8, 0.1);
		x_axis_wall_slider = p.createSlider(0, WIDTH - 5, 0, 5);
	};

	p.draw = () => {
		p.background(0);
		dt = speed * p.deltaTime;
		grid.reset()
		grid.addParticles(particles);

		X_WALL = x_axis_wall_slider.value() as number
		CURR_PARTICLES = particleCountSlider.value() as number

		if (CURR_PARTICLES > particles.length) {
			for (let i = 0; i < CURR_PARTICLES - particles.length; i++) {
				let p = new Particle(Math.floor(Math.random() * WIDTH), Math.floor(Math.random() * HEIGHT), p_rad, WIDTH, HEIGHT)
				particles.push(p);
			}
		} else {
			for (let i = 0; i < particles.length - CURR_PARTICLES; i++) {
				particles.pop();
			}
		}

		// p.mouseClicked = () => {
		// 	// alert(`Grid[${Math.floor(p.mouseX / h)}, ${Math.floor(p.mouseY / h)}]`)
		// 	// alert(`min density: ${minD}, max density: ${maxD}`)
		// 	alert(`min pressure: ${minP}, max pressure: ${maxP}`)
		// 	alert(`avg density ${total_density / particles.length}`)
		// }

		// grid.show(p);

		// calculate density
		for (const pr of particles) {
			const neighbours = grid.getNeighbours(pr);

			let rho = 0;

			for (const n of neighbours) {
				const r = pr.pos.distance(n.pos);
				if (r < h) {
					rho += n.mass * W_poly6(r, h);
				}
			}

			pr.density = rho;
		}

		// calculate pressure
		for (const pr of particles) {
			const rest_density = 0.004;
			const k = 50;
			pr.pressure = k * (pr.density - rest_density);
		}

		// calculate pressure force
		for (const pr of particles) {
			const neighbours = grid.getNeighbours(pr);

			let pressureForce = new Vec2(0, 0);

			for (const n of neighbours) {
				if (n === pr) continue;

				const r_vec = new Vec2(
					pr.pos.x - n.pos.x,
					pr.pos.y - n.pos.y
				);

				const r = r_vec.mag();
				if (r > 0 && r < h) {

					const grad = grad_W_spiky(
						new Vec2(r_vec.x, r_vec.y),
						h
					);

					const scalar =
						-n.mass *
						(pr.pressure + n.pressure) /
						(2 * n.density);

					grad.mult(scalar);
					pressureForce.add(grad);
				}
			}

			// const mu = 1.1; // viscosity coefficient
			let mu = mu_slider.value() as number;

			let viscosityForce = new Vec2(0, 0);

			for (const n of neighbours) {
				if (n === pr) continue;

				const r_vec = new Vec2(
					pr.pos.x - n.pos.x,
					pr.pos.y - n.pos.y
				);

				const r = r_vec.mag();
				if (r > 0 && r < h) {

					const lap = laplacian_W_viscosity(r, h);

					const velDiff = new Vec2(
						n.vel.x - pr.vel.x,
						n.vel.y - pr.vel.y
					);

					velDiff.mult(
						mu * n.mass * lap / n.density
					);

					viscosityForce.add(velDiff);
				}
			}

			// pr.force = pressureForce;
			pr.force = pressureForce.copy()
			pr.force.add(viscosityForce);
		}

		p.stroke(255);
		p.strokeWeight(1);
		// p.line(0, p.mouseY, WIDTH, p.mouseY);
		p.line(X_WALL, 0, X_WALL, HEIGHT);

		for (const pr of particles) {
			minD = Math.min(minD, pr.density);
			maxD = Math.max(maxD, pr.density);

			minP = Math.min(minP, pr.pressure);
			maxP = Math.max(maxP, pr.pressure);

			total_density += pr.density;
		}

		for (const pr of particles) {
			const t = (pr.density - minD) / (maxD - minD + 1e-6);
			// const tp = (pr.pressure - minP) / (maxP - minP + 1e-6);

			const range = maxP - minP + 1e-6;
			let tp = ((pr.pressure - minP) / range) * 5; // multiply to exaggerate
			tp = Math.min(t, 1); // clamp to [0,1]

			const r = 255 * tp;
			const b = 255 * (1 - t);

			pr.update(dt);

			const mag = pr.force.mag()
			const displayVec = pr.force.copy()
			displayVec.mult(1000);

			// compute acceleration
			const accel = pr.force.copy()
			accel.div2(pr.density);

			// update velocity
			pr.vel.add(accel.mult2(dt));

			// update position
			let idk = pr.vel.copy()
			idk.mult(dt)
			pr.pos.add(idk);

			// optional: handle boundaries
			pr.handleBoundaries();

			// p.stroke(255, 0, 0); // red for pressure force
			// p.strokeWeight(1);
			//
			// p.line(
			// 	pr.pos.x,
			// 	pr.pos.y,
			// 	pr.pos.x + displayVec.x,
			// 	pr.pos.y + displayVec.y
			// );

			// p.fill(255, 0, 244);
			pr.addForce(0, 0.005)
			pr.specialBoundaryX(X_WALL);
			// pr.specialBoundaryY(p.mouseY);
			p.stroke(r, 0, b);
			// if (pr.pressure > 0) {
			// 	p.stroke(255, 0, 0); // compressed
			// } else {
			// 	p.stroke(0, 0, 255); // underdensity / expansion
			// }
			p.strokeWeight(1);
			p.circle(pr.pos.x, pr.pos.y, pr.radius)
			// pr.show(p)
		}
	};
};

function W_poly6(r: number, h: number): number {
	if (r >= h) {
		return 0;
	}

	let factor = 315 / (64 * Math.PI * h ** 9)
	return factor * (h * h - r * r) ** 3
}

function grad_W_spiky(r_vec: Vec2, h: number): Vec2 {
	const r = r_vec.mag();

	if (r === 0 || r >= h) {
		return new Vec2(0, 0);
	}

	const factor = -45 / (Math.PI * Math.pow(h, 6));
	const magnitude = factor * Math.pow(h - r, 2);

	const dir = r_vec.copy()
	dir.div(r);
	dir.mult(magnitude);

	return dir;
}

new p5(sketch);

function laplacian_W_viscosity(r: number, h: number): number {
	if (r >= h) return 0;

	return (45 / (Math.PI * Math.pow(h, 6))) * (h - r);
}
