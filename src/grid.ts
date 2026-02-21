import type { Particle } from "./particle";
import { Vec2 } from "./utils";
import p5 from "p5";

class Cell {
	pos: Vec2;
	w: number;
	h: number;
	contents: Particle[]

	constructor(x: number, y: number, w: number, h: number) {
		this.pos = new Vec2(x, y);
		this.w = w;
		this.h = h;
		this.contents = []
	}
}

export class Grid {
	cells: Cell[][];
	// smoothing rad
	h: number;
	constructor(screenW: number, screenH: number, cellW: number, cellH: number) {
		this.cells = [];

		// assuming cellw == cellh
		this.h = cellW;

		const colCount = Math.floor(screenW / cellW);
		const rowCount = Math.floor(screenH / cellH);

		for (let c = 0; c < colCount; c++) {
			const row: Cell[] = []
			for (let r = 0; r < rowCount; r++) {
				const newCell = new Cell(c * cellW, r * cellH, cellW, cellH)
				row.push(newCell)
			}

			this.cells.push(row);
		}
	}

	reset() {
		for (const row of this.cells) {
			for (const c of row) {
				c.contents = [];
			}
		}
	}

	addParticles(particles: Particle[]) {
		for (const p of particles) {
			const i = Math.floor(p.pos.x / this.h);
			const j = Math.floor(p.pos.y / this.h);

			this.cells[i][j].contents.push(p);
		}
	}

	getCellNeighbours(p: Particle): Particle[] {
		const i = Math.floor(p.pos.x / this.h);
		const j = Math.floor(p.pos.y / this.h);

		return this.cells[i][j].contents;
	}


	// get particles from neighbouring cells
	getNeighbours(p: Particle): Particle[] {
		const cols = this.cells.length;
		const rows = this.cells[0].length;

		const i = Math.floor(p.pos.x / this.h);
		const j = Math.floor(p.pos.y / this.h);

		const neighbours: Particle[] = [];

		// iterate over 3x3 neighborhood
		for (let di = -1; di <= 1; di++) {
			for (let dj = -1; dj <= 1; dj++) {
				const ni = i + di;
				const nj = j + dj;

				// bounds check instead of edge cases
				if (ni >= 0 && ni < cols && nj >= 0 && nj < rows) {
					neighbours.push(...this.cells[ni][nj].contents);
				}
			}
		}

		neighbours.filter(p2 => {
			if (p.pos.x === p2.pos.x && p.pos.y === p2.pos.y) {
				return false;
			}

			if (p.pos.distance(p2.pos) < this.h) {
				return true;

			} else {
				return false;
			}
		})

		return neighbours;
	}

	show(p: p5) {
		for (const row of this.cells) {
			for (const c of row) {
				p.strokeWeight(0.1);
				p.stroke(255);
				p.noFill();
				p.rect(c.pos.x, c.pos.y, c.w, c.h)
			}
		}
	}
}
