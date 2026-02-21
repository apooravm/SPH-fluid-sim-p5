export class Vec2 {
	x: number;
	y: number;

	constructor(x: number, y: number) {
		this.x = x;
		this.y = y;
	}

	add(v: Vec2) {
		this.x += v.x;
		this.y += v.y;
	}

	sub(v: Vec2) {
		return new Vec2(this.x - v.x, this.y - v.y);
	}

	mult(s: number) {
		this.x *= s;
		this.y *= s;
	}

	mult2(s: number): Vec2 {
		return new Vec2(this.x * s, this.y * s)
	}

	div(s: number) {
		this.x /= s;
		this.y /= s;
	}

	div2(s: number) {
		return new Vec2(this.x / s, this.y / s)
	}

	negdiv(s: number) {
		let tx = s / this.x;
		let ty = s / this.y;

		this.x = tx
		this.y = ty
	}

	copy(): Vec2 {
		const temp = new Vec2(this.x, this.y)
		return temp;
	}

	mag() {
		return Math.sqrt(this.x * this.x + this.y * this.y);
	}

	normalize() {
		let m = this.mag();
		if (m > 0) this.mult(1 / m);
	}

	distance(other: Vec2): number {
		const dx = other.x - this.x;
		const dy = other.y - this.y;
		return Math.sqrt(dx * dx + dy * dy);
	}

}

